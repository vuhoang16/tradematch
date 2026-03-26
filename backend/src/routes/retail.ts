import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth, requireRole } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// ─── Schemas ──────────────────────────────────────────────────────────────────
const updateRetailProfileSchema = z.object({
  experienceLevel: z
    .enum(['beginner', 'intermediate', 'advanced', 'professional'])
    .optional(),
  bio: z.string().max(2000).optional(),
  marketsInterest: z.array(z.string()).optional(),
  capitalRange: z
    .enum(['under_10k', 'k10_50k', 'k50_100k', 'k100_500k', 'over_500k'])
    .optional(),
  riskTolerance: z.enum(['conservative', 'moderate', 'aggressive']).optional(),
  primaryGoal: z.string().max(500).optional(),
  timeAvailability: z.string().max(200).optional(),
  displayName: z.string().min(1).optional(),
  profilePhotoUrl: z.string().url().optional(),
  country: z.string().optional(),
});

// ─── GET /retail/profile ──────────────────────────────────────────────────────
router.get(
  '/profile',
  requireAuth,
  requireRole('retail'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { retailProfile: true },
      });
      if (!user) return next(createError('User not found', 404, 'NOT_FOUND'));
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /retail/profile ──────────────────────────────────────────────────────
router.put(
  '/profile',
  requireAuth,
  requireRole('retail'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = updateRetailProfileSchema.parse(req.body);
      const { displayName, profilePhotoUrl, country, ...profileFields } = data;

      const userUpdateData: Record<string, unknown> = {};
      if (displayName !== undefined) userUpdateData.displayName = displayName;
      if (profilePhotoUrl !== undefined) userUpdateData.profilePhotoUrl = profilePhotoUrl;
      if (country !== undefined) userUpdateData.country = country;

      const [updatedUser] = await prisma.$transaction([
        prisma.user.update({
          where: { id: req.user!.id },
          data: userUpdateData,
          include: { retailProfile: true },
        }),
        prisma.retailProfile.update({
          where: { userId: req.user!.id },
          data: profileFields,
        }),
      ]);

      res.json(updatedUser);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
