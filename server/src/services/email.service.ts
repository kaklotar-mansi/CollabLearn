import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let transporter: nodemailer.Transporter | null = null;

async function getTransporter(): Promise<nodemailer.Transporter> {
  if (transporter) return transporter;

  if (env.EMAIL_PROVIDER === 'smtp' && env.SMTP_USER && env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  } else {
    // Development / Ethereal fallback
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      logger.info(`✉️ Initialized Ethereal test mailer (${testAccount.user})`);
    } catch (err: any) {
      logger.warn(`Could not create Ethereal account, using mock mailer: ${err.message}`);
      transporter = nodemailer.createTransport({
        jsonTransport: true,
      });
    }
  }

  return transporter;
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  try {
    const mailer = await getTransporter();
    const info = await mailer.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      logger.info(`📧 Email sent to ${to}. Preview URL: ${previewUrl}`);
    } else {
      logger.info(`📧 Email sent to ${to} (MessageId: ${info.messageId})`);
    }
  } catch (err: any) {
    logger.error(`Failed to send email to ${to}: ${err.message}`);
  }
}

export async function sendVerificationEmail(to: string, name: string, token: string): Promise<void> {
  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${token}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #FAF8F4; border: 1px solid #E6E2DA; border-radius: 8px;">
      <h2 style="font-family: 'Fraunces', serif; color: #1F4D3A; margin-bottom: 16px;">Welcome to CollabLearn, ${name}!</h2>
      <p style="color: #1B1B1F; font-size: 16px; line-height: 1.5;">Please verify your email address to unlock all learning and community features.</p>
      <div style="margin: 24px 0;">
        <a href="${verifyUrl}" style="background-color: #1F4D3A; color: #FFFFFF; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block;">Verify Email Address</a>
      </div>
      <p style="color: #6B6B73; font-size: 13px;">Or copy and paste this link: <br/><a href="${verifyUrl}" style="color: #1F4D3A;">${verifyUrl}</a></p>
      <hr style="border: none; border-top: 1px solid #E6E2DA; margin: 24px 0;" />
      <p style="color: #6B6B73; font-size: 12px;">CollabLearn Platform — Cultivating rigorous, collaborative learning.</p>
    </div>
  `;

  await sendEmail({ to, subject: 'Verify your CollabLearn account', html });
}

export async function sendPasswordResetEmail(to: string, name: string, token: string): Promise<void> {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${token}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #FAF8F4; border: 1px solid #E6E2DA; border-radius: 8px;">
      <h2 style="font-family: 'Fraunces', serif; color: #1F4D3A; margin-bottom: 16px;">Password Reset Request</h2>
      <p style="color: #1B1B1F; font-size: 16px; line-height: 1.5;">Hello ${name}, we received a request to reset your CollabLearn password.</p>
      <div style="margin: 24px 0;">
        <a href="${resetUrl}" style="background-color: #1F4D3A; color: #FFFFFF; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block;">Reset Password</a>
      </div>
      <p style="color: #6B6B73; font-size: 13px;">This link will expire in 1 hour. If you did not request this, please ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #E6E2DA; margin: 24px 0;" />
      <p style="color: #6B6B73; font-size: 12px;">CollabLearn Security</p>
    </div>
  `;

  await sendEmail({ to, subject: 'Reset your CollabLearn password', html });
}
