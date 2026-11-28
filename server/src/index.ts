import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { registerSocketHandlers } from './socket/index.js';

async function startServer() {
  await connectDB();

  const app = createApp();
  const httpServer = http.createServer(app);

  // Initialize Socket.io Gateway
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    },
  });

  registerSocketHandlers(io);

  httpServer.listen(env.PORT, () => {
    logger.info(`🚀 CollabLearn Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`🔗 API Base: http://localhost:${env.PORT}/api/v1`);
    logger.info(`🏥 Health Check: http://localhost:${env.PORT}/health`);
  });

  // Graceful Shutdown
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Gracefully shutting down...`);
    httpServer.close(async () => {
      await disconnectDB();
      logger.info('HTTP server closed, database disconnected.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  logger.error(`Fatal startup error: ${err.message}`);
  process.exit(1);
});

