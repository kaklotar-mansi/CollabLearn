import { Router } from 'express';
import { CertificateController } from '../controllers/certificate.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/verify/:code', CertificateController.verify);
router.get('/download/:code', CertificateController.download);

// Authenticated student routes
router.post('/claim/:courseId', authenticate, CertificateController.claim);
router.get('/course/:courseId', authenticate, CertificateController.getMyCertificate);

export default router;
