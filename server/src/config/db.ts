import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export async function connectDB(): Promise<typeof mongoose | null> {
  const uri = env.NODE_ENV === 'test' ? env.MONGODB_TEST_URI : env.MONGODB_URI;

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info(`✅ MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error: any) {
    logger.warn(`⚠️ MongoDB connection attempt failed: ${error.message}`);
    logger.warn(`ℹ️ If running locally, make sure MongoDB is started at ${uri}`);
    logger.warn(`ℹ️ You can start local MongoDB via: "D:\\MongoDB\\MongoDB\\Server\\8.3\\bin\\mongod.exe" --dbpath "D:\\MongoDB\\data"`);
    return null;
  }
}

export async function disconnectDB(): Promise<void> {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected');
  } catch (err: any) {
    logger.error(`Error disconnecting MongoDB: ${err.message}`);
  }
}

