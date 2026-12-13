import './env.js';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import pg from 'pg';
import * as schema from './schema.js';

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL?.trim();

function shouldUseSsl(url?: string): boolean {
  if (!url) return false;
  if (url.includes('sslmode=require') || url.includes('neon.tech')) return true;
  return !url.includes('localhost') && !url.includes('127.0.0.1');
}

export const pool = new Pool({
  connectionString: databaseUrl || undefined,
  ssl: shouldUseSsl(databaseUrl) ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 8000,
});

pool.on('error', (err) => {
  console.error('[archivestore-api] PostgreSQL pool error:', err.message);
});

export const db = drizzle(pool, { schema });

export function hasDatabaseUrl(): boolean {
  return Boolean(databaseUrl);
}

export async function checkDbConnection(): Promise<boolean> {
  if (!databaseUrl) {
    return false;
  }
  try {
    await db.execute(sql`SELECT 1`);
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[archivestore-api] PostgreSQL health check failed: ${message}`);
    return false;
  }
}

let shutdownRegistered = false;

export function registerDbGracefulShutdown() {
  if (shutdownRegistered) return;
  shutdownRegistered = true;

  const closePool = async (signal: string) => {
    try {
      await pool.end();
      console.log(`[archivestore-api] PostgreSQL pool closed cleanly (${signal})`);
    } catch (err) {
      console.error('[archivestore-api] Error closing PostgreSQL pool:', err);
    } finally {
      process.exit(0);
    }
  };

  process.once('SIGINT', () => void closePool('SIGINT'));
  process.once('SIGTERM', () => void closePool('SIGTERM'));
}
