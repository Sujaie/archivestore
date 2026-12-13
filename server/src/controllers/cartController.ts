import type { NextFunction, Request, Response } from 'express';
import { and, asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { cartItems, products } from '../db/schema.js';

export interface HydratedCartItem {
  id: number;
  lineKey: string;
  productId: number;
  sku: string;
  slug: string;
  title: string;
  imageUrl: string;
  channelId: string;
  channelSlug: string;
  variant: string;
  quantity: number;
  pricePaise: number;
  lineTotalPaise: number;
  maxStock: number;
}

export interface HydratedCart {
  items: HydratedCartItem[];
  totalItems: number;
  subtotalPaise: number;
}

const addItemSchema = z.object({
  productId: z.coerce.number().int().positive('Invalid product ID'),
  variant: z.string().trim().min(1).max(80).default('Standard'),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

const mergeCartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        variant: z.string().trim().min(1).max(80).default('Standard'),
        quantity: z.coerce.number().int().min(1).max(99),
      }),
    )
    .max(50, 'Cannot merge more than 50 cart lines at once'),
});

const updateQuantitySchema = z.object({
  quantity: z.coerce.number().int().min(0).max(99),
});

export async function getHydratedCart(userId: number): Promise<HydratedCart> {
  const rows = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      variant: cartItems.variant,
      quantity: cartItems.quantity,
      sku: products.sku,
      slug: products.slug,
      title: products.title,
      images: products.images,
      channelId: products.channelId,
      channelSlug: products.channelSlug,
      pricePaise: products.pricePaise,
      stock: products.stock,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.userId, userId))
    .orderBy(asc(cartItems.createdAt), asc(cartItems.id));

  const items: HydratedCartItem[] = [];
  let totalItems = 0;
  let subtotalPaise = 0;

  for (const row of rows) {
    if (row.stock <= 0) continue;

    const clampedQty = Math.min(Math.max(row.quantity, 1), row.stock);
    const lineTotalPaise = row.pricePaise * clampedQty;

    totalItems += clampedQty;
    subtotalPaise += lineTotalPaise;

    items.push({
      id: row.id,
      lineKey: `${row.productId}::${row.variant}`,
      productId: row.productId,
      sku: row.sku,
      slug: row.slug,
      title: row.title,
      imageUrl: row.images[0] ?? '',
      channelId: row.channelId,
      channelSlug: row.channelSlug,
      variant: row.variant,
      quantity: clampedQty,
      pricePaise: row.pricePaise,
      lineTotalPaise,
      maxStock: row.stock,
    });
  }

  return {
    items,
    totalItems,
    subtotalPaise,
  };
}

export async function getCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await getHydratedCart(req.user!.id);
    res.status(200).json(cart);
  } catch (err) {
    next(err);
  }
}

export async function addCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = addItemSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid cart item payload',
      });
      return;
    }

    const userId = req.user!.id;
    const { productId, variant, quantity } = parsed.data;

    const [product] = await db
      .select({ id: products.id, stock: products.stock })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (product.stock <= 0) {
      res.status(400).json({ error: 'This artifact is currently out of stock' });
      return;
    }

    const [existing] = await db
      .select({ id: cartItems.id, quantity: cartItems.quantity })
      .from(cartItems)
      .where(
        and(
          eq(cartItems.userId, userId),
          eq(cartItems.productId, productId),
          eq(cartItems.variant, variant),
        ),
      )
      .limit(1);

    const existingQty = existing?.quantity ?? 0;
    const requestedTotal = existingQty + quantity;
    const nextQty = Math.min(requestedTotal, product.stock);
    const clamped = requestedTotal > product.stock;

    await db
      .insert(cartItems)
      .values({
        userId,
        productId,
        variant,
        quantity: nextQty,
      })
      .onConflictDoUpdate({
        target: [cartItems.userId, cartItems.productId, cartItems.variant],
        set: {
          quantity: nextQty,
          updatedAt: new Date(),
        },
      });

    const cart = await getHydratedCart(userId);
    res.status(200).json({ ...cart, clamped });
  } catch (err) {
    next(err);
  }
}

