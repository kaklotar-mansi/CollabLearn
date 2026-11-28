import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/student', authenticate, AnalyticsController.getStudent);
router.get(
  '/teacher',
  authenticate,
  requireRole('teacher', 'admin'),
  AnalyticsController.getTeacher
);
router.get('/admin', authenticate, requireRole('admin'), AnalyticsController.getAdmin);
router.get('/export/csv', authenticate, requireRole('teacher', 'admin'), AnalyticsController.exportCSV);

export default router;
