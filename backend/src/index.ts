import 'dotenv/config';
import http from 'http';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

import { config } from './config';
import { prisma, connectMongo, disconnectAll } from './db';
import { initSocket } from './socket';
import { errorHandler } from './middleware/errorHandler';

// ─── Route imports ────────────────────────────────────────────────────────────
import authRoutes from './routes/auth';
import expertRoutes from './routes/experts';
import retailRoutes from './routes/retail';
import discoveryRoutes from './routes/discovery';
import matchRoutes from './routes/matches';
import chatRoutes from './routes/chat';
import subscriptionRoutes from './routes/subscriptions';
import notificationRoutes from './routes/notifications';

// ─── App setup ────────────────────────────────────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

// ─── Security middleware ──────────────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: config.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Rate limiting ────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many requests, please try again later',
  },
});
app.use(limiter);

// ─── Stricter rate limit for auth routes ──────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    code: 'AUTH_RATE_LIMIT_EXCEEDED',
    message: 'Too many authentication attempts, please try again later',
  },
});

// ─── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'TradeMatch API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    env: config.env,
  });
});

app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks: {
        postgres: 'ok',
      },
    });
  } catch {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
    });
  }
});

// ─── API Routes ───────────────────────────────────────────────────────────────
const API = '/api/v1';

app.use(`${API}/auth`, authLimiter, authRoutes);
app.use(`${API}/experts`, expertRoutes);
app.use(`${API}/retail`, retailRoutes);
app.use(`${API}/discovery`, discoveryRoutes);
app.use(`${API}/matches`, matchRoutes);
app.use(`${API}/matches`, chatRoutes);         // chat routes use /:matchId/messages
app.use(`${API}/subscriptions`, subscriptionRoutes);
app.use(`${API}/notifications`, notificationRoutes);

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ code: 'NOT_FOUND', message: 'Route not found' });
});

// ─── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Bootstrap ────────────────────────────────────────────────────────────────
async function bootstrap() {
  try {
    // Connect to MongoDB
    await connectMongo();

    // Verify Prisma / PostgreSQL connection
    await prisma.$connect();
    console.log('[Postgres] Connected');

    // Initialize Socket.io
    initSocket(httpServer);

    // Start HTTP server
    httpServer.listen(config.port, () => {
      console.log(`[Server] TradeMatch API running on port ${config.port} (${config.env})`);
      console.log(`[Server] Health check: http://localhost:${config.port}/health`);
      console.log(`[Server] API base: http://localhost:${config.port}${API}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
}

// ─── Graceful shutdown ────────────────────────────────────────────────────────
async function shutdown(signal: string) {
  console.log(`[Server] Received ${signal}, shutting down gracefully...`);
  httpServer.close(async () => {
    await disconnectAll();
    console.log('[Server] Shutdown complete');
    process.exit(0);
  });
  // Force exit after 10 seconds
  setTimeout(() => {
    console.error('[Server] Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  console.error('[Server] Unhandled rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught exception:', err);
  process.exit(1);
});

bootstrap();

export { app, httpServer };
