import { Router } from 'express';
import multer from 'multer';
import { AIController } from '../controllers/ai.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

router.post('/doubt', authenticate, AIController.solveDoubt);
router.post('/image-doubt', authenticate, upload.single('image'), AIController.solveImageDoubt);
router.post('/generate-quiz', authenticate, requireRole('teacher', 'admin'), AIController.generateQuiz);
router.post('/summarize', authenticate, AIController.summarize);
router.get('/recommendations', authenticate, AIController.getRecommendations);
router.get('/history', authenticate, AIController.getHistory);

export default router;
