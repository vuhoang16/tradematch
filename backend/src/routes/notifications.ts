import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  offset: z.coerce.number().int().min(0).default(0),
  unreadOnly: z.coerce.boolean().default(false),
});

// ─── GET /notifications ───────────────────────────────────────────────────────
router.get(
  '/',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const { limit, offset, unreadOnly } = paginationSchema.parse(req.query);

      const where: Record<string, unknown> = { userId };
      if (unreadOnly) where.isRead = false;

      const [notifications, total, unreadCount] = await Promise.all([
        prisma.notification.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
        }),
        prisma.notification.count({ where }),
        prisma.notification.count({ where: { userId, isRead: false } }),
      ]);

      res.json({
        notifications,
        total,
        unreadCount,
        hasMore: offset + notifications.length < total,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /notifications/read-all ─────────────────────────────────────────────
router.post(
  '/read-all',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;

      const result = await prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true },
      });

      res.json({ message: 'All notifications marked as read', updatedCount: result.count });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
