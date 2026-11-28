import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Payment } from '../models/Payment.js';
import { Progress } from '../models/Progress.js';

export class AnalyticsService {
  static async getStudentAnalytics(userId: string) {
    const [enrollments, attempts, progressRecords] = await Promise.all([
      Enrollment.find({ userId }).populate('courseId', 'title category').lean(),
      QuizAttempt.find({ userId }).sort({ createdAt: 1 }).limit(20).lean(),
      Progress.find({ userId }).lean(),
    ]);

    const totalTimeSpentSeconds = progressRecords.reduce(
      (acc, p) => acc + (p.lastPositionSeconds || 0),
      0
    );

    const quizTrend = attempts.map((a, idx) => ({
      attempt: idx + 1,
      score: a.scorePercentage,
      passed: a.passed,
    }));

    const completionRate =
      enrollments.length > 0
        ? Math.round(
            enrollments.reduce((acc, e) => acc + e.completionPercentage, 0) / enrollments.length
          )
        : 0;

    return {
      enrolledCount: enrollments.length,
      completedCoursesCount: enrollments.filter((e) => e.isCompleted).length,
      averageCompletionRate: completionRate,
      totalHoursLearned: (totalTimeSpentSeconds / 3600).toFixed(1),
      quizTrend,
    };
  }

  static async getTeacherAnalytics(instructorId: string) {
    const courses = await Course.find({ instructorId }).lean();
    const courseIds = courses.map((c) => c._id);

    const enrollments = await Enrollment.find({ courseId: { $in: courseIds } }).lean();

    const totalStudents = enrollments.length;
    const completedStudents = enrollments.filter((e) => e.isCompleted).length;
    const avgCompletion =
      totalStudents > 0
        ? Math.round(
            enrollments.reduce((acc, e) => acc + e.completionPercentage, 0) / totalStudents
          )
        : 0;

    // Course performance breakdown
    const courseStats = courses.map((c) => {
      const cEnrolls = enrollments.filter((e) => e.courseId.toString() === c._id.toString());
      return {
        _id: c._id,
        title: c.title,
        students: cEnrolls.length,
        completionRate:
          cEnrolls.length > 0
            ? Math.round(
                cEnrolls.reduce((sum, e) => sum + e.completionPercentage, 0) / cEnrolls.length
              )
            : 0,
        rating: c.ratingAverage,
      };
    });

    return {
      totalCourses: courses.length,
      totalStudents,
      completedStudents,
      averageCompletionRate: avgCompletion,
      courseStats,
    };
  }

  static async getAdminAnalytics() {
    const [totalUsers, totalCourses, totalEnrollments, pendingTeachers, payments] =
      await Promise.all([
        User.countDocuments(),
        Course.countDocuments(),
        Enrollment.countDocuments(),
        User.countDocuments({ role: 'teacher', status: 'pending' }),
        Payment.find({ status: 'captured' }).lean(),
      ]);

    const totalRevenue = payments.reduce((acc, p) => acc + (p.amount || 0), 0);

    const userRoleCounts = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    return {
      totalUsers,
      totalCourses,
      totalEnrollments,
      pendingTeachers,
      totalTestRevenueINR: totalRevenue,
      userRoleCounts,
    };
  }

  static async exportToCSV(type: 'users' | 'courses' | 'enrollments'): Promise<string> {
    if (type === 'users') {
      const users = await User.find().select('name email role status xp streakCount createdAt').lean();
      const headers = 'ID,Name,Email,Role,Status,XP,Streak,CreatedAt\n';
      const rows = users
        .map(
          (u) =>
            `"${u._id}","${u.name}","${u.email}","${u.role}","${u.status}",${u.xp || 0},${
              u.streakCount || 0
            },"${u.createdAt}"`
        )
        .join('\n');
      return headers + rows;
    }

    if (type === 'courses') {
      const courses = await Course.find().populate('instructorId', 'name').lean();
      const headers = 'ID,Title,Category,Level,Price,Students,Rating,Published,Instructor\n';
      const rows = courses
        .map(
          (c: any) =>
            `"${c._id}","${c.title}","${c.category}","${c.level}",${c.price},${
              c.enrollmentCount || 0
            },${c.ratingAverage || 0},${c.isPublished},"${c.instructorId?.name || 'Faculty'}"`
        )
        .join('\n');
      return headers + rows;
    }

    const enrollments = await Enrollment.find()
      .populate('userId', 'name email')
      .populate('courseId', 'title')
      .lean();
    const headers = 'ID,StudentName,StudentEmail,CourseTitle,CompletionPercentage,IsCompleted,EnrolledAt\n';
    const rows = enrollments
      .map(
        (e: any) =>
          `"${e._id}","${e.userId?.name || ''}","${e.userId?.email || ''}","${
            e.courseId?.title || ''
          }",${e.completionPercentage},${e.isCompleted},"${e.enrolledAt}"`
      )
      .join('\n');
    return headers + rows;
  }
}
