import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// ─── Helpers ──────────────────────────────────────────────────────────────────
async function verifyMatchMember(matchId: string, userId: string) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      expert: {
        select: {
          id: true,
          displayName: true,
          profilePhotoUrl: true,
          role: true,
          expertProfile: {
            select: {
              bio: true,
              tradingStyle: true,
              markets: true,
              subscriptionTier: true,
              isLive: true,
            },
          },
        },
      },
      retail: {
        select: {
          id: true,
          displayName: true,
          profilePhotoUrl: true,
          role: true,
          retailProfile: {
            select: {
              bio: true,
              experienceLevel: true,
              marketsInterest: true,
              capitalRange: true,
            },
          },
        },
      },
    },
  });
  if (!match) return null;
  if (match.expertId !== userId && match.retailId !== userId) return null;
  return match;
}

// ─── GET /matches ─────────────────────────────────────────────────────────────
router.get(
  '/',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const role = req.user!.role;

      const matches = await prisma.match.findMany({
        where:
          role === 'expert'
            ? { expertId: userId }
            : role === 'retail'
            ? { retailId: userId }
            : { OR: [{ expertId: userId }, { retailId: userId }] },
        include: {
          expert: {
            select: {
              id: true,
              displayName: true,
              profilePhotoUrl: true,
              country: true,
              expertProfile: {
                select: {
                  bio: true,
                  tradingStyle: true,
                  markets: true,
                  winRate: true,
                  totalReturn: true,
                  subscriptionTier: true,
                  isLive: true,
                },
              },
            },
          },
          retail: {
            select: {
              id: true,
              displayName: true,
              profilePhotoUrl: true,
              country: true,
              retailProfile: {
                select: {
                  bio: true,
                  experienceLevel: true,
                  marketsInterest: true,
                  capitalRange: true,
                },
              },
            },
          },
          subscriptions: {
            where: { status: { in: ['active', 'trialing'] } },
            take: 1,
          },
        },
        orderBy: { matchedAt: 'desc' },
      });

      res.json({ matches, count: matches.length });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /matches/:matchId/unmatch ───────────────────────────────────────────
router.post(
  '/:matchId/unmatch',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const match = await verifyMatchMember(req.params.matchId, userId);

      if (!match) return next(createError('Match not found or access denied', 404, 'NOT_FOUND'));
      if (match.status === 'unmatched') {
        return next(createError('Match is already unmatched', 400, 'ALREADY_UNMATCHED'));
      }

      const updated = await prisma.match.update({
        where: { id: match.id },
        data: {
          status: 'unmatched',
          unmatchedAt: new Date(),
          unmatchedBy: userId,
        },
      });

      // Cancel active subscriptions tied to this match
      await prisma.subscription.updateMany({
        where: {
          matchId: match.id,
          status: { in: ['active', 'trialing', 'past_due'] },
        },
        data: { status: 'cancelled', cancelAtPeriodEnd: true },
      });

      res.json({ message: 'Unmatched successfully', match: updated });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /matches/:matchId/report ────────────────────────────────────────────
router.post(
  '/:matchId/report',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const match = await verifyMatchMember(req.params.matchId, userId);

      if (!match) return next(createError('Match not found or access denied', 404, 'NOT_FOUND'));

      const reportData = {
        matchId: match.id,
        reporterId: userId,
        reason: req.body.reason ?? 'No reason provided',
        timestamp: new Date().toISOString(),
      };

      // Log for admin review (placeholder — integrate admin system later)
      console.log('[REPORT] Match report submitted:', JSON.stringify(reportData, null, 2));

      res.json({ message: 'Report submitted. Our team will review it shortly.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
