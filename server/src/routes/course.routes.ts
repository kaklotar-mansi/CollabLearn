import { Router } from 'express';
import { CourseController } from '../controllers/course.controller.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createCourseSchema,
  updateCourseSchema,
  createSectionSchema,
  createLessonSchema,
  createReviewSchema,
} from '../validators/course.validator.js';

const router = Router();

// Public / Optional Auth Routes
router.get('/', CourseController.listCourses);
router.get('/my-learning', authenticate, CourseController.getMyEnrollments);
router.get('/:idOrSlug', optionalAuthenticate, CourseController.getCourseDetails);

// Course Management (Teacher / Admin)
router.post(
  '/',
  authenticate,
  requireRole('teacher', 'admin'),
  validate(createCourseSchema),
  CourseController.createCourse
);

router.put(
  '/:id',
  authenticate,
  requireRole('teacher', 'admin'),
  validate(updateCourseSchema),
  CourseController.updateCourse
);

router.delete(
  '/:id',
  authenticate,
  requireRole('teacher', 'admin'),
  CourseController.deleteCourse
);

// Sections & Lessons
router.post(
  '/:courseId/sections',
  authenticate,
  requireRole('teacher', 'admin'),
  validate(createSectionSchema),
  CourseController.createSection
);

router.post(
  '/:courseId/lessons',
  authenticate,
  requireRole('teacher', 'admin'),
  validate(createLessonSchema),
  CourseController.createLesson
);

// Enrollment & Reviews
router.post('/:id/enroll', authenticate, CourseController.enroll);
router.post(
  '/:id/reviews',
  authenticate,
  validate(createReviewSchema),
  CourseController.addReview
);

export default router;

