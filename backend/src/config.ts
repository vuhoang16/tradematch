import dotenv from 'dotenv';

dotenv.config();

function required(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),

  // Database
  databaseUrl: required(
    'DATABASE_URL',
    'postgresql://tradematch:tradematch_dev@localhost:5432/tradematch'
  ),
  redisUrl: required('REDIS_URL', 'redis://localhost:6379'),
  mongoUrl: required(
    'MONGO_URL',
    'mongodb://tradematch:tradematch_dev@localhost:27017/tradematch?authSource=admin'
  ),

  // JWT
  jwtSecret: required('JWT_SECRET', 'local_dev_jwt_secret_change_in_production'),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  jwtRefreshExpiresInSeconds: parseInt(
    process.env.JWT_REFRESH_EXPIRES_SECONDS ?? String(30 * 24 * 60 * 60),
    10
  ),

  // CORS
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3001,http://localhost:8081').split(','),

  // Stripe
  stripeSecretKey: required('STRIPE_SECRET_KEY', 'sk_test_placeholder'),
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',

  // Rate limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? String(15 * 60 * 1000), 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),

  // Swipe limits
  dailySwipeLimit: parseInt(process.env.DAILY_SWIPE_LIMIT ?? '50', 10),

  // Discovery cache TTL
  discoveryCacheTtlSeconds: parseInt(process.env.DISCOVERY_CACHE_TTL ?? '300', 10),
};
