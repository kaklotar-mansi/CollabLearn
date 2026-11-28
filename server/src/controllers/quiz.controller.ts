import { Request, Response, NextFunction } from 'express';
import { QuizService } from '../services/quiz.service.js';

export class QuizController {
  static async createQuiz(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, role } = req.user!;
      const result = await QuizService.createQuiz(userId, role, req.body);
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getQuiz(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { quizId } = req.params;
      const userId = req.user!.userId;
      const result = await QuizService.getQuizForStudent(quizId, userId);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async submitAttempt(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { quizId } = req.params;
      const userId = req.user!.userId;
      const result = await QuizService.submitQuizAttempt(quizId, userId, req.body);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCourseQuizzes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.params;
      const quizzes = await QuizService.getCourseQuizzes(courseId);
      res.status(200).json({
        success: true,
        data: { quizzes },
      });
    } catch (error) {
      next(error);
    }
  }

  static async createAssignment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, role } = req.user!;
      const assignment = await QuizService.createAssignment(userId, role, req.body);
      res.status(201).json({
        success: true,
        data: { assignment },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCourseAssignments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.params;
      const userId = req.user!.userId;
      const assignments = await QuizService.getCourseAssignments(courseId, userId);
      res.status(200).json({
        success: true,
        data: { assignments },
      });
    } catch (error) {
      next(error);
    }
  }

  static async submitAssignment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { assignmentId } = req.params;
      const userId = req.user!.userId;
      const { fileUrl, fileName, comment } = req.body;
      const submission = await QuizService.submitAssignment(
        assignmentId,
        userId,
        fileUrl,
        fileName,
        comment
      );
      res.status(201).json({
        success: true,
        data: { submission },
      });
    } catch (error) {
      next(error);
    }
  }

  static async gradeSubmission(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { submissionId } = req.params;
      const { userId, role } = req.user!;
      const submission = await QuizService.gradeSubmission(submissionId, userId, role, req.body);
      res.status(200).json({
        success: true,
        data: { submission },
      });
    } catch (error) {
      next(error);
    }
  }
}

