import { Request, Response, NextFunction } from 'express';
import { AIService } from '../services/ai.service.js';
import { AIChat } from '../models/AIChat.js';

export class AIController {
  static async solveDoubt(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId, lessonId, question, language } = req.body;
      const userId = req.user!.userId;
      const result = await AIService.solveDoubtRAG({
        courseId,
        lessonId,
        question,
        language,
        userId,
      });
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async solveImageDoubt(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const language = req.body.language || 'en';
      const file = req.file;

      if (!file) {
        res.status(400).json({ success: false, error: 'Please upload an image file.' });
        return;
      }

      const result = await AIService.solveImageDoubt({
        imageBuffer: file.buffer,
        language,
        userId,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateQuiz(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { content, numQuestions } = req.body;
      const questions = await AIService.generateQuizFromContent({
        content,
        numQuestions: Number(numQuestions) || 5,
      });
      res.status(200).json({
        success: true,
        data: { questions },
      });
    } catch (error) {
      next(error);
    }
  }

  static async summarize(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { textContent, language } = req.body;
      const result = await AIService.summarizeLesson({
        textContent,
        language,
      });
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const recommendations = await AIService.getStudentRecommendations(userId);
      res.status(200).json({
        success: true,
        data: recommendations,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const history = await AIChat.find({ userId }).sort({ createdAt: -1 }).limit(25).lean();
      res.status(200).json({
        success: true,
        data: { history },
      });
    } catch (error) {
      next(error);
    }
  }
}
