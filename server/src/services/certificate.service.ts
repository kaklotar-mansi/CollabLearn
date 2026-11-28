import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import PDFDocument from 'pdfkit';
import { Certificate, ICertificate } from '../models/Certificate.js';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';
import { Enrollment } from '../models/Enrollment.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

export class CertificateService {
  /**
   * Generates or fetches an existing certificate for a student who completed 100% of a course
   */
  static async claimCertificate(userId: string, courseId: string): Promise<ICertificate> {
    // 1. Verify 100% enrollment progress
    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment || enrollment.completionPercentage < 100) {
      throw new Error('Course curriculum must be 100% completed to generate a verifiable certificate.');
    }

    // 2. Check if certificate already exists
    const existing = await Certificate.findOne({ userId, courseId });
    if (existing) {
      return existing;
    }

    // 3. Fetch user and course details
    const [user, course] = await Promise.all([
      User.findById(userId),
      Course.findById(courseId).populate('instructorId', 'name'),
    ]);

    if (!user || !course) {
      throw new Error('User or course not found for certificate generation.');
    }

    const instructorName = (course.instructorId as any)?.name || 'CollabLearn Faculty';
    const certificateCode = `CL-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    // Ensure storage directory exists
    const certDir = path.resolve(process.cwd(), 'uploads', 'certificates');
    if (!fs.existsSync(certDir)) {
      fs.mkdirSync(certDir, { recursive: true });
    }

    const fileName = `${certificateCode}.pdf`;
    const filePath = path.join(certDir, fileName);
    const pdfUrl = `/uploads/certificates/${fileName}`;

    // 4. Generate PDF document using PDFKit
    await CertificateService.renderCertificatePDF({
      filePath,
      certificateCode,
      studentName: user.name,
      courseTitle: course.title,
      instructorName,
      issuedDate: new Date(),
    });

    // 5. Store certificate record in database
    const certificate = new Certificate({
      userId,
      courseId,
      certificateCode,
      studentName: user.name,
      courseTitle: course.title,
      instructorName,
      pdfUrl,
      issuedAt: new Date(),
      completionPercentage: 100,
    });

    await certificate.save();
    logger.info(`Generated certificate ${certificateCode} for student ${user.email} in course ${course.title}`);

    return certificate;
  }

  /**
   * Public verification lookup
   */
  static async verifyCertificate(certificateCode: string) {
    const cert = await Certificate.findOne({ certificateCode: certificateCode.toUpperCase() })
      .populate('userId', 'name avatarUrl')
      .populate('courseId', 'title category level thumbnail')
      .lean();

    if (!cert) {
      return null;
    }

    return {
      certificateCode: cert.certificateCode,
      studentName: cert.studentName,
      courseTitle: cert.courseTitle,
      instructorName: cert.instructorName,
      issuedAt: cert.issuedAt,
      pdfUrl: cert.pdfUrl,
      completionPercentage: cert.completionPercentage,
      isValid: true,
    };
  }

  /**
   * Render vector landscape certificate to disk
   */
  private static renderCertificatePDF(params: {
    filePath: string;
    certificateCode: string;
    studentName: string;
    courseTitle: string;
    instructorName: string;
    issuedDate: Date;
  }): Promise<void> {
    return new Promise((resolve, reject) => {
      // Landscape A4: 841.89 x 595.28 points
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 40, bottom: 40, left: 40, right: 40 },
      });

      const writeStream = fs.createWriteStream(params.filePath);
      doc.pipe(writeStream);

      const width = 841.89;
      const height = 595.28;

      // Outer Decorative Border (Deep Green #1F4D3A)
      doc.rect(20, 20, width - 40, height - 40)
        .lineWidth(4)
        .strokeColor('#1F4D3A')
        .stroke();

      // Inner Accent Border (Amber #E8A33D)
      doc.rect(26, 26, width - 52, height - 52)
        .lineWidth(1.5)
        .strokeColor('#E8A33D')
        .stroke();

      // Header Brand
      doc.fontSize(14)
        .font('Helvetica-Bold')
        .fillColor('#1F4D3A')
        .text('COLLABLEARN ACADEMIC PLATFORM', 0, 55, { align: 'center', characterSpacing: 2 });

      doc.fontSize(9)
        .font('Helvetica')
        .fillColor('#6B6B73')
        .text('VERIFIABLE CREDENTIAL OF PROFESSIONAL PROFICIENCY', 0, 75, { align: 'center', characterSpacing: 1.5 });

      // Title
      doc.fontSize(28)
        .font('Helvetica-Bold')
        .fillColor('#1B1B1F')
        .text('CERTIFICATE OF ACHIEVEMENT', 0, 115, { align: 'center' });

      // Certificate Body Text
      doc.fontSize(11)
        .font('Helvetica')
        .fillColor('#6B6B73')
        .text('THIS IS PROUDLY PRESENTED TO', 0, 160, { align: 'center', characterSpacing: 1 });

      // Student Name
      doc.fontSize(26)
        .font('Helvetica-Bold')
        .fillColor('#1F4D3A')
        .text(params.studentName, 0, 185, { align: 'center' });

      // Line under name
      doc.moveTo(width / 2 - 180, 220)
        .lineTo(width / 2 + 180, 220)
        .lineWidth(0.75)
        .strokeColor('#E6E2DA')
        .stroke();

      // Completion prose
      doc.fontSize(12)
        .font('Helvetica')
        .fillColor('#1B1B1F')
        .text('for successfully completing all modular units, practical projects, and academic assessments in', 0, 235, {
          align: 'center',
        });

      // Course Title
      doc.fontSize(18)
        .font('Helvetica-Bold')
        .fillColor('#1F4D3A')
        .text(`"${params.courseTitle}"`, 0, 260, { align: 'center' });

      // Signatures & Metadata Block
      const bottomY = 380;

      // Instructor Column
      doc.fontSize(12)
        .font('Helvetica-Bold')
        .fillColor('#1B1B1F')
        .text(params.instructorName, 80, bottomY, { width: 220, align: 'center' });
      doc.moveTo(80, bottomY + 20)
        .lineTo(300, bottomY + 20)
        .lineWidth(1)
        .strokeColor('#1F4D3A')
        .stroke();
      doc.fontSize(9)
        .font('Helvetica')
        .fillColor('#6B6B73')
        .text('COURSE INSTRUCTOR', 80, bottomY + 26, { width: 220, align: 'center' });

      // Academic Seal Emblem (Center)
      doc.circle(width / 2, bottomY + 15, 38)
        .lineWidth(2)
        .strokeColor('#E8A33D')
        .fillColor('#FAF8F4')
        .fillAndStroke();

      doc.fontSize(8)
        .font('Helvetica-Bold')
        .fillColor('#1F4D3A')
        .text('OFFICIAL', width / 2 - 30, bottomY + 5, { width: 60, align: 'center' });
      doc.fontSize(7)
        .font('Helvetica')
        .fillColor('#E8A33D')
        .text('VERIFIED', width / 2 - 30, bottomY + 16, { width: 60, align: 'center' });

      // Platform Registrar Column
      doc.fontSize(12)
        .font('Helvetica-Bold')
        .fillColor('#1B1B1F')
        .text('CollabLearn Board of Regents', width - 300, bottomY, { width: 220, align: 'center' });
      doc.moveTo(width - 300, bottomY + 20)
        .lineTo(width - 80, bottomY + 20)
        .lineWidth(1)
        .strokeColor('#1F4D3A')
        .stroke();
      doc.fontSize(9)
        .font('Helvetica')
        .fillColor('#6B6B73')
        .text('ACADEMIC REGISTRAR', width - 300, bottomY + 26, { width: 220, align: 'center' });

      // Footer Verification Information
      const footerY = height - 70;
      doc.fontSize(8)
        .font('Helvetica-Bold')
        .fillColor('#1B1B1F')
        .text(`Certificate Identifier: ${params.certificateCode}`, 50, footerY);

      doc.fontSize(8)
        .font('Helvetica')
        .fillColor('#6B6B73')
        .text(`Date of Conferment: ${params.issuedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 50, footerY + 12);

      const verificationUrl = `${env.CLIENT_URL}/verify/${params.certificateCode}`;
      doc.fontSize(8)
        .font('Helvetica')
        .fillColor('#1F4D3A')
        .text(`Verify authenticity: ${verificationUrl}`, width - 350, footerY, { width: 300, align: 'right' });

      doc.end();

      writeStream.on('finish', () => resolve());
      writeStream.on('error', (err) => reject(err));
    });
  }
}
