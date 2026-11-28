import mongoose from 'express';
import { Course, ICourse } from '../models/Course.js';
import { Section, ISection } from '../models/Section.js';
import { Lesson, ILesson } from '../models/Lesson.js';
import { Enrollment, IEnrollment } from '../models/Enrollment.js';
import { Review, IReview } from '../models/Review.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  CreateCourseInput,
  UpdateCourseInput,
  CreateSectionInput,
  CreateLessonInput,
  CreateReviewInput,
  CourseQueryInput,
} from '../validators/course.validator.js';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export class CourseService {
  static async getCourses(query: CourseQueryInput): Promise<{
    courses: ICourse[];
    totalCourses: number;
    totalPages: number;
    currentPage: number;
  }> {
    const filter: any = { isPublished: true };

    if (query.category) {
      filter.category = query.category;
    }

    if (query.level && query.level !== 'all') {
      filter.level = query.level;
    }

    if (query.price === 'free') {
      filter.price = 0;
    } else if (query.price === 'paid') {
      filter.price = { $gt: 0 };
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search, 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ];
    }

    let sortOption: any = { createdAt: -1 };
    switch (query.sort) {
      case 'popular':
        sortOption = { enrollmentCount: -1 };
        break;
      case 'highest-rated':
        sortOption = { ratingAverage: -1 };
        break;
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'newest':
      default:
        sortOption = { createdAt: -1 };
    }

    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(50, query.limit || 12));
    const skip = (page - 1) * limit;

    const [courses, totalCourses] = await Promise.all([
      Course.find(filter)
        .populate('instructorId', 'name avatarUrl headline')
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Course.countDocuments(filter),
    ]);

    return {
      courses: courses as any,
      totalCourses,
      totalPages: Math.ceil(totalCourses / limit) || 1,
      currentPage: page,
    };
  }

  static async getCourseDetails(
    idOrSlug: string,
    currentUserId?: string
  ): Promise<{
    course: any;
    sections: any[];
    isEnrolled: boolean;
    enrollment?: any | null;
    reviews: any[];
  }> {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
    const course = isObjectId
      ? await Course.findById(idOrSlug).populate('instructorId', 'name avatarUrl headline bio').lean()
      : await Course.findOne({ slug: idOrSlug }).populate('instructorId', 'name avatarUrl headline bio').lean();

    if (!course) {
      throw new AppError('Course not found', 404);
    }

    // Fetch Sections and Lessons
    const sections = await Section.find({ courseId: course._id }).sort({ order: 1 }).lean();
    const sectionIds = sections.map((s) => s._id);

    const lessons = await Lesson.find({ sectionId: { $in: sectionIds } })
      .sort({ order: 1 })
      .lean();

    // Group lessons inside their sections
    const enrichedSections = sections.map((section) => ({
      ...section,
      lessons: lessons.filter((l) => l.sectionId.toString() === section._id.toString()),
    }));

    // Check enrollment for current user
    let isEnrolled = false;
    let enrollment: any = null;

    if (currentUserId) {
      enrollment = await Enrollment.findOne({
        courseId: course._id,
        userId: currentUserId,
      }).lean();
      isEnrolled = !!enrollment;
    }

    // Fetch reviews
    const reviews = await Review.find({ courseId: course._id })
      .populate('userId', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return {
      course,
      sections: enrichedSections,
      isEnrolled,
      enrollment,
      reviews: reviews as any,
    };
  }

  static async createCourse(instructorId: string, input: CreateCourseInput): Promise<ICourse> {
    let slug = slugify(input.title);
    let count = 0;
    while (await Course.findOne({ slug })) {
      count++;
      slug = `${slugify(input.title)}-${count}`;
    }

    const course = new Course({
      ...input,
      slug,
      instructorId,
    });

    await course.save();
    return course;
  }

  static async updateCourse(
    courseId: string,
    userId: string,
    userRole: string,
    input: UpdateCourseInput
  ): Promise<ICourse> {
    const course = await Course.findById(courseId);
    if (!course) {
      throw new AppError('Course not found', 404);
    }

    if (course.instructorId.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Not authorized to modify this course', 403);
    }

    Object.assign(course, input);
    await course.save();
    return course;
  }

  static async deleteCourse(courseId: string, userId: string, userRole: string): Promise<void> {
    const course = await Course.findById(courseId);
    if (!course) {
      throw new AppError('Course not found', 404);
    }

    if (course.instructorId.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Not authorized to delete this course', 403);
    }

    await Promise.all([
      Course.findByIdAndDelete(courseId),
      Section.deleteMany({ courseId }),
      Lesson.deleteMany({ courseId }),
      Enrollment.deleteMany({ courseId }),
    ]);
  }

  static async createSection(
    courseId: string,
    userId: string,
    userRole: string,
    input: CreateSectionInput
  ): Promise<ISection> {
    const course = await Course.findById(courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Unauthorized', 403);
    }

    const section = new Section({
      courseId,
      title: input.title,
      order: input.order,
    });
    await section.save();
    return section;
  }

  static async createLesson(
    courseId: string,
    userId: string,
    userRole: string,
    input: CreateLessonInput
  ): Promise<ILesson> {
    const course = await Course.findById(courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Unauthorized', 403);
    }

    const lesson = new Lesson({
      courseId,
      sectionId: input.sectionId,
      title: input.title,
      type: input.type,
      youtubeVideoId: input.youtubeVideoId,
      contentUrl: input.contentUrl,
      textContent: input.textContent,
      durationSeconds: input.durationSeconds,
      order: input.order,
      isFreePreview: input.isFreePreview,
    });

    await lesson.save();

    // Recalculate total duration
    const allLessons = await Lesson.find({ courseId });
    const totalDurationSeconds = allLessons.reduce((acc, l) => acc + (l.durationSeconds || 0), 0);
    course.totalDurationSeconds = totalDurationSeconds;
    await course.save();

    return lesson;
  }

  static async enrollInCourse(courseId: string, userId: string): Promise<IEnrollment> {
    const course = await Course.findById(courseId);
    if (!course) {
      throw new AppError('Course not found', 404);
    }

    if (!course.isPublished) {
      throw new AppError('Cannot enroll in an unpublished course', 400);
    }

    // Check existing
    const existing = await Enrollment.findOne({ courseId, userId });
    if (existing) {
      return existing;
    }

    if (course.price > 0) {
      throw new AppError('This is a paid course. Complete payment checkout to enroll.', 402);
    }

    // Find first lesson for initial lastAccessedLessonId
    const firstSection = await Section.findOne({ courseId }).sort({ order: 1 });
    let firstLessonId = undefined;
    if (firstSection) {
      const firstLesson = await Lesson.findOne({ sectionId: firstSection._id }).sort({ order: 1 });
      if (firstLesson) firstLessonId = firstLesson._id;
    }

    const enrollment = new Enrollment({
      userId,
      courseId,
      completionPercentage: 0,
      isCompleted: false,
      lastAccessedLessonId: firstLessonId,
    });
    await enrollment.save();

    // Increment enrollment count & reward student XP
    await Promise.all([
      Course.findByIdAndUpdate(courseId, { $inc: { enrollmentCount: 1 } }),
      User.findByIdAndUpdate(userId, { $inc: { xp: 15 } }),
    ]);

    return enrollment;
  }

  static async getUserEnrollments(userId: string): Promise<any[]> {
    const enrollments = await Enrollment.find({ userId })
      .populate({
        path: 'courseId',
        populate: { path: 'instructorId', select: 'name avatarUrl' },
      })
      .sort({ updatedAt: -1 })
      .lean();

    return enrollments;
  }

  static async addReview(
    courseId: string,
    userId: string,
    input: CreateReviewInput
  ): Promise<IReview> {
    const isEnrolled = await Enrollment.findOne({ courseId, userId });
    if (!isEnrolled) {
      throw new AppError('You must be enrolled in this course to leave a review.', 403);
    }

    let review = await Review.findOne({ courseId, userId });
    if (review) {
      review.rating = input.rating;
      review.comment = input.comment;
      await review.save();
    } else {
      review = new Review({
        courseId,
        userId,
        rating: input.rating,
        comment: input.comment,
      });
      await review.save();
      // Reward user with 20 XP for review
      await User.findByIdAndUpdate(userId, { $inc: { xp: 20 } });
    }

    // Recalculate average rating
    const allReviews = await Review.find({ courseId });
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Course.findByIdAndUpdate(courseId, {
      ratingAverage: Number(avg.toFixed(1)),
      ratingCount: allReviews.length,
    });

    return review;
  }
}

