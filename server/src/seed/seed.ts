import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Section } from '../models/Section.js';
import { Lesson } from '../models/Lesson.js';
import { Quiz } from '../models/Quiz.js';
import { Question } from '../models/Question.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Assignment } from '../models/Assignment.js';
import { Submission } from '../models/Submission.js';
import { Enrollment } from '../models/Enrollment.js';
import { Progress } from '../models/Progress.js';
import { Review } from '../models/Review.js';
import { Badge } from '../models/Badge.js';
import { UserBadge } from '../models/UserBadge.js';
import { SEED_BADGES } from './seedData.js';
import { COURSES_DATA } from './coursesData.js';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function runSeed() {
  const isReset = process.argv.includes('--reset');

  logger.info('🌱 Starting CollabLearn database seeding pipeline...');
  const conn = await connectDB();
  if (!conn) {
    logger.warn('⚠️ Could not connect to MongoDB server. Local MongoDB on 27017 must be running.');
    logger.warn('ℹ️ Command to run MongoDB locally: "D:\\MongoDB\\MongoDB\\Server\\8.3\\bin\\mongod.exe" --dbpath "D:\\MongoDB\\data"');
    process.exit(1);
  }

  if (isReset) {
    logger.info('🧹 --reset flag detected: Clearing existing platform collections...');
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Section.deleteMany({}),
      Lesson.deleteMany({}),
      Quiz.deleteMany({}),
      Question.deleteMany({}),
      QuizAttempt.deleteMany({}),
      Assignment.deleteMany({}),
      Submission.deleteMany({}),
      Enrollment.deleteMany({}),
      Progress.deleteMany({}),
      Review.deleteMany({}),
      Badge.deleteMany({}),
      UserBadge.deleteMany({}),
    ]);
    logger.info('✅ Database wiped successfully.');
  }

  // 1. Seed Core Badges
  logger.info('🏅 Seeding platform achievement badges...');
  const badgeMap = new Map<string, any>();
  for (const b of SEED_BADGES) {
    const badge = await Badge.findOneAndUpdate({ code: b.code }, b, {
      upsert: true,
      new: true,
    });
    badgeMap.set(b.code, badge);
  }

  // 2. Hash Common Password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Password123!', salt);

  // 3. Seed Admin & Teachers
  logger.info('👥 Seeding Admin and Faculty users...');
  const admin = await User.findOneAndUpdate(
    { email: 'admin@collablearn.local' },
    {
      name: 'System Administrator',
      email: 'admin@collablearn.local',
      passwordHash,
      role: 'admin',
      status: 'active',
      isEmailVerified: true,
      headline: 'Platform Operations & Academic Governance',
      bio: 'Oversees curricula quality, instructor accreditation, and system integrity.',
      xp: 1500,
      streakCount: 30,
    },
    { upsert: true, new: true }
  );

  const teacherVikram = await User.findOneAndUpdate(
    { email: 'prof.vikram@collablearn.local' },
    {
      name: 'Prof. Vikram Sharma',
      email: 'prof.vikram@collablearn.local',
      passwordHash,
      role: 'teacher',
      status: 'active',
      isEmailVerified: true,
      headline: 'Professor of Computer Science & Systems Architecture',
      bio: '20+ years researching distributed operating systems, memory hierarchies, and algorithmic complexity.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      xp: 850,
      streakCount: 14,
    },
    { upsert: true, new: true }
  );

  const teacherElena = await User.findOneAndUpdate(
    { email: 'elena.rostova@collablearn.local' },
    {
      name: 'Dr. Elena Rostova',
      email: 'elena.rostova@collablearn.local',
      passwordHash,
      role: 'teacher',
      status: 'active',
      isEmailVerified: true,
      headline: 'Lead Machine Learning Scientist & Python Educator',
      bio: 'Specialist in statistical optimization, applied predictive models, and idiomatic Python frameworks.',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80',
      xp: 720,
      streakCount: 9,
    },
    { upsert: true, new: true }
  );

  const teacherMarcus = await User.findOneAndUpdate(
    { email: 'marcus.chen@collablearn.local' },
    {
      name: 'Marcus Chen',
      email: 'marcus.chen@collablearn.local',
      passwordHash,
      role: 'teacher',
      status: 'active',
      isEmailVerified: true,
      headline: 'Staff Full-Stack Architect & Product Designer',
      bio: 'Passionate about clean TypeScript architecture, accessible design tokens, and scalable reactive UIs.',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
      xp: 940,
      streakCount: 21,
    },
    { upsert: true, new: true }
  );

  // Alias default test teacher
  await User.findOneAndUpdate(
    { email: 'teacher@collablearn.local' },
    {
      name: 'Prof. Vikram Sharma',
      email: 'teacher@collablearn.local',
      passwordHash,
      role: 'teacher',
      status: 'active',
      isEmailVerified: true,
      headline: 'Faculty Instructor in Computer Science',
      xp: 850,
      streakCount: 14,
    },
    { upsert: true, new: true }
  );

  const teacherMap: Record<string, any> = {
    'prof.vikram@collablearn.local': teacherVikram,
    'elena.rostova@collablearn.local': teacherElena,
    'marcus.chen@collablearn.local': teacherMarcus,
  };

  // 4. Seed 12 Students
  logger.info('🎓 Seeding 12 diverse student accounts with gamification stats...');
  const studentData = [
    { name: 'Maya Patel', email: 'student@collablearn.local', xp: 520, streak: 6 },
    { name: 'Arjun Nair', email: 'arjun.nair@collablearn.local', xp: 480, streak: 5 },
    { name: 'Priya Singh', email: 'priya.singh@collablearn.local', xp: 410, streak: 4 },
    { name: 'Rohan Gupta', email: 'rohan.gupta@collablearn.local', xp: 390, streak: 3 },
    { name: 'Ananya Deshmukh', email: 'ananya.deshmukh@collablearn.local', xp: 350, streak: 4 },
    { name: 'Dev Patel', email: 'dev.patel@collablearn.local', xp: 320, streak: 2 },
    { name: 'Sara Khan', email: 'sara.khan@collablearn.local', xp: 290, streak: 1 },
    { name: 'Karthik Rajan', email: 'karthik.rajan@collablearn.local', xp: 260, streak: 3 },
    { name: 'Neha Verma', email: 'neha.verma@collablearn.local', xp: 230, streak: 2 },
    { name: 'Aditya Joshi', email: 'aditya.joshi@collablearn.local', xp: 190, streak: 1 },
    { name: 'Tanvi Sharma', email: 'tanvi.sharma@collablearn.local', xp: 170, streak: 1 },
    { name: 'Varun Kumar', email: 'varun.kumar@collablearn.local', xp: 140, streak: 1 },
  ];

  const students: any[] = [];
  for (const s of studentData) {
    const student = await User.findOneAndUpdate(
      { email: s.email },
      {
        name: s.name,
        email: s.email,
        passwordHash,
        role: 'student',
        status: 'active',
        isEmailVerified: true,
        xp: s.xp,
        streakCount: s.streak,
        lastActiveDate: new Date(),
      },
      { upsert: true, new: true }
    );
    students.push(student);
  }

  // 5. Seed 8 Real Courses with Curricula, Quizzes & Assignments
  logger.info('📚 Seeding 8 comprehensive verified courses and syllabi...');
  const createdCourses: any[] = [];

  for (const c of COURSES_DATA) {
    const instructor = teacherMap[c.instructorEmail] || teacherMarcus;
    const slug = slugify(c.title);

    let totalDurationSeconds = 0;
    c.sections.forEach((sec) => {
      sec.lessons.forEach((l) => {
        totalDurationSeconds += l.durationSeconds || 0;
      });
    });

    const course = await Course.findOneAndUpdate(
      { slug },
      {
        title: c.title,
        slug,
        description: c.description,
        category: c.category,
        level: c.level,
        language: c.language,
        price: c.price,
        thumbnailUrl: c.thumbnailUrl,
        outcomes: c.outcomes,
        prerequisites: c.prerequisites,
        instructorId: instructor._id,
        isPublished: true,
        totalDurationSeconds,
        ratingAverage: 4.8,
        ratingCount: 14,
        enrollmentCount: Math.floor(Math.random() * 20) + 10,
      },
      { upsert: true, new: true }
    );
    createdCourses.push(course);

    // Seed Sections & Lessons
    let secOrder = 1;
    for (const secData of c.sections) {
      const section = await Section.findOneAndUpdate(
        { courseId: course._id, title: secData.title },
        {
          courseId: course._id,
          title: secData.title,
          order: secOrder++,
        },
        { upsert: true, new: true }
      );

      let lessonOrder = 1;
      for (const lData of secData.lessons) {
        await Lesson.findOneAndUpdate(
          { sectionId: section._id, title: lData.title },
          {
            sectionId: section._id,
            courseId: course._id,
            title: lData.title,
            type: lData.type,
            youtubeVideoId: lData.youtubeVideoId,
            durationSeconds: lData.durationSeconds,
            textContent: lData.textContent,
            order: lessonOrder++,
            isFreePreview: lData.isFreePreview || false,
          },
          { upsert: true, new: true }
        );
      }

      // Seed Section Quiz & Questions
      if (secData.quiz) {
        const quiz = await Quiz.findOneAndUpdate(
          { courseId: course._id, sectionId: section._id, title: secData.quiz.title },
          {
            courseId: course._id,
            sectionId: section._id,
            title: secData.quiz.title,
            description: secData.quiz.description,
            timeLimitMinutes: secData.quiz.timeLimitMinutes,
            passingScorePercentage: secData.quiz.passingScorePercentage,
            isFinalExam: false,
          },
          { upsert: true, new: true }
        );

        let qOrder = 1;
        for (const q of secData.quiz.questions) {
          await Question.findOneAndUpdate(
            { quizId: quiz._id, questionText: q.questionText },
            {
              quizId: quiz._id,
              questionText: q.questionText,
              type: q.type,
              options: q.options,
              correctOptionIndices: q.correctOptionIndices,
              explanation: q.explanation,
              points: q.points,
              order: qOrder++,
            },
            { upsert: true, new: true }
          );
        }
      }
    }

    // Seed Final Exam
    if (c.finalQuiz) {
      const finalQuiz = await Quiz.findOneAndUpdate(
        { courseId: course._id, isFinalExam: true },
        {
          courseId: course._id,
          title: c.finalQuiz.title,
          description: c.finalQuiz.description,
          timeLimitMinutes: c.finalQuiz.timeLimitMinutes,
          passingScorePercentage: c.finalQuiz.passingScorePercentage,
          isFinalExam: true,
        },
        { upsert: true, new: true }
      );

      let qOrder = 1;
      for (const q of c.finalQuiz.questions) {
        await Question.findOneAndUpdate(
          { quizId: finalQuiz._id, questionText: q.questionText },
          {
            quizId: finalQuiz._id,
            questionText: q.questionText,
            type: q.type,
            options: q.options,
            correctOptionIndices: q.correctOptionIndices,
            explanation: q.explanation,
            points: q.points,
            order: qOrder++,
          },
          { upsert: true, new: true }
        );
      }
    }

    // Seed Practical Assignment
    if (c.assignment) {
      await Assignment.findOneAndUpdate(
        { courseId: course._id, title: c.assignment.title },
        {
          courseId: course._id,
          title: c.assignment.title,
          description: c.assignment.description,
          maxPoints: c.assignment.maxPoints,
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days out
          order: 1,
        },
        { upsert: true, new: true }
      );
    }
  }

  // 6. Seed Historical Student Progress, Enrollments & Reviews
  logger.info('📊 Seeding student enrollments, progress, and reviews...');
  const sampleCourse = createdCourses[0];
  const primaryStudent = students[0]; // Maya Patel

  if (sampleCourse && primaryStudent) {
    // Enroll Maya in first 3 courses
    for (let i = 0; i < Math.min(3, createdCourses.length); i++) {
      const curCourse = createdCourses[i];
      const completion = i === 0 ? 100 : i === 1 ? 65 : 25;

      await Enrollment.findOneAndUpdate(
        { userId: primaryStudent._id, courseId: curCourse._id },
        {
          userId: primaryStudent._id,
          courseId: curCourse._id,
          completionPercentage: completion,
          isCompleted: completion === 100,
          completedAt: completion === 100 ? new Date() : undefined,
        },
        { upsert: true, new: true }
      );

      // Create Review
      await Review.findOneAndUpdate(
        { userId: primaryStudent._id, courseId: curCourse._id },
        {
          userId: primaryStudent._id,
          courseId: curCourse._id,
          rating: 5,
          comment:
            'Exceptionally thorough curriculum structure. The timestamped video integration and rigorous quiz explanations made mastering these concepts effortless.',
        },
        { upsert: true }
      );
    }

    // Award Maya the First Step & Streak badges
    const b1 = badgeMap.get('FIRST_LESSON');
    const b2 = badgeMap.get('STREAK_7');
    if (b1) {
      await UserBadge.findOneAndUpdate(
        { userId: primaryStudent._id, badgeId: b1._id },
        { userId: primaryStudent._id, badgeId: b1._id },
        { upsert: true }
      );
    }
    if (b2) {
      await UserBadge.findOneAndUpdate(
        { userId: primaryStudent._id, badgeId: b2._id },
        { userId: primaryStudent._id, badgeId: b2._id },
        { upsert: true }
      );
    }
  }

  // Also distribute some student reviews across all courses
  for (let cIdx = 0; cIdx < createdCourses.length; cIdx++) {
    const curCourse = createdCourses[cIdx];
    const reviewingStudent = students[(cIdx + 1) % students.length];

    await Enrollment.findOneAndUpdate(
      { userId: reviewingStudent._id, courseId: curCourse._id },
      {
        userId: reviewingStudent._id,
        courseId: curCourse._id,
        completionPercentage: 80,
        isCompleted: false,
      },
      { upsert: true }
    );

    await Review.findOneAndUpdate(
      { userId: reviewingStudent._id, courseId: curCourse._id },
      {
        userId: reviewingStudent._id,
        courseId: curCourse._id,
        rating: 5,
        comment:
          'High quality instructional content with zero fluff. Every lesson connects directly to real architectural patterns.',
      },
      { upsert: true }
    );
  }

  logger.info('🎉 Database seeding complete!');
  logger.info(`✅ 1 Admin, 3 Faculty Instructors, 12 Active Students`);
  logger.info(`✅ ${createdCourses.length} Real Curricula with Quizzes, Lessons, & Assignments`);
  logger.info(`✅ Badges, Enrollments, Progress, and Reviews Initialized`);

  await disconnectDB();
  process.exit(0);
}

runSeed().catch((err) => {
  logger.error(`Fatal seed failure: ${err.message}`);
  process.exit(1);
});
