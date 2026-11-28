import { Router } from 'express';
import { QuizController } from '../controllers/quiz.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createQuizSchema,
  submitQuizAttemptSchema,
  createAssignmentSchema,
  gradeSubmissionSchema,
} from '../validators/quiz.validator.js';

const router = Router();

// Quizzes
router.post(
  '/',
  authenticate,
  requireRole('teacher', 'admin'),
  validate(createQuizSchema),
  QuizController.createQuiz
);
router.get('/course/:courseId', authenticate, QuizController.getCourseQuizzes);
router.get('/:quizId', authenticate, QuizController.getQuiz);
router.post(
  '/:quizId/submit',
  authenticate,
  validate(submitQuizAttemptSchema),
  QuizController.submitAttempt
);

// Assignments
router.post(
  '/assignments',
  authenticate,
  requireRole('teacher', 'admin'),
  validate(createAssignmentSchema),
  QuizController.createAssignment
);
router.get('/assignments/course/:courseId', authenticate, QuizController.getCourseAssignments);
router.post('/assignments/:assignmentId/submit', authenticate, QuizController.submitAssignment);
router.put(
  '/assignments/submissions/:submissionId/grade',
  authenticate,
  requireRole('teacher', 'admin'),
  validate(gradeSubmissionSchema),
  QuizController.gradeSubmission
);

export default router;

