import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth, requireRole } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// ─── Schemas ──────────────────────────────────────────────────────────────────
const updateProfileSchema = z.object({
  yearsExp: z.number().int().min(0).optional(),
  bio: z.string().max(2000).optional(),
  tradingStyle: z
    .enum(['scalping', 'day_trading', 'swing_trading', 'position_trading', 'algorithmic'])
    .optional(),
  markets: z.array(z.string()).optional(),
  totalReturn: z.number().optional(),
  maxDrawdown: z.number().optional(),
  winRate: z.number().min(0).max(100).optional(),
  tradeCount: z.number().int().min(0).optional(),
  trackRecordStart: z.string().datetime().optional(),
  brokerName: z.string().optional(),
  socialTwitter: z.string().optional(),
  socialTvUrl: z.string().optional(),
  displayName: z.string().min(1).optional(),
  profilePhotoUrl: z.string().url().optional(),
  country: z.string().optional(),
});

const createServiceSchema = z.object({
  serviceType: z.enum(['copy_trading', 'coaching', 'referral']),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  priceCents: z.number().int().min(0),
  billingPeriod: z.enum(['monthly', 'one_time']),
  trialDays: z.number().int().min(0).optional(),
});

const updateServiceSchema = createServiceSchema.partial().extend({
  isActive: z.boolean().optional(),
});

// ─── GET /experts/profile (own) ───────────────────────────────────────────────
router.get(
  '/profile',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { expertProfile: true },
      });
      if (!user) return next(createError('User not found', 404, 'NOT_FOUND'));
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /experts/profile ─────────────────────────────────────────────────────
router.put(
  '/profile',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = updateProfileSchema.parse(req.body);
      const { displayName, profilePhotoUrl, country, ...profileFields } = data;

      // Update user top-level fields
      const userUpdateData: Record<string, unknown> = {};
      if (displayName !== undefined) userUpdateData.displayName = displayName;
      if (profilePhotoUrl !== undefined) userUpdateData.profilePhotoUrl = profilePhotoUrl;
      if (country !== undefined) userUpdateData.country = country;

      // Build profile update data
      const profileUpdateData: Record<string, unknown> = { ...profileFields };
      if (profileFields.trackRecordStart) {
        profileUpdateData.trackRecordStart = new Date(profileFields.trackRecordStart);
      }

      const [updatedUser] = await prisma.$transaction([
        prisma.user.update({
          where: { id: req.user!.id },
          data: userUpdateData,
          include: { expertProfile: true },
        }),
        prisma.expertProfile.update({
          where: { userId: req.user!.id },
          data: profileUpdateData,
        }),
      ]);

      res.json(updatedUser);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /experts/profile/go-live ────────────────────────────────────────────
router.post(
  '/profile/go-live',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
      if (!user) return next(createError('User not found', 404, 'NOT_FOUND'));

      if (user.kycStatus !== 'verified') {
        return next(
          createError('KYC verification required before going live', 403, 'KYC_REQUIRED')
        );
      }

      const profile = await prisma.expertProfile.update({
        where: { userId: req.user!.id },
        data: { isLive: true },
      });

      res.json({ message: 'Profile is now live', profile });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /experts/:expertId/profile (public) ──────────────────────────────────
router.get(
  '/:expertId/profile',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.params.expertId, role: 'expert' },
        select: {
          id: true,
          displayName: true,
          profilePhotoUrl: true,
          country: true,
          createdAt: true,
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
      });
      if (!user) return next(createError('Expert not found', 404, 'NOT_FOUND'));
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /experts/services ────────────────────────────────────────────────────
router.get(
  '/services',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const services = await prisma.expertService.findMany({
        where: { expertId: req.user!.id },
        orderBy: { createdAt: 'desc' },
      });
      res.json(services);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /experts/services ───────────────────────────────────────────────────
router.post(
  '/services',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createServiceSchema.parse(req.body);
      const service = await prisma.expertService.create({
        data: {
          ...data,
          expertId: req.user!.id,
        },
      });
      res.status(201).json(service);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /experts/services/:serviceId ────────────────────────────────────────
router.put(
  '/services/:serviceId',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = updateServiceSchema.parse(req.body);

      const existing = await prisma.expertService.findFirst({
        where: { id: req.params.serviceId, expertId: req.user!.id },
      });
      if (!existing) return next(createError('Service not found', 404, 'NOT_FOUND'));

      const service = await prisma.expertService.update({
        where: { id: req.params.serviceId },
        data,
      });
      res.json(service);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /experts/services/:serviceId ─────────────────────────────────────
router.delete(
  '/services/:serviceId',
  requireAuth,
  requireRole('expert'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.expertService.findFirst({
        where: { id: req.params.serviceId, expertId: req.user!.id },
      });
      if (!existing) return next(createError('Service not found', 404, 'NOT_FOUND'));

      await prisma.expertService.delete({ where: { id: req.params.serviceId } });
      res.json({ message: 'Service deleted' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
