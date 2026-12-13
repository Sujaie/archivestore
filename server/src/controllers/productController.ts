import type { NextFunction, Request, Response } from 'express';
import { and, asc, desc, eq, gt, gte, ilike, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { db, hasDatabaseUrl } from '../db/index.js';
import { products } from '../db/schema.js';

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

const optionalRupeesSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => {
    if (!val) return undefined;
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? num : NaN;
  })
  .refine((val) => val === undefined || !Number.isNaN(val), {
    message: 'Price filter must be a non-negative number',
  });

const productsQuerySchema = z.object({
  search: z.string().trim().optional(),
  channel: z.string().trim().optional(),
  minPrice: optionalRupeesSchema,
  maxPrice: optionalRupeesSchema,
  tag: z.string().trim().optional(),
  focus: z.string().trim().optional(),
  inStock: z.enum(['true', 'false']).optional(),
  sort: z.enum(['featured', 'price_asc', 'price_desc', 'newest']).default('featured'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

function ensureDatabaseConfigured(res: Response): boolean {
  if (!hasDatabaseUrl()) {
    res.status(503).json({
      error:
        'PostgreSQL DATABASE_URL is not configured. Add it to server/.env and run npm run db:push && npm run seed.',
    });
    return false;
  }
  return true;
}

export async function getProducts(req: Request, res: Response, next: NextFunction) {
  try {
    if (!ensureDatabaseConfigured(res)) return;

    const parsed = productsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid catalog query parameters',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { search, channel, minPrice, maxPrice, tag, focus, inStock, sort, page, limit } =
      parsed.data;

    const conditions: SQL[] = [];

    if (search) {
      const pattern = `%${escapeLike(search)}%`;
      const searchExpr = or(
        ilike(products.title, pattern),
        ilike(products.subtitle, pattern),
        ilike(products.description, pattern),
        ilike(products.sku, pattern),
        ilike(products.channelName, pattern),
      );
      if (searchExpr) conditions.push(searchExpr);
    }

    if (channel && channel.toLowerCase() !== 'all') {
      const normalized = channel.toLowerCase();
      if (/^0[1-7]$/.test(normalized)) {
        conditions.push(eq(products.channelId, normalized));
      } else {
        conditions.push(eq(products.channelSlug, normalized));
      }
    }

    if (minPrice !== undefined) {
      conditions.push(gte(products.pricePaise, Math.round(minPrice * 100)));
    }
    if (maxPrice !== undefined) {
      conditions.push(lte(products.pricePaise, Math.round(maxPrice * 100)));
    }

    if (tag) {
      conditions.push(sql`lower(${products.tag}) = ${tag.toLowerCase()}`);
    }

    if (focus) {
      conditions.push(sql`${products.channelMeta}->>'focus' = ${focus.toLowerCase()}`);
    }

    if (inStock === 'true') {
      conditions.push(gt(products.stock, 0));
    } else if (inStock === 'false') {
      conditions.push(eq(products.stock, 0));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    let orderBySpec;
    switch (sort) {
      case 'price_asc':
        orderBySpec = [asc(products.pricePaise), asc(products.sku)];
        break;
      case 'price_desc':
        orderBySpec = [desc(products.pricePaise), asc(products.sku)];
        break;
      case 'newest':
        orderBySpec = [desc(products.createdAt), asc(products.sku)];
        break;
      case 'featured':
      default:
        orderBySpec = [desc(products.featured), asc(products.channelId), asc(products.sku)];
        break;
    }

    const offset = (page - 1) * limit;

    const [rows, aggRows] = await Promise.all([
      db
        .select()
        .from(products)
        .where(whereClause)
        .orderBy(...orderBySpec)
        .limit(limit)
        .offset(offset),
      db
        .select({
          total: sql<number>`count(*)::int`,
          minPricePaise: sql<number>`coalesce(min(${products.pricePaise}), 0)::int`,
          maxPricePaise: sql<number>`coalesce(max(${products.pricePaise}), 0)::int`,
        })
        .from(products)
        .where(whereClause),
    ]);

    const agg = aggRows[0] ?? { total: 0, minPricePaise: 0, maxPricePaise: 0 };

    res.status(200).json({
      products: rows,
      pagination: {
        total: agg.total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(agg.total / limit)),
      },
      facets: {
        minPricePaise: agg.minPricePaise,
        maxPricePaise: agg.maxPricePaise,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getChannelStats(_req: Request, res: Response, next: NextFunction) {
  try {
    if (!ensureDatabaseConfigured(res)) return;

    const channels = await db
      .select({
        channelId: products.channelId,
        channelSlug: products.channelSlug,
        channelName: products.channelName,
        count: sql<number>`count(*)::int`,
        minPricePaise: sql<number>`min(${products.pricePaise})::int`,
        maxPricePaise: sql<number>`max(${products.pricePaise})::int`,
        totalStock: sql<number>`coalesce(sum(${products.stock}), 0)::int`,
      })
      .from(products)
      .groupBy(products.channelId, products.channelSlug, products.channelName)
      .orderBy(asc(products.channelId));

    const totalProducts = channels.reduce((sum, ch) => sum + ch.count, 0);
    res.status(200).json({ channels, totalProducts });
  } catch (err) {
    next(err);
  }
}

export async function getProductBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    if (!ensureDatabaseConfigured(res)) return;

    const rawSlug = String(req.params.slug ?? '').trim();
    if (!rawSlug) {
      res.status(404).json({ error: 'Artifact not found in archive' });
      return;
    }

    const found = await db
      .select()
      .from(products)
      .where(or(eq(products.slug, rawSlug.toLowerCase()), eq(products.sku, rawSlug.toUpperCase())))
      .limit(1);

    const product = found[0];
    if (!product) {
      res.status(404).json({ error: 'Artifact not found in archive' });
      return;
    }

    const related = await db
      .select()
      .from(products)
      .where(and(eq(products.channelSlug, product.channelSlug), ne(products.id, product.id)))
      .orderBy(desc(products.featured), asc(products.sku))
      .limit(3);

    res.status(200).json({ product, related });
  } catch (err) {
    next(err);
  }
}
