import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { Message } from '../models/message.model';
import { requireAuth } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { getIo } from '../socket';

const router = Router();

// ─── Schemas ──────────────────────────────────────────────────────────────────
const sendMessageSchema = z.object({
  content: z.string().min(1).max(4000),
  type: z.enum(['text', 'image']).default('text'),
});

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  before: z.string().optional(), // ISO datetime cursor (createdAt of oldest loaded message)
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
async function verifyMatchAccess(matchId: string, userId: string) {
  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) return null;
  if (match.expertId !== userId && match.retailId !== userId) return null;
  return match;
}

// ─── GET /matches/:matchId/messages ──────────────────────────────────────────
router.get(
  '/:matchId/messages',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const match = await verifyMatchAccess(req.params.matchId, req.user!.id);
      if (!match) return next(createError('Match not found or access denied', 404, 'NOT_FOUND'));

      const { limit, before } = paginationSchema.parse(req.query);

      const query: Record<string, unknown> = { matchId: req.params.matchId };
      if (before) {
        query.createdAt = { $lt: new Date(before) };
      }

      const messages = await Message.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      // Return in ascending order for display
      messages.reverse();

      const hasMore = messages.length === limit;
      const nextCursor = hasMore && messages.length > 0
        ? messages[0].createdAt?.toISOString()
        : null;

      res.json({ messages, hasMore, nextCursor });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /matches/:matchId/messages ─────────────────────────────────────────
router.post(
  '/:matchId/messages',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const match = await verifyMatchAccess(req.params.matchId, req.user!.id);
      if (!match) return next(createError('Match not found or access denied', 404, 'NOT_FOUND'));

      if (match.status === 'unmatched') {
        return next(createError('Cannot send messages to an unmatched conversation', 403, 'MATCH_INACTIVE'));
      }

      const { content, type } = sendMessageSchema.parse(req.body);

      const message = await Message.create({
        matchId: req.params.matchId,
        senderId: req.user!.id,
        type,
        content,
        readBy: [req.user!.id],
      });

      // Emit to match room via Socket.io
      try {
        const io = getIo();
        io.to(`match:${req.params.matchId}`).emit('new_message', {
          id: message._id,
          matchId: message.matchId,
          senderId: message.senderId,
          type: message.type,
          content: message.content,
          readBy: message.readBy,
          createdAt: message.createdAt,
        });
      } catch {
        // Socket.io may not be initialized during testing
        console.warn('[Chat] Socket.io not available for real-time emit');
      }

      res.status(201).json(message);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /matches/:matchId/messages/read ─────────────────────────────────────
router.post(
  '/:matchId/messages/read',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const match = await verifyMatchAccess(req.params.matchId, req.user!.id);
      if (!match) return next(createError('Match not found or access denied', 404, 'NOT_FOUND'));

      const userId = req.user!.id;

      // Add userId to readBy array for all unread messages in this match
      const result = await Message.updateMany(
        {
          matchId: req.params.matchId,
          readBy: { $ne: userId },
        },
        {
          $addToSet: { readBy: userId },
        }
      );

      // Notify other party that messages were read
      try {
        const io = getIo();
        io.to(`match:${req.params.matchId}`).emit('messages_read', {
          matchId: req.params.matchId,
          readBy: userId,
        });
      } catch {
        // Socket.io may not be initialized
      }

      res.json({ message: 'Messages marked as read', updatedCount: result.modifiedCount });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
