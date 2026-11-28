import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// All payment routes require authentication
router.use(authenticate);

router.post('/order', PaymentController.createOrder);
router.post('/verify', PaymentController.verifyPayment);
router.get('/history', PaymentController.getHistory);

export default router;
