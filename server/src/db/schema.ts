import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    sku: varchar('sku', { length: 32 }).notNull().unique(),
    slug: varchar('slug', { length: 160 }).notNull().unique(),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull(),
    description: text('description').notNull(),
    channelId: varchar('channel_id', { length: 4 }).notNull(),
    channelSlug: varchar('channel_slug', { length: 64 }).notNull(),
    channelName: varchar('channel_name', { length: 80 }).notNull(),
    pricePaise: integer('price_paise').notNull(),
    stock: integer('stock').notNull().default(10),
    images: jsonb('images').$type<string[]>().notNull(),
    tag: varchar('tag', { length: 32 }).notNull().default('IN STOCK'),
    featured: boolean('featured').notNull().default(false),
    variants: jsonb('variants').$type<string[]>().notNull().default([]),
    specs: jsonb('specs').$type<Record<string, string>>().notNull().default({}),
    channelMeta: jsonb('channel_meta').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('products_channel_slug_idx').on(table.channelSlug),
    index('products_channel_id_idx').on(table.channelId),
    index('products_price_paise_idx').on(table.pricePaise),
  ],
);

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: varchar('role', { length: 24 }).notNull().default('customer'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const cartItems = pgTable(
  'cart_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    variant: varchar('variant', { length: 80 }).notNull().default('Standard'),
    quantity: integer('quantity').notNull().default(1),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('cart_items_user_product_variant_idx').on(
      table.userId,
      table.productId,
      table.variant,
    ),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type CartItemRow = typeof cartItems.$inferSelect;
export type NewCartItemRow = typeof cartItems.$inferInsert;

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    orderNumber: varchar('order_number', { length: 32 }).notNull().unique(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 24 }).notNull().default('pending'),
    paymentStatus: varchar('payment_status', { length: 24 }).notNull().default('pending'),
    currency: varchar('currency', { length: 8 }).notNull().default('INR'),
    subtotalPaise: integer('subtotal_paise').notNull(),
    shippingPaise: integer('shipping_paise').notNull().default(0),
    totalPaise: integer('total_paise').notNull(),
    shippingAddress: jsonb('shipping_address').$type<ShippingAddress>().notNull(),
    razorpayOrderId: varchar('razorpay_order_id', { length: 80 }).unique(),
    razorpayPaymentId: varchar('razorpay_payment_id', { length: 80 }),
    razorpaySignature: text('razorpay_signature'),
    failureReason: text('failure_reason'),
    paidAt: timestamp('paid_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('orders_user_id_idx').on(table.userId),
    index('orders_created_at_idx').on(table.createdAt),
  ],
);

export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
    sku: varchar('sku', { length: 32 }).notNull(),
    slug: varchar('slug', { length: 160 }).notNull(),
    title: text('title').notNull(),
    imageUrl: text('image_url').notNull(),
    channelId: varchar('channel_id', { length: 4 }).notNull(),
    channelSlug: varchar('channel_slug', { length: 64 }).notNull(),
    variant: varchar('variant', { length: 80 }).notNull(),
    unitPricePaise: integer('unit_price_paise').notNull(),
    quantity: integer('quantity').notNull(),
    lineTotalPaise: integer('line_total_paise').notNull(),
  },
  (table) => [index('order_items_order_id_idx').on(table.orderId)],
);

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;

export const savedItems = pgTable(
  'saved_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('saved_items_user_product_idx').on(table.userId, table.productId),
  ],
);

export type SavedItemRow = typeof savedItems.$inferSelect;
export type NewSavedItemRow = typeof savedItems.$inferInsert;
