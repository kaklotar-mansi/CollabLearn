import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate, requireRole('admin'));

router.get('/teachers/pending', AdminController.getPendingTeachers);
router.patch('/teachers/:id/status', AdminController.updateTeacherStatus);
router.get('/users', AdminController.getUsers);
router.get('/courses', AdminController.getCourses);
router.patch('/courses/:id/publish', AdminController.toggleCoursePublish);

export default router;
