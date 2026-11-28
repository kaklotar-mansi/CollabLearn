import { Request, Response, NextFunction } from 'express';
import { LearningService } from '../services/learning.service.js';

export class LearningController {
  static async getPlayerState(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId } = req.params;
      const userId = req.user!.userId;
      const state = await LearningService.getCoursePlayerState(courseId, userId);
      res.status(200).json({
        success: true,
        data: state,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId, lessonId } = req.params;
      const userId = req.user!.userId;
      const result = await LearningService.updateLessonProgress(courseId, lessonId, userId, req.body);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getNotes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { lessonId } = req.params;
      const userId = req.user!.userId;
      const notes = await LearningService.getLessonNotes(lessonId, userId);
      res.status(200).json({
        success: true,
        data: { notes },
      });
    } catch (error) {
      next(error);
    }
  }

  static async createNote(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId, lessonId } = req.params;
      const userId = req.user!.userId;
      const note = await LearningService.createNote(courseId, lessonId, userId, req.body);
      res.status(201).json({
        success: true,
        data: { note },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteNote(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { noteId } = req.params;
      const userId = req.user!.userId;
      await LearningService.deleteNote(noteId, userId);
      res.status(200).json({
        success: true,
        data: { message: 'Note deleted' },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBookmarks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { lessonId } = req.params;
      const userId = req.user!.userId;
      const bookmarks = await LearningService.getLessonBookmarks(lessonId, userId);
      res.status(200).json({
        success: true,
        data: { bookmarks },
      });
    } catch (error) {
      next(error);
    }
  }

  static async createBookmark(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { courseId, lessonId } = req.params;
      const userId = req.user!.userId;
      const bookmark = await LearningService.createBookmark(courseId, lessonId, userId, req.body);
      res.status(201).json({
        success: true,
        data: { bookmark },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteBookmark(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { bookmarkId } = req.params;
      const userId = req.user!.userId;
      await LearningService.deleteBookmark(bookmarkId, userId);
      res.status(200).json({
        success: true,
        data: { message: 'Bookmark deleted' },
      });
    } catch (error) {
      next(error);
    }
  }
}

