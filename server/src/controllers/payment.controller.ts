import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../services/payment.service.js';

export class PaymentController {
  // Create Razorpay order
  static async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user._id;
      const { courseId } = req.body;

      if (!courseId) {
        return res.status(400).json({
          success: false,
          error: 'courseId is required to initiate checkout',
        });
      }

      const orderData = await PaymentService.createOrder(userId.toString(), courseId);

      res.status(201).json({
        success: true,
        data: orderData,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to initialize payment order',
      });
    }
  }

  // Verify payment signature
  static async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user._id;
      const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({
          success: false,
          error: 'Missing required payment verification parameters',
        });
      }

      const result = await PaymentService.verifyPayment(userId.toString(), {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message || 'Payment signature verification failed',
      });
    }
  }

  // Get user payments
  static async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user._id;
      const history = await PaymentService.getUserPayments(userId.toString());

      res.status(200).json({
        success: true,
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }
}
