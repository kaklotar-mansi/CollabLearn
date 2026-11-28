import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, NotificationController.getMyNotifications);
router.patch('/:id/read', authenticate, NotificationController.markRead);
router.patch('/read-all', authenticate, NotificationController.markAllRead);

export default router;
