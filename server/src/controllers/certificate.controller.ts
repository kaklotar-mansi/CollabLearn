import { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { CertificateService } from '../services/certificate.service.js';
import { Certificate } from '../models/Certificate.js';

export class CertificateController {
  // Claim certificate upon 100% completion
  static async claim(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user._id;
      const { courseId } = req.params;

      const certificate = await CertificateService.claimCertificate(userId.toString(), courseId);

      res.status(201).json({
        success: true,
        message: 'Certificate successfully generated and verified.',
        data: certificate,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message || 'Unable to generate certificate.',
      });
    }
  }

  // Get user's certificate for a specific course
  static async getMyCertificate(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user._id;
      const { courseId } = req.params;

      const certificate = await Certificate.findOne({ userId, courseId });

      if (!certificate) {
        return res.status(404).json({
          success: false,
          error: 'Certificate has not been generated for this course.',
        });
      }

      res.status(200).json({
        success: true,
        data: certificate,
      });
    } catch (error) {
      next(error);
    }
  }

  // Public verification lookup
  static async verify(req: Request, res: Response, next: NextFunction) {
    try {
      const { code } = req.params;
      const record = await CertificateService.verifyCertificate(code);

      if (!record) {
        return res.status(404).json({
          success: false,
          error: 'Certificate record not found or code is invalid.',
        });
      }

      res.status(200).json({
        success: true,
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }

  // Download PDF file
  static async download(req: Request, res: Response, next: NextFunction) {
    try {
      const { code } = req.params;
      const certificate = await Certificate.findOne({ certificateCode: code.toUpperCase() });

      if (!certificate) {
        return res.status(404).json({
          success: false,
          error: 'Certificate not found.',
        });
      }

      const filePath = path.resolve(process.cwd(), 'uploads', 'certificates', `${certificate.certificateCode}.pdf`);

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: 'Certificate PDF file is missing on server.',
        });
      }

      res.download(filePath, `CollabLearn-Certificate-${certificate.certificateCode}.pdf`);
    } catch (error) {
      next(error);
    }
  }
}
