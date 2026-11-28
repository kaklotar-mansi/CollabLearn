import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { logger } from '../utils/logger.js';

export class AdminController {
  // Get pending teacher applications
  static async getPendingTeachers(_req: Request, res: Response, next: NextFunction) {
    try {
      const pendingTeachers = await User.find({ role: 'teacher', status: 'pending' })
        .select('name email headline bio createdAt')
        .sort({ createdAt: -1 })
        .lean();

      res.status(200).json({
        success: true,
        data: pendingTeachers,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update teacher status (approve = 'active', reject = 'suspended')
  static async updateTeacherStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['active', 'suspended', 'pending'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid status. Must be active, suspended, or pending',
        });
      }

      const user = await User.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      ).select('name email role status headline');

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'Teacher account not found',
        });
      }

      logger.info(`Admin updated teacher status for ${user.email} to ${status}`);

      res.status(200).json({
        success: true,
        message: `Teacher status updated to ${status}`,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  // List all users with filtering
  static async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, status, search, page = '1', limit = '20' } = req.query;
      const filter: any = {};

      if (role && role !== 'all') {
        filter.role = role;
      }
      if (status && status !== 'all') {
        filter.status = status;
      }
      if (search) {
        filter.$or = [
          { name: { $regex: String(search), $options: 'i' } },
          { email: { $regex: String(search), $options: 'i' } },
        ];
      }

      const skip = (Number(page) - 1) * Number(limit);
      const [users, total] = await Promise.all([
        User.find(filter)
          .select('name email role status xp streakCount createdAt')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(Number(limit))
          .lean(),
        User.countDocuments(filter),
      ]);

      res.status(200).json({
        success: true,
        data: {
          users,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // List all courses (including unpublished drafts for moderation)
  static async getCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const courses = await Course.find()
        .populate('instructorId', 'name email')
        .sort({ createdAt: -1 })
        .lean();

      res.status(200).json({
        success: true,
        data: courses,
      });
    } catch (error) {
      next(error);
    }
  }

  // Toggle publish or moderation status on course
  static async toggleCoursePublish(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const course = await Course.findById(id);

      if (!course) {
        return res.status(404).json({
          success: false,
          error: 'Course not found',
        });
      }

      course.isPublished = !course.isPublished;
      await course.save();

      res.status(200).json({
        success: true,
        message: `Course ${course.isPublished ? 'published' : 'unpublished'} successfully`,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }
}
