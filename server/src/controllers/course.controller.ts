import { Request, Response, NextFunction } from 'express';
import { CourseService } from '../services/course.service.js';

export class CourseController {
  static async listCourses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await CourseService.getCourses(req.query as any);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCourseDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const currentUserId = req.user?.userId;
      const result = await CourseService.getCourseDetails(req.params.idOrSlug, currentUserId);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const instructorId = req.user!.userId;
      const course = await CourseService.createCourse(instructorId, req.body);
      res.status(201).json({
        success: true,
        data: { course },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { userId, role } = req.user!;
      const course = await CourseService.updateCourse(id, userId, role, req.body);
      res.status(200).json({
        success: true,
        data: { course },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteCourse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { userId, role } = req.user!;
      await CourseService.deleteCourse(id, userId, role);
      res.status(200).json({
        success: true,
        data: { message: 'Course deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  }

  static async createSection(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.params;
      const { userId, role } = req.user!;
      const section = await CourseService.createSection(courseId, userId, role, req.body);
      res.status(201).json({
        success: true,
        data: { section },
      });
    } catch (error) {
      next(error);
    }
  }

  static async createLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.params;
      const { userId, role } = req.user!;
      const lesson = await CourseService.createLesson(courseId, userId, role, req.body);
      res.status(201).json({
        success: true,
        data: { lesson },
      });
    } catch (error) {
      next(error);
    }
  }

  static async enroll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const enrollment = await CourseService.enrollInCourse(id, userId);
      res.status(200).json({
        success: true,
        data: { enrollment },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMyEnrollments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const enrollments = await CourseService.getUserEnrollments(userId);
      res.status(200).json({
        success: true,
        data: { enrollments },
      });
    } catch (error) {
      next(error);
    }
  }

  static async addReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const review = await CourseService.addReview(id, userId, req.body);
      res.status(201).json({
        success: true,
        data: { review },
      });
    } catch (error) {
      next(error);
    }
  }
}

