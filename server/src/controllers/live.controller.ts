import { Request, Response, NextFunction } from 'express';
import { LiveService } from '../services/live.service.js';

export class LiveController {
  static async createSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId, title, description, scheduledStartTime } = req.body;
      const { userId, role } = req.user!;
      const session = await LiveService.createSession(
        courseId,
        userId,
        role,
        title,
        description,
        new Date(scheduledStartTime)
      );
      res.status(201).json({
        success: true,
        data: { session },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCourseSessions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.params;
      const sessions = await LiveService.getCourseSessions(courseId);
      res.status(200).json({
        success: true,
        data: { sessions },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSessionDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { roomId } = req.params;
      const session = await LiveService.getSessionByRoomId(roomId);
      res.status(200).json({
        success: true,
        data: { session },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { roomId } = req.params;
      const { status } = req.body;
      const { userId, role } = req.user!;
      const session = await LiveService.setSessionStatus(roomId, userId, role, status);
      res.status(200).json({
        success: true,
        data: { session },
      });
    } catch (error) {
      next(error);
    }
  }
}
