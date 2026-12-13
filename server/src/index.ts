import './db/env.js';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import {
  checkDbConnection,
  hasDatabaseUrl,
  registerDbGracefulShutdown,
} from './db/index.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import savedRoutes from './routes/savedRoutes.js';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL: z.string().optional(),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
});

const env = envSchema.parse(process.env);

const app = express();
app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

// CORS configuration
const allowedOrigins = (env.CLIENT_URL || env.CLIENT_ORIGIN)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  }),
);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests from this IP, please try again shortly.',
  },
});

app.use('/api', apiLimiter);

// Body & cookie parsing
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Health check endpoint
app.get('/api/health', async (_req: Request, res: Response) => {
  const dbConnected = await checkDbConnection();
  res.status(200).json({
    status: 'ok',
    service: 'archivestore-api',
    database: 'postgresql',
    dbConnected,
    timestamp: new Date().toISOString(),
  });
});

// Catalog, Auth, Persistent Cart & Orders REST APIs
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/saved', savedRoutes);

// Unknown API route handler
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({
    status: 'error',
    message: 'API endpoint not found',
  });
});

interface HttpError extends Error {
  statusCode?: number;
}

// Centralized error handler
app.use((err: HttpError, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.statusCode ?? 500;
  const message =
    env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (env.NODE_ENV !== 'test') {
    console.error(`[archivestore-api] ${statusCode} - ${err.message}`);
  }

  res.status(statusCode).json({
    status: 'error',
    message,
  });
});

async function bootstrap() {
  registerDbGracefulShutdown();

  if (!hasDatabaseUrl()) {
    console.warn(
      '[archivestore-api] DATABASE_URL not set in server/.env — copy server/.env.example and add your Neon PostgreSQL URI.',
    );
  } else {
    const ok = await checkDbConnection();
    if (ok) {
      console.log('[archivestore-api] Neon PostgreSQL connected (SELECT 1 ok)');
    }
  }

  app.listen(env.PORT, () => {
    console.log(`[archivestore-api] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

void bootstrap();
