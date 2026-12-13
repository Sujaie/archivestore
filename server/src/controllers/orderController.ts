import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { and, asc, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { cartItems, orderItems, orders, products, type Order, type OrderItem } from '../db/schema.js';
import {
  createRazorpayOrder,
  fetchRazorpayPayment,
  getRazorpayConfig,
  verifyRazorpaySignature,
} from '../lib/razorpay.js';

export interface HydratedOrder extends Order {
  items: OrderItem[];
}

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/[\s()-]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) {
    return digits.slice(3);
  }
  if (digits.startsWith('91') && digits.length === 12) {
    return digits.slice(2);
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return digits.slice(1);
  }
  return digits;
}

const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(120, 'Full name must be at most 120 characters'),
  phone: z
    .string()
    .trim()
    .transform(normalizeIndianPhone)
    .refine((val) => /^[6-9]\d{9}$/.test(val), {
      message: 'Enter a valid 10-digit Indian mobile number',
    }),
  line1: z
    .string()
    .trim()
    .min(4, 'Address line 1 must be at least 4 characters')
    .max(200, 'Address line 1 is too long'),
  line2: z
    .string()
    .trim()
    .max(200, 'Address line 2 is too long')
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State is required').max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  country: z.string().trim().min(2).max(80).default('India'),
});

const checkoutSchema = z.object({
  shippingAddress: shippingAddressSchema,
});

const verifySchema = z.object({
  orderId: z.coerce.number().int().positive('Invalid order ID'),
  razorpayOrderId: z.string().trim().min(1, 'Missing Razorpay order ID'),
  razorpayPaymentId: z.string().trim().min(1, 'Missing Razorpay payment ID'),
  razorpaySignature: z.string().trim().min(1, 'Missing Razorpay signature'),
});

const failSchema = z.object({
  reason: z.string().trim().max(300).optional(),
  status: z.enum(['cancelled', 'failed']).default('cancelled'),
});

