import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import Stripe from 'stripe';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { config } from '../config';

const router = Router();
const stripe = new Stripe(config.stripeSecretKey, { apiVersion: '2024-06-20' });

// ─── Schemas ──────────────────────────────────────────────────────────────────
const createSubscriptionSchema = z.object({
  matchId: z.string().uuid(),
  serviceId: z.string().uuid(),
});

// ─── GET /subscriptions ───────────────────────────────────────────────────────
router.get(
  '/',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const role = req.user!.role;

      const subscriptions = await prisma.subscription.findMany({
        where:
          role === 'retail'
            ? { retailUserId: userId, status: { in: ['active', 'trialing', 'past_due'] } }
            : {
                match: { expertId: userId },
                status: { in: ['active', 'trialing', 'past_due'] },
              },
        include: {
          match: {
            include: {
              expert: { select: { id: true, displayName: true, profilePhotoUrl: true } },
              retail: { select: { id: true, displayName: true, profilePhotoUrl: true } },
            },
          },
          expertService: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ subscriptions, count: subscriptions.length });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /subscriptions ──────────────────────────────────────────────────────
router.post(
  '/',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.user!.role !== 'retail') {
        return next(createError('Only retail traders can subscribe to services', 403, 'FORBIDDEN'));
      }

      const { matchId, serviceId } = createSubscriptionSchema.parse(req.body);
      const retailUserId = req.user!.id;

      // Verify the match belongs to this retail user
      const match = await prisma.match.findUnique({
        where: { id: matchId },
        include: {
          expert: { select: { id: true, email: true, displayName: true } },
          retail: { select: { id: true, email: true } },
        },
      });

      if (!match || match.retailId !== retailUserId) {
        return next(createError('Match not found or access denied', 404, 'NOT_FOUND'));
      }
      if (match.status === 'unmatched') {
        return next(createError('Cannot subscribe to an unmatched pairing', 400, 'MATCH_INACTIVE'));
      }

      // Verify the service belongs to the expert in the match
      const service = await prisma.expertService.findFirst({
        where: { id: serviceId, expertId: match.expertId, isActive: true },
      });
      if (!service) {
        return next(createError('Service not found or inactive', 404, 'NOT_FOUND'));
      }

      // Check for existing active subscription
      const existingSub = await prisma.subscription.findFirst({
        where: {
          matchId,
          expertServiceId: serviceId,
          retailUserId,
          status: { in: ['active', 'trialing'] },
        },
      });
      if (existingSub) {
        return next(createError('Already subscribed to this service', 409, 'ALREADY_SUBSCRIBED'));
      }

      // Get or create Stripe customer for retail user
      const retailUser = await prisma.user.findUnique({ where: { id: retailUserId } });
      if (!retailUser) return next(createError('User not found', 404, 'NOT_FOUND'));

      let stripeCustomerId: string;
      let stripeSubscriptionId: string | undefined;
      let subscriptionStatus: 'trialing' | 'active' = 'active';
      let currentPeriodStart: Date | undefined;
      let currentPeriodEnd: Date | undefined;

      try {
        // Create Stripe customer
        const customer = await stripe.customers.create({
          email: retailUser.email,
          name: retailUser.displayName ?? retailUser.email,
          metadata: { userId: retailUserId, matchId },
        });
        stripeCustomerId = customer.id;

        if (service.billingPeriod === 'monthly' && service.stripePriceId) {
          // Create a Stripe subscription for recurring services
          const trialDays = service.trialDays ?? 0;
          const stripeSubParams: Stripe.SubscriptionCreateParams = {
            customer: stripeCustomerId,
            items: [{ price: service.stripePriceId }],
            metadata: { matchId, serviceId, retailUserId, expertId: match.expertId },
          };

          if (trialDays > 0) {
            stripeSubParams.trial_period_days = trialDays;
          }

          const stripeSub = await stripe.subscriptions.create(stripeSubParams);
          stripeSubscriptionId = stripeSub.id;
          subscriptionStatus = stripeSub.status === 'trialing' ? 'trialing' : 'active';
          currentPeriodStart = new Date((stripeSub as { current_period_start: number }).current_period_start * 1000);
          currentPeriodEnd = new Date((stripeSub as { current_period_end: number }).current_period_end * 1000);
        } else {
          // One-time payment — create payment intent
          await stripe.paymentIntents.create({
            amount: service.priceCents,
            currency: 'usd',
            customer: stripeCustomerId,
            metadata: { matchId, serviceId, retailUserId },
            description: `TradeMatch: ${service.title}`,
          });
          subscriptionStatus = 'active';
          currentPeriodStart = new Date();
        }
      } catch (stripeError) {
        console.error('[Stripe] Error creating subscription:', stripeError);
        return next(createError('Payment processing failed', 502, 'PAYMENT_FAILED'));
      }

      // Save subscription to DB
      const subscription = await prisma.subscription.create({
        data: {
          matchId,
          retailUserId,
          expertServiceId: serviceId,
          stripeSubscriptionId,
          stripeCustomerId,
          status: subscriptionStatus,
          currentPeriodStart,
          currentPeriodEnd,
        },
        include: {
          expertService: true,
          match: {
            include: {
              expert: { select: { id: true, displayName: true } },
            },
          },
        },
      });

      res.status(201).json(subscription);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /subscriptions/:subscriptionId/cancel ───────────────────────────────
router.post(
  '/:subscriptionId/cancel',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;

      const subscription = await prisma.subscription.findUnique({
        where: { id: req.params.subscriptionId },
      });

      if (!subscription || subscription.retailUserId !== userId) {
        return next(createError('Subscription not found or access denied', 404, 'NOT_FOUND'));
      }

      if (subscription.status === 'cancelled') {
        return next(createError('Subscription is already cancelled', 400, 'ALREADY_CANCELLED'));
      }

      // Cancel at period end in Stripe if we have a subscription ID
      if (subscription.stripeSubscriptionId) {
        try {
          await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
            cancel_at_period_end: true,
          });
        } catch (stripeError) {
          console.error('[Stripe] Error cancelling subscription:', stripeError);
          // Continue with DB update even if Stripe fails
        }
      }

      const updated = await prisma.subscription.update({
        where: { id: req.params.subscriptionId },
        data: { cancelAtPeriodEnd: true },
      });

      res.json({ message: 'Subscription will be cancelled at period end', subscription: updated });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
