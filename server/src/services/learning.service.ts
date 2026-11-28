import { Progress, IProgress } from '../models/Progress.js';
import { Enrollment } from '../models/Enrollment.js';
import { Course } from '../models/Course.js';
import { Section } from '../models/Section.js';
import { Lesson } from '../models/Lesson.js';
import { Note, INote } from '../models/Note.js';
import { Bookmark, IBookmark } from '../models/Bookmark.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  UpdateProgressInput,
  CreateNoteInput,
  CreateBookmarkInput,
} from '../validators/learning.validator.js';

export class LearningService {
  static async getCoursePlayerState(courseId: string, userId: string) {
    const enrollment = await Enrollment.findOne({ courseId, userId });
    if (!enrollment) {
      throw new AppError('You must be enrolled in this course to access the classroom.', 403);
    }

    const course = await Course.findById(courseId).select('title slug category').lean();
    if (!course) throw new AppError('Course not found', 404);

    const sections = await Section.find({ courseId }).sort({ order: 1 }).lean();
    const sectionIds = sections.map((s) => s._id);

    const lessons = await Lesson.find({ sectionId: { $in: sectionIds } })
      .sort({ order: 1 })
      .lean();

    const progressRecords = await Progress.find({ courseId, userId }).lean();

    // Map progress to each lesson
    const progressMap = new Map<string, { isCompleted: boolean; lastPositionSeconds: number }>();
    progressRecords.forEach((p) => {
      progressMap.set(p.lessonId.toString(), {
        isCompleted: p.isCompleted,
        lastPositionSeconds: p.lastPositionSeconds || 0,
      });
    });

    const enrichedSections = sections.map((sec) => ({
      ...sec,
      lessons: lessons
        .filter((l) => l.sectionId.toString() === sec._id.toString())
        .map((l) => ({
          ...l,
          progress: progressMap.get(l._id.toString()) || {
            isCompleted: false,
            lastPositionSeconds: 0,
          },
        })),
    }));

    return {
      course,
      sections: enrichedSections,
      enrollment: {
        completionPercentage: enrollment.completionPercentage,
        isCompleted: enrollment.isCompleted,
        lastAccessedLessonId: enrollment.lastAccessedLessonId || lessons[0]?._id,
      },
    };
  }

  static async updateLessonProgress(
    courseId: string,
    lessonId: string,
    userId: string,
    input: UpdateProgressInput
  ): Promise<{ progress: IProgress; completionPercentage: number; isCourseCompleted: boolean }> {
    let progress = await Progress.findOne({ courseId, lessonId, userId });
    const wasAlreadyCompleted = progress?.isCompleted || false;

    if (!progress) {
      progress = new Progress({
        courseId,
        lessonId,
        userId,
        lastPositionSeconds: input.lastPositionSeconds || 0,
        isCompleted: input.isCompleted || false,
        completedAt: input.isCompleted ? new Date() : undefined,
      });
    } else {
      if (input.lastPositionSeconds !== undefined) {
        progress.lastPositionSeconds = input.lastPositionSeconds;
      }
      if (input.isCompleted !== undefined && !progress.isCompleted) {
        progress.isCompleted = input.isCompleted;
        if (input.isCompleted) {
          progress.completedAt = new Date();
        }
      }
    }
    await progress.save();

    // If newly completed, award lesson XP (+10 XP)
    if (progress.isCompleted && !wasAlreadyCompleted) {
      await User.findByIdAndUpdate(userId, { $inc: { xp: 10 } });
    }

    // Recalculate total course progress
    const allCourseLessons = await Lesson.find({ courseId }).select('_id');
    const totalLessons = allCourseLessons.length;

    const completedCount = await Progress.countDocuments({
      courseId,
      userId,
      isCompleted: true,
    });

    const completionPercentage =
      totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

    const isCourseCompleted = completionPercentage >= 100;

    await Enrollment.findOneAndUpdate(
      { courseId, userId },
      {
        completionPercentage,
        isCompleted: isCourseCompleted,
        completedAt: isCourseCompleted ? new Date() : undefined,
        lastAccessedLessonId: lessonId,
      }
    );

    // If newly completed entire course, reward milestone XP (+100 XP)
    if (isCourseCompleted) {
      await User.findByIdAndUpdate(userId, { $inc: { xp: 100 } });
    }

    return {
      progress,
      completionPercentage,
      isCourseCompleted,
    };
  }

  static async getLessonNotes(lessonId: string, userId: string): Promise<INote[]> {
    return Note.find({ lessonId, userId }).sort({ timestampSeconds: 1 }).lean() as any;
  }

  static async createNote(
    courseId: string,
    lessonId: string,
    userId: string,
    input: CreateNoteInput
  ): Promise<INote> {
    const note = new Note({
      courseId,
      lessonId,
      userId,
      content: input.content,
      timestampSeconds: input.timestampSeconds,
    });
    await note.save();
    return note;
  }

  static async deleteNote(noteId: string, userId: string): Promise<void> {
    const note = await Note.findOneAndDelete({ _id: noteId, userId });
    if (!note) throw new AppError('Note not found', 404);
  }

  static async getLessonBookmarks(lessonId: string, userId: string): Promise<IBookmark[]> {
    return Bookmark.find({ lessonId, userId }).sort({ timestampSeconds: 1 }).lean() as any;
  }

  static async createBookmark(
    courseId: string,
    lessonId: string,
    userId: string,
    input: CreateBookmarkInput
  ): Promise<IBookmark> {
    const bookmark = new Bookmark({
      courseId,
      lessonId,
      userId,
      title: input.title,
      timestampSeconds: input.timestampSeconds,
    });
    await bookmark.save();
    return bookmark;
  }

  static async deleteBookmark(bookmarkId: string, userId: string): Promise<void> {
    const bookmark = await Bookmark.findOneAndDelete({ _id: bookmarkId, userId });
    if (!bookmark) throw new AppError('Bookmark not found', 404);
  }
}