export async function mergeCart(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = mergeCartSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid guest cart merge payload',
      });
      return;
    }

    const userId = req.user!.id;
    const guestItems = parsed.data.items;

    let mergedCount = 0;

    await db.transaction(async (tx) => {
      for (const guestItem of guestItems) {
        const [product] = await tx
          .select({ id: products.id, stock: products.stock })
          .from(products)
          .where(eq(products.id, guestItem.productId))
          .limit(1);

        if (!product || product.stock <= 0) continue;

        const variant = guestItem.variant.trim() || 'Standard';

        const [existing] = await tx
          .select({ id: cartItems.id, quantity: cartItems.quantity })
          .from(cartItems)
          .where(
            and(
              eq(cartItems.userId, userId),
              eq(cartItems.productId, guestItem.productId),
              eq(cartItems.variant, variant),
            ),
          )
          .limit(1);

        const nextQty = Math.min((existing?.quantity ?? 0) + guestItem.quantity, product.stock);
        if (nextQty <= 0) continue;

        await tx
          .insert(cartItems)
          .values({
            userId,
            productId: guestItem.productId,
            variant,
            quantity: nextQty,
          })
          .onConflictDoUpdate({
            target: [cartItems.userId, cartItems.productId, cartItems.variant],
            set: {
              quantity: nextQty,
              updatedAt: new Date(),
            },
          });

        mergedCount += 1;
      }
    });

    const cart = await getHydratedCart(userId);
    res.status(200).json({ ...cart, mergedCount });
  } catch (err) {
    next(err);
  }
}

export async function updateCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      res.status(400).json({ error: 'Invalid cart item ID' });
      return;
    }

    const parsed = updateQuantitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid quantity',
      });
      return;
    }

    const userId = req.user!.id;

    const [existing] = await db
      .select({
        id: cartItems.id,
        productId: cartItems.productId,
      })
      .from(cartItems)
      .where(and(eq(cartItems.id, itemId), eq(cartItems.userId, userId)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: 'Cart item not found' });
      return;
    }

    if (parsed.data.quantity === 0) {
      await db
        .delete(cartItems)
        .where(and(eq(cartItems.id, itemId), eq(cartItems.userId, userId)));
    } else {
      const [product] = await db
        .select({ stock: products.stock })
        .from(products)
        .where(eq(products.id, existing.productId))
        .limit(1);

      if (!product || product.stock <= 0) {
        await db
          .delete(cartItems)
          .where(and(eq(cartItems.id, itemId), eq(cartItems.userId, userId)));
      } else {
        const nextQty = Math.min(parsed.data.quantity, product.stock);
        await db
          .update(cartItems)
          .set({ quantity: nextQty, updatedAt: new Date() })
          .where(and(eq(cartItems.id, itemId), eq(cartItems.userId, userId)));
      }
    }

    const cart = await getHydratedCart(userId);
    res.status(200).json(cart);
  } catch (err) {
    next(err);
  }
}

export async function removeCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      res.status(400).json({ error: 'Invalid cart item ID' });
      return;
    }

    const userId = req.user!.id;

    const deleted = await db
      .delete(cartItems)
      .where(and(eq(cartItems.id, itemId), eq(cartItems.userId, userId)))
      .returning({ id: cartItems.id });

    if (deleted.length === 0) {
      res.status(404).json({ error: 'Cart item not found' });
      return;
    }

    const cart = await getHydratedCart(userId);
    res.status(200).json(cart);
  } catch (err) {
    next(err);
  }
}

export async function clearCart(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
    res.status(200).json({
      items: [],
      totalItems: 0,
      subtotalPaise: 0,
    });
  } catch (err) {
    next(err);
  }
}
