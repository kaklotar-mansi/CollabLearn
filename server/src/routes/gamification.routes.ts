import { Router } from 'express';
import { GamificationController } from '../controllers/gamification.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/leaderboard', GamificationController.getLeaderboard);
router.get('/leaderboard/course/:courseId', GamificationController.getCourseLeaderboard);
router.get('/badges', GamificationController.getBadges);
router.get('/my-badges', authenticate, GamificationController.getMyBadges);

export default router;
