import type { NextFunction, Request, Response } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.js';
import { products, savedItems } from '../db/schema.js';

const mergeSavedSchema = z.object({
  productIds: z.array(z.coerce.number().int().positive()).max(50),
});

async function getHydratedSaved(userId: number) {
  const rows = await db
    .select({
      savedId: savedItems.id,
      savedAt: savedItems.createdAt,
      product: products,
    })
    .from(savedItems)
    .innerJoin(products, eq(savedItems.productId, products.id))
    .where(eq(savedItems.userId, userId))
    .orderBy(desc(savedItems.createdAt), desc(savedItems.id));

  return rows.map((row) => ({
    ...row.product,
    savedAt: row.savedAt,
  }));
}

export async function getSavedItems(req: Request, res: Response, next: NextFunction) {
  try {
    const items = await getHydratedSaved(req.user!.id);
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
}

export async function saveProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Invalid product ID' });
      return;
    }

    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    await db
      .insert(savedItems)
      .values({
        userId: req.user!.id,
        productId,
      })
      .onConflictDoNothing({
        target: [savedItems.userId, savedItems.productId],
      });

    const items = await getHydratedSaved(req.user!.id);
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
}

export async function removeSavedProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Invalid product ID' });
      return;
    }

    await db
      .delete(savedItems)
      .where(and(eq(savedItems.userId, req.user!.id), eq(savedItems.productId, productId)));

    const items = await getHydratedSaved(req.user!.id);
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
}

export async function mergeSavedProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = mergeSavedSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid saved items merge payload' });
      return;
    }

    const uniqueIds = Array.from(new Set(parsed.data.productIds));
    if (uniqueIds.length > 0) {
      await db.transaction(async (tx) => {
        for (const productId of uniqueIds) {
          const [exists] = await tx
            .select({ id: products.id })
            .from(products)
            .where(eq(products.id, productId))
            .limit(1);

          if (!exists) continue;

          await tx
            .insert(savedItems)
            .values({
              userId: req.user!.id,
              productId,
            })
            .onConflictDoNothing({
              target: [savedItems.userId, savedItems.productId],
            });
        }
      });
    }

    const items = await getHydratedSaved(req.user!.id);
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
}
