import crypto from 'crypto';
import { LiveSession, ILiveSession } from '../models/LiveSession.js';
import { Course } from '../models/Course.js';
import { AppError } from '../middleware/errorHandler.js';

export class LiveService {
  static async createSession(
    courseId: string,
    instructorId: string,
    userRole: string,
    title: string,
    description: string,
    scheduledStartTime: Date
  ): Promise<ILiveSession> {
    const course = await Course.findById(courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId.toString() !== instructorId && userRole !== 'admin') {
      throw new AppError('Unauthorized to schedule live classes for this course', 403);
    }

    const roomId = `meet-${courseId.slice(-6)}-${crypto.randomBytes(3).toString('hex')}`;

    const session = new LiveSession({
      courseId,
      instructorId,
      title,
      description,
      roomId,
      scheduledStartTime,
      status: 'scheduled',
    });
    await session.save();
    return session;
  }

  static async getCourseSessions(courseId: string): Promise<ILiveSession[]> {
    return LiveSession.find({ courseId })
      .populate('instructorId', 'name avatarUrl')
      .sort({ scheduledStartTime: 1 })
      .lean() as any;
  }

  static async getSessionByRoomId(roomId: string) {
    const session = await LiveSession.findOne({ roomId })
      .populate('instructorId', 'name avatarUrl')
      .populate('courseId', 'title')
      .lean();
    if (!session) throw new AppError('Live session room not found', 404);
    return session;
  }

  static async setSessionStatus(
    roomId: string,
    instructorId: string,
    userRole: string,
    status: 'scheduled' | 'live' | 'ended'
  ): Promise<ILiveSession> {
    const session = await LiveSession.findOne({ roomId });
    if (!session) throw new AppError('Session not found', 404);

    if (session.instructorId.toString() !== instructorId && userRole !== 'admin') {
      throw new AppError('Unauthorized', 403);
    }

    session.status = status;
    if (status === 'live' && !session.actualStartTime) {
      session.actualStartTime = new Date();
    } else if (status === 'ended') {
      session.endedAt = new Date();
    }

    await session.save();
    return session;
  }
}
