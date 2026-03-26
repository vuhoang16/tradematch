import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma, redis } from '../db';
import { requireAuth, requireRole } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { config } from '../config';

const router = Router();

// ─── Schemas ──────────────────────────────────────────────────────────────────
const swipeSchema = z.object({
  expertId: z.string().uuid(),
  direction: z.enum(['right', 'left', 'super']),
});

const respondSchema = z.object({
  retailUserId: z.string().uuid(),
  accept: z.boolean(),
});

// ─── GET /discovery/queue (retail) ───────────────────────────────────────────
router.get(
  '/queue',
  requireAuth,
  requireRole('retail'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const cacheKey = `discovery:queue:${userId}`;

      // Try Redis cache first
      const cached = await redis.get(cacheKey);
      if (cached) {
        res.json(JSON.parse(cached));
        return;
      }

      // Get already-swiped expert IDs
      const swipedEvents = await prisma.swipeEvent.findMany({
        where: { swiperId: userId },
        select: { swipedId: true },
      });
      const swipedIds = swipedEvents.map((s) => s.swipedId);

      // Query live, verified experts not already swiped
      const experts = await prisma.user.findMany({
        where: {
          role: 'expert',
          kycStatus: 'verified',
          isActive: true,
          isSuspended: false,
          id: { notIn: [userId, ...swipedIds] },
          expertProfile: {
            isLive: true,
          },
        },
        include: {
          expertProfile: {
            select: {
              yearsExp: true,
              bio: true,
              tradingStyle: true,
              markets: true,
              totalReturn: true,
              maxDrawdown: true,
              winRate: true,
              tradeCount: true,
              trackRecordStart: true,
              brokerName: true,
              performanceVerified: true,
              socialTwitter: true,
              socialTvUrl: true,
              subscriptionTier: true,
              isLive: true,
            },
          },
        },
        take: 20,
        // Sort by subscription tier (elite > pro > basic) using raw ordering
        orderBy: [
          // Prisma doesn't support enum ordering directly; we cast to have elite first
          { expertProfile: { subscriptionTier: 'asc' } },
        ],
      });

      // Reorder: elite first, then pro, then basic
      const tierOrder: Record<string, number> = { elite: 0, pro: 1, basic: 2 };
      experts.sort((a, b) => {
        const tierA = tierOrder[a.expertProfile?.subscriptionTier ?? 'basic'] ?? 2;
        const tierB = tierOrder[b.expertProfile?.subscriptionTier ?? 'basic'] ?? 2;
        return tierA - tierB;
      });

      const result = {
        experts,
        count: experts.length,
      };

      // Cache for 5 minutes
      await redis.set(cacheKey, JSON.stringify(result), 'EX', config.discoveryCacheTtlSeconds);

      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /discovery/swipe (retail) ──────────────────────────────────────────
router.post(
  '/swipe',
  requireAuth,
  requireRole('retail'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { expertId, direction } = swipeSchema.parse(req.body);
      const retailUserId = req.user!.id;

      // Daily swipe rate limit via Redis
      const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
      const dailyKey = `swipe:daily:${retailUserId}:${today}`;
      const count = await redis.incr(dailyKey);
      if (count === 1) {
        // Set TTL to end of day (86400s max)
        await redis.expire(dailyKey, 86400);
      }
      if (count > config.dailySwipeLimit) {
        return next(
          createError(
            `Daily swipe limit of ${config.dailySwipeLimit} reached`,
            429,
            'SWIPE_LIMIT_EXCEEDED'
          )
        );
      }

      // Verify expert exists
      const expert = await prisma.user.findFirst({
        where: { id: expertId, role: 'expert' },
      });
      if (!expert) return next(createError('Expert not found', 404, 'NOT_FOUND'));

      // Check for existing swipe
      const existing = await prisma.swipeEvent.findUnique({
        where: { swiperId_swipedId: { swiperId: retailUserId, swipedId: expertId } },
      });
      if (existing) {
        return next(createError('Already swiped on this expert', 409, 'ALREADY_SWIPED'));
      }

      // Record the swipe
      await prisma.swipeEvent.create({
        data: {
          swiperId: retailUserId,
          swipedId: expertId,
          direction,
        },
      });

      // Invalidate discovery cache for this user
      await redis.del(`discovery:queue:${retailUserId}`);

      // If swiped right or super, check if expert already swiped right on this retail user
      if (direction === 'right' || direction === 'super') {
        const expertSwipe = await prisma.swipeEvent.findUnique({
          where: {
            swiperId_swipedId: { swiperId: expertId, swipedId: retailUserId },
          },
        });

        if (expertSwipe && (expertSwipe.direction === 'right' || expertSwipe.direction === 'super')) {
          // Check if match already exists
          const existingMatch = await prisma.match.findUnique({
            where: { expertId_retailId: { expertId, retailId: retailUserId } },
          });
          if (existingMatch && existingMatch.status === 'active') {
            return res.json({ matched: true, matchId: existingMatch.id });
          }

          // Create match
          const match = await prisma.match.create({
            data: { expertId, retailId: retailUserId },
          });
          return res.status(201).json({ matched: true, matchId: match.id });
        }
      }

      res.json({ matched: false });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /discovery/interested (expert) ──────────────────────────────────────
router.get(
  '/interested',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const expertId = req.user!.id;

      // Retail users who swiped right on this expert
      const rightSwipes = await prisma.swipeEvent.findMany({
        where: {
          swipedId: expertId,
          direction: { in: ['right', 'super'] },
        },
        include: {
          swiper: {
            select: {
              id: true,
              displayName: true,
              profilePhotoUrl: true,
              country: true,
              createdAt: true,
              retailProfile: {
                select: {
                  experienceLevel: true,
                  bio: true,
                  marketsInterest: true,
                  capitalRange: true,
                  riskTolerance: true,
                  primaryGoal: true,
                },
              },
            },
          },
        },
      });

      // Filter out those who already have a match with this expert
      const existingMatches = await prisma.match.findMany({
        where: { expertId, status: 'active' },
        select: { retailId: true },
      });
      const matchedRetailIds = new Set(existingMatches.map((m) => m.retailId));

      const interested = rightSwipes
        .filter((s) => !matchedRetailIds.has(s.swiperId))
        .map((s) => ({ swipedAt: s.swipedAt, user: s.swiper }));

      res.json({ interested, count: interested.length });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /discovery/respond (expert) ────────────────────────────────────────
router.post(
  '/respond',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { retailUserId, accept } = respondSchema.parse(req.body);
      const expertId = req.user!.id;

      // Check retail user swiped right on this expert
      const retailSwipe = await prisma.swipeEvent.findUnique({
        where: {
          swiperId_swipedId: { swiperId: retailUserId, swipedId: expertId },
        },
      });

      if (!retailSwipe || (retailSwipe.direction !== 'right' && retailSwipe.direction !== 'super')) {
        return next(
          createError('This retail trader has not swiped right on you', 400, 'NO_INTEREST')
        );
      }

      // Record expert's swipe
      const existingExpertSwipe = await prisma.swipeEvent.findUnique({
        where: { swiperId_swipedId: { swiperId: expertId, swipedId: retailUserId } },
      });

      if (!existingExpertSwipe) {
        await prisma.swipeEvent.create({
          data: {
            swiperId: expertId,
            swipedId: retailUserId,
            direction: accept ? 'right' : 'left',
          },
        });
      }

      if (!accept) {
        return res.json({ matched: false });
      }

      // Check if match already exists
      const existingMatch = await prisma.match.findUnique({
        where: { expertId_retailId: { expertId, retailId: retailUserId } },
      });
      if (existingMatch && existingMatch.status === 'active') {
        return res.json({ matched: true, matchId: existingMatch.id });
      }

      // Create match
      const match = await prisma.match.create({
        data: { expertId, retailId: retailUserId },
      });

      res.status(201).json({ matched: true, matchId: match.id });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
