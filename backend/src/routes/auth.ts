import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { prisma, redis } from '../db';
import { config } from '../config';
import { requireAuth } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// ─── Schemas ──────────────────────────────────────────────────────────────────
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['expert', 'retail']),
  displayName: z.string().min(1).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function generateAccessToken(userId: string, role: string, email: string): string {
  return jwt.sign({ id: userId, role, email }, config.jwtSecret, {
    expiresIn: config.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

async function generateRefreshToken(userId: string): Promise<{ token: string; tokenId: string }> {
  const tokenId = uuidv4();
  const token = jwt.sign({ id: userId, tokenId }, config.jwtSecret, {
    expiresIn: config.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'],
  });
  const redisKey = `refresh:${userId}:${tokenId}`;
  await redis.set(redisKey, '1', 'EX', config.jwtRefreshExpiresInSeconds);
  return { token, tokenId };
}

// ─── POST /auth/register ──────────────────────────────────────────────────────
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, role, displayName } = registerSchema.parse(req.body);

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        displayName: displayName ?? null,
      },
    });

    // Create empty profile records
    if (role === 'expert') {
      await prisma.expertProfile.create({ data: { userId: user.id } });
    } else if (role === 'retail') {
      await prisma.retailProfile.create({ data: { userId: user.id } });
    }

    const accessToken = generateAccessToken(user.id, user.role, user.email);
    const { token: refreshToken } = await generateRefreshToken(user.id);

    res.status(201).json({
      userId: user.id,
      role: user.role,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /auth/login ─────────────────────────────────────────────────────────
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return next(createError('Invalid email or password', 401, 'INVALID_CREDENTIALS'));
    }
    if (user.isSuspended) {
      return next(createError('Account suspended', 403, 'ACCOUNT_SUSPENDED'));
    }
    if (!user.isActive) {
      return next(createError('Account inactive', 403, 'ACCOUNT_INACTIVE'));
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      return next(createError('Invalid email or password', 401, 'INVALID_CREDENTIALS'));
    }

    const accessToken = generateAccessToken(user.id, user.role, user.email);
    const { token: refreshToken } = await generateRefreshToken(user.id);

    res.json({
      userId: user.id,
      role: user.role,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /auth/refresh ───────────────────────────────────────────────────────
router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);

    let payload: { id: string; tokenId: string };
    try {
      payload = jwt.verify(refreshToken, config.jwtSecret) as { id: string; tokenId: string };
    } catch {
      return next(createError('Invalid or expired refresh token', 401, 'REFRESH_TOKEN_INVALID'));
    }

    const redisKey = `refresh:${payload.id}:${payload.tokenId}`;
    const exists = await redis.get(redisKey);
    if (!exists) {
      return next(createError('Refresh token has been revoked', 401, 'REFRESH_TOKEN_REVOKED'));
    }

    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user || !user.isActive || user.isSuspended) {
      return next(createError('User not found or inactive', 401, 'USER_INACTIVE'));
    }

    // Rotate: revoke old refresh token, issue new ones
    await redis.del(redisKey);
    const accessToken = generateAccessToken(user.id, user.role, user.email);
    const { token: newRefreshToken } = await generateRefreshToken(user.id);

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    next(err);
  }
});

// ─── POST /auth/logout ────────────────────────────────────────────────────────
router.post('/logout', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);

    let payload: { id: string; tokenId: string };
    try {
      payload = jwt.verify(refreshToken, config.jwtSecret) as { id: string; tokenId: string };
    } catch {
      // Token already expired or invalid — still OK to 200
      res.json({ message: 'Logged out' });
      return;
    }

    const redisKey = `refresh:${payload.id}:${payload.tokenId}`;
    await redis.del(redisKey);

    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
});

export default router;
