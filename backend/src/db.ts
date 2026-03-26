import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import mongoose from 'mongoose';
import { config } from './config';

// ─── Prisma ───────────────────────────────────────────────────────────────────
export const prisma = new PrismaClient({
  log: config.env === 'development' ? ['query', 'warn', 'error'] : ['error'],
});

// ─── Redis ────────────────────────────────────────────────────────────────────
export const redis = new Redis(config.redisUrl, {
  maxRetriesPerRequest: 3,
  lazyConnect: false,
});

redis.on('connect', () => {
  console.log('[Redis] Connected');
});

redis.on('error', (err: Error) => {
  console.error('[Redis] Error:', err.message);
});

// ─── MongoDB / Mongoose ───────────────────────────────────────────────────────
export async function connectMongo(): Promise<void> {
  try {
    await mongoose.connect(config.mongoUrl, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('[MongoDB] Connected');
  } catch (err) {
    console.error('[MongoDB] Connection error:', err);
    throw err;
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB] Disconnected');
});

// ─── Graceful shutdown ────────────────────────────────────────────────────────
export async function disconnectAll(): Promise<void> {
  await prisma.$disconnect();
  await redis.quit();
  await mongoose.disconnect();
  console.log('[DB] All connections closed');
}
