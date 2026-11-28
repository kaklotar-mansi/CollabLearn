import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyAccessToken, ACCESS_COOKIE_NAME } from '../utils/jwt.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { LiveSession } from '../models/LiveSession.js';
import { User } from '../models/User.js';
import { logger } from '../utils/logger.js';

interface AuthenticatedSocket extends Socket {
  user?: {
    userId: string;
    role: string;
    email: string;
    name?: string;
  };
}

export function registerSocketHandlers(io: SocketIOServer): void {
  // Middleware to authenticate socket connections
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      let token = socket.handshake.auth?.token;

      if (!token && socket.handshake.headers.cookie) {
        const cookies = Object.fromEntries(
          socket.handshake.headers.cookie.split('; ').map((c) => c.split('='))
        );
        token = cookies[ACCESS_COOKIE_NAME];
      }

      if (token) {
        const payload = verifyAccessToken(token);
        if (payload) {
          const user = await User.findById(payload.userId).select('name role email').lean();
          socket.user = {
            userId: payload.userId,
            role: payload.role,
            email: payload.email,
            name: user?.name || 'Anonymous Learner',
          };
        }
      }
      next();
    } catch {
      next();
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.debug(`Socket connected: ${socket.id} (User: ${socket.user?.name || 'Guest'})`);

    // 1. Text Discussion Rooms
    socket.on('join_room', ({ roomId }: { roomId: string }) => {
      socket.join(roomId);
      logger.debug(`Socket ${socket.id} joined room: ${roomId}`);
    });

    socket.on('leave_room', ({ roomId }: { roomId: string }) => {
      socket.leave(roomId);
    });

    socket.on(
      'send_message',
      async ({
        roomId,
        message,
        replyToId,
      }: {
        roomId: string;
        message: string;
        replyToId?: string;
      }) => {
        if (!socket.user || !message.trim()) return;

        try {
          const chatMsg = new ChatMessage({
            roomId,
            senderId: socket.user.userId,
            senderName: socket.user.name,
            senderRole: socket.user.role,
            message: message.trim(),
            replyToId: replyToId ? (replyToId as any) : undefined,
          });
          await chatMsg.save();

          io.to(roomId).emit('new_message', {
            _id: chatMsg._id,
            roomId,
            senderId: socket.user.userId,
            senderName: socket.user.name,
            senderRole: socket.user.role,
            message: chatMsg.message,
            createdAt: chatMsg.createdAt,
            replyToId,
          });
        } catch (err: any) {
          logger.error(`Error saving chat message: ${err.message}`);
        }
      }
    );

    socket.on('typing', ({ roomId }: { roomId: string }) => {
      if (socket.user) {
        socket.to(roomId).emit('user_typing', {
          userId: socket.user.userId,
          name: socket.user.name,
        });
      }
    });

    socket.on('stop_typing', ({ roomId }: { roomId: string }) => {
      if (socket.user) {
        socket.to(roomId).emit('user_stop_typing', {
          userId: socket.user.userId,
        });
      }
    });

    // 2. WebRTC Live Class Signaling
    socket.on('join_live_room', async ({ roomId }: { roomId: string }) => {
      socket.join(roomId);
      const userInfo = {
        socketId: socket.id,
        userId: socket.user?.userId,
        name: socket.user?.name || 'Guest Student',
        role: socket.user?.role || 'student',
      };

      // Notify others in the live room that a new peer joined
      socket.to(roomId).emit('peer_joined', userInfo);

      // Track attendee in DB
      if (socket.user?.userId) {
        LiveSession.findOneAndUpdate(
          { roomId, 'attendees.userId': { $ne: socket.user.userId } },
          {
            $push: {
              attendees: {
                userId: socket.user.userId,
                userName: socket.user.name,
                joinedAt: new Date(),
              },
            },
          }
        ).catch(() => {});
      }
    });

    // WebRTC offer / answer / ICE candidate forwarding
    socket.on('webrtc_signal', ({ to, signal }: { to: string; signal: any }) => {
      io.to(to).emit('webrtc_signal', {
        from: socket.id,
        signal,
        userInfo: {
          userId: socket.user?.userId,
          name: socket.user?.name,
        },
      });
    });

    socket.on('raise_hand', ({ roomId }: { roomId: string }) => {
      if (socket.user) {
        io.to(roomId).emit('hand_raised', {
          userId: socket.user.userId,
          name: socket.user.name,
          timestamp: new Date(),
        });
      }
    });

    socket.on('disconnecting', () => {
      for (const room of socket.rooms) {
        if (room !== socket.id) {
          socket.to(room).emit('peer_left', { socketId: socket.id });
        }
      }
    });
  });
}
