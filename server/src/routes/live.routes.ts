import { Router } from 'express';
import { LiveController } from '../controllers/live.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.post(
  '/',
  authenticate,
  requireRole('teacher', 'admin'),
  LiveController.createSession
);
router.get('/course/:courseId', authenticate, LiveController.getCourseSessions);
router.get('/:roomId', authenticate, LiveController.getSessionDetails);
router.patch(
  '/:roomId/status',
  authenticate,
  requireRole('teacher', 'admin'),
  LiveController.updateStatus
);

export default router;
