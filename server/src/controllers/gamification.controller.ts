import { Request, Response, NextFunction } from 'express';
import { GamificationService } from '../services/gamification.service.js';

export class GamificationController {
  static async getLeaderboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await GamificationService.getGlobalLeaderboard();
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCourseLeaderboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.params;
      const result = await GamificationService.getCourseLeaderboard(courseId);
      res.status(200).json({
        success: true,
        data: { leaderboard: result },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBadges(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const badges = await GamificationService.getAllBadges();
      res.status(200).json({
        success: true,
        data: { badges },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMyBadges(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const badges = await GamificationService.getUserBadges(userId);
      res.status(200).json({
        success: true,
        data: { badges },
      });
    } catch (error) {
      next(error);
    }
  }
}