function generateOrderNumber(): string {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ARC-2026-${token}`;
}

async function hydrateOrders(orderRows: Order[]): Promise<HydratedOrder[]> {
  if (orderRows.length === 0) return [];
  const orderIds = orderRows.map((o) => o.id);
  const itemRows = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds))
    .orderBy(asc(orderItems.id));

  const itemsByOrder = new Map<number, OrderItem[]>();
  for (const item of itemRows) {
    const list = itemsByOrder.get(item.orderId) ?? [];
    list.push(item);
    itemsByOrder.set(item.orderId, list);
  }

  return orderRows.map((o) => ({
    ...o,
    items: itemsByOrder.get(o.id) ?? [],
  }));
}

export async function initiateCheckout(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid shipping address',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const userId = req.user!.id;
    const { shippingAddress } = parsed.data;

    // Ensure Razorpay test credentials are valid before creating any order
    const { keyId } = getRazorpayConfig();

    const cartRows = await db
      .select({
        cartItemId: cartItems.id,
        productId: products.id,
        sku: products.sku,
        slug: products.slug,
        title: products.title,
        images: products.images,
        channelId: products.channelId,
        channelSlug: products.channelSlug,
        variant: cartItems.variant,
        quantity: cartItems.quantity,
        pricePaise: products.pricePaise,
        stock: products.stock,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, userId))
      .orderBy(asc(cartItems.createdAt), asc(cartItems.id));

    if (cartRows.length === 0) {
      res.status(400).json({ error: 'Your archive bag is empty' });
      return;
    }

    const shortages = cartRows
      .filter((row) => row.stock < row.quantity)
      .map((row) => ({
        productId: row.productId,
        sku: row.sku,
        title: row.title,
        requested: row.quantity,
        available: row.stock,
      }));

    if (shortages.length > 0) {
      res.status(409).json({
        error: `Insufficient stock for ${shortages[0]!.title} (available: ${shortages[0]!.available})`,
        shortages,
      });
      return;
    }

    const subtotalPaise = cartRows.reduce(
      (sum, row) => sum + row.pricePaise * row.quantity,
      0,
    );
    const shippingPaise = 0;
    const totalPaise = subtotalPaise + shippingPaise;
    const orderNumber = generateOrderNumber();

    const rzpOrder = await createRazorpayOrder({
      amountPaise: totalPaise,
      currency: 'INR',
      receipt: orderNumber,
      notes: {
        userId: String(userId),
        orderNumber,
      },
    });

    const createdOrder = await db.transaction(async (tx) => {
      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId,
          status: 'pending',
          paymentStatus: 'pending',
          currency: 'INR',
          subtotalPaise,
          shippingPaise,
          totalPaise,
          shippingAddress,
          razorpayOrderId: rzpOrder.id,
        })
        .returning();

      if (!insertedOrder) {
        throw new Error('Failed to insert pending order');
      }

      await tx.insert(orderItems).values(
        cartRows.map((row) => ({
          orderId: insertedOrder.id,
          productId: row.productId,
          sku: row.sku,
          slug: row.slug,
          title: row.title,
          imageUrl: row.images[0] ?? '',
          channelId: row.channelId,
          channelSlug: row.channelSlug,
          variant: row.variant,
          unitPricePaise: row.pricePaise,
          quantity: row.quantity,
          lineTotalPaise: row.pricePaise * row.quantity,
        })),
      );

      return insertedOrder;
    });

    res.status(201).json({
      order: {
        id: createdOrder.id,
        orderNumber: createdOrder.orderNumber,
        totalPaise: createdOrder.totalPaise,
        currency: createdOrder.currency,
        status: createdOrder.status,
      },
      razorpay: {
        keyId,
        orderId: rzpOrder.id,
        amount: totalPaise,
        currency: 'INR',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOrderPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid payment verification payload',
      });
      return;
    }

    const userId = req.user!.id;
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;

    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
      .limit(1);

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.razorpayOrderId !== razorpayOrderId) {
      res.status(400).json({ error: 'Razorpay order ID mismatch' });
      return;
    }

    // Idempotency guard
    if (order.status === 'paid' && order.paymentStatus === 'verified') {
      const [hydrated] = await hydrateOrders([order]);
      res.status(200).json({ order: hydrated });
      return;
    }

    // Step A: Verify HMAC-SHA256 signature
    const signatureValid = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!signatureValid) {
      await db
        .update(orders)
        .set({
          status: 'failed',
          paymentStatus: 'failed',
          failureReason: 'Invalid payment signature',
          updatedAt: new Date(),
        })
        .where(and(eq(orders.id, order.id), eq(orders.status, 'pending')));

      res.status(400).json({ error: 'Payment signature verification failed' });
      return;
    }

    // Step B: Confirm real payment status & amount on Razorpay's API
    const payment = await fetchRazorpayPayment(razorpayPaymentId);
    const statusOk = payment.status === 'captured' || payment.status === 'authorized';
    if (
      payment.order_id !== razorpayOrderId ||
      payment.amount !== order.totalPaise ||
      !statusOk
    ) {
      await db
        .update(orders)
        .set({
          status: 'failed',
          paymentStatus: 'failed',
          failureReason: 'Payment confirmation mismatch with gateway',
          updatedAt: new Date(),
        })
        .where(and(eq(orders.id, order.id), eq(orders.status, 'pending')));

      res.status(400).json({ error: 'Payment confirmation mismatch with gateway' });
      return;
    }

    // Step C: Atomic stock deduction + mark paid + clear user cart
    const updatedOrder = await db.transaction(async (tx) => {
      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));

      for (const item of items) {
        if (!item.productId) continue;

        const decremented = await tx
          .update(products)
          .set({
            stock: sql`${products.stock} - ${item.quantity}`,
            updatedAt: new Date(),
          })
          .where(and(eq(products.id, item.productId), gte(products.stock, item.quantity)))
          .returning({ id: products.id });

        if (decremented.length === 0) {
          const conflictErr = new Error(
            `Insufficient stock to finalize ${item.title}`,
          ) as Error & { statusCode?: number };
          conflictErr.statusCode = 409;
          throw conflictErr;
        }
      }

      const [paidOrder] = await tx
        .update(orders)
        .set({
          status: 'paid',
          paymentStatus: 'verified',
          razorpayPaymentId,
          razorpaySignature,
          failureReason: null,
          paidAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(orders.id, order.id))
        .returning();

      await tx.delete(cartItems).where(eq(cartItems.userId, userId));

      return paidOrder!;
    });

    const [hydrated] = await hydrateOrders([updatedOrder]);
    res.status(200).json({ order: hydrated });
  } catch (err) {
    next(err);
  }
}

export async function markOrderFailed(req: Request, res: Response, next: NextFunction) {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({ error: 'Invalid order ID' });
      return;
    }

    const parsed = failSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid failure payload' });
      return;
    }

    const userId = req.user!.id;
    const { reason, status } = parsed.data;

    await db
      .update(orders)
      .set({
        status,
        paymentStatus: status,
        failureReason: reason || (status === 'cancelled' ? 'Checkout cancelled' : 'Payment failed'),
        updatedAt: new Date(),
      })
      .where(
        and(eq(orders.id, orderId), eq(orders.userId, userId), eq(orders.status, 'pending')),
      );

    res.status(200).json({ ok: true, status });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt), desc(orders.id));

    const hydrated = await hydrateOrders(rows);
    res.status(200).json({ orders: hydrated });
  } catch (err) {
    next(err);
  }
}

export async function getOrderByNumber(req: Request, res: Response, next: NextFunction) {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim();
    if (!orderNumber) {
      res.status(400).json({ error: 'Order number is required' });
      return;
    }

    const userId = req.user!.id;
    const [row] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.orderNumber, orderNumber), eq(orders.userId, userId)))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: 'Order invoice not found' });
      return;
    }

    const [hydrated] = await hydrateOrders([row]);
    res.status(200).json({ order: hydrated });
  } catch (err) {
    next(err);
  }
}
