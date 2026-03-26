import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma, redis } from './db';
import { Message } from './models/message.model';
import { config } from './config';
import { JwtPayload } from './middleware/auth';

let io: Server;

interface AuthenticatedSocket extends Socket {
  user?: JwtPayload;
}

// ─── Exported getter (used by routes) ────────────────────────────────────────
export function getIo(): Server {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

// ─── Initialize Socket.io ─────────────────────────────────────────────────────
export function initSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: config.corsOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // ─── JWT Authentication middleware ─────────────────────────────────────────
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const payload = jwt.verify(token, config.jwtSecret) as JwtPayload;
      socket.user = payload;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  // ─── Connection handler ────────────────────────────────────────────────────
  io.on('connection', async (socket: AuthenticatedSocket) => {
    const user = socket.user!;
    console.log(`[Socket] User connected: ${user.id} (${user.role})`);

    // Join personal room
    socket.join(`user:${user.id}`);

    // Update presence in Redis
    await redis.set(`presence:${user.id}`, 'online', 'EX', 300);

    // ─── join_match event ────────────────────────────────────────────────────
    socket.on('join_match', async (data: { matchId: string }, callback?: (res: unknown) => void) => {
      try {
        const match = await prisma.match.findUnique({
          where: { id: data.matchId },
        });

        if (!match) {
          if (callback) callback({ error: 'Match not found' });
          return;
        }

        if (match.expertId !== user.id && match.retailId !== user.id) {
          if (callback) callback({ error: 'Access denied' });
          return;
        }

        socket.join(`match:${data.matchId}`);
        console.log(`[Socket] User ${user.id} joined match room: match:${data.matchId}`);

        if (callback) callback({ success: true, room: `match:${data.matchId}` });
      } catch (err) {
        console.error('[Socket] join_match error:', err);
        if (callback) callback({ error: 'Internal error' });
      }
    });

    // ─── send_message event ──────────────────────────────────────────────────
    socket.on(
      'send_message',
      async (
        data: { matchId: string; content: string; type?: 'text' | 'image' },
        callback?: (res: unknown) => void
      ) => {
        try {
          if (!data.matchId || !data.content) {
            if (callback) callback({ error: 'matchId and content are required' });
            return;
          }

          // Verify match access
          const match = await prisma.match.findUnique({ where: { id: data.matchId } });
          if (!match || (match.expertId !== user.id && match.retailId !== user.id)) {
            if (callback) callback({ error: 'Access denied' });
            return;
          }
          if (match.status === 'unmatched') {
            if (callback) callback({ error: 'Match is inactive' });
            return;
          }

          const message = await Message.create({
            matchId: data.matchId,
            senderId: user.id,
            type: data.type ?? 'text',
            content: data.content,
            readBy: [user.id],
          });

          const messagePayload = {
            id: message._id,
            matchId: message.matchId,
            senderId: message.senderId,
            type: message.type,
            content: message.content,
            readBy: message.readBy,
            createdAt: message.createdAt,
          };

          // Emit to all members of the match room
          io.to(`match:${data.matchId}`).emit('new_message', messagePayload);

          // Also push a notification to the other party
          const otherUserId = match.expertId === user.id ? match.retailId : match.expertId;
          io.to(`user:${otherUserId}`).emit('notification', {
            type: 'new_message',
            matchId: data.matchId,
            senderId: user.id,
          });

          if (callback) callback({ success: true, message: messagePayload });
        } catch (err) {
          console.error('[Socket] send_message error:', err);
          if (callback) callback({ error: 'Failed to send message' });
        }
      }
    );

    // ─── typing event ────────────────────────────────────────────────────────
    socket.on('typing', (data: { matchId: string; isTyping: boolean }) => {
      if (!data.matchId) return;

      // Broadcast to match room (excluding sender)
      socket.to(`match:${data.matchId}`).emit('user_typing', {
        matchId: data.matchId,
        userId: user.id,
        isTyping: data.isTyping,
      });
    });

    // ─── Disconnect ──────────────────────────────────────────────────────────
    socket.on('disconnect', async (reason) => {
      console.log(`[Socket] User disconnected: ${user.id} — reason: ${reason}`);

      // Update presence to offline in Redis
      await redis.del(`presence:${user.id}`);

      // Broadcast offline status to match rooms this user was in
      const rooms = Array.from(socket.rooms).filter((r) => r.startsWith('match:'));
      for (const room of rooms) {
        io.to(room).emit('user_presence', { userId: user.id, status: 'offline' });
      }
    });
  });

  console.log('[Socket] Socket.io initialized');
  return io;
}
