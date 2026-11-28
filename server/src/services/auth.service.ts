import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User, IUser, UserRole, UserStatus } from '../models/User.js';
import { generateTokens, verifyRefreshToken } from '../utils/jwt.js';
import { sendVerificationEmail, sendPasswordResetEmail } from './email.service.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  RegisterInput,
  LoginInput,
  UpdateProfileInput,
  ChangePasswordInput,
} from '../validators/auth.validator.js';

export class AuthService {
  static async register(input: RegisterInput): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const existing = await User.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(input.password, salt);

    // Teachers start as 'pending' awaiting admin approval; students start as 'active'
    const status: UserStatus = input.role === 'teacher' ? 'pending' : 'active';

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = new User({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role as UserRole,
      status,
      headline: input.headline || '',
      bio: input.bio || '',
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires,
      isEmailVerified: false,
      xp: 10, // Starter welcome XP
      streakCount: 1,
      lastActiveDate: new Date(),
    });

    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshTokens = [refreshToken];
    await user.save();

    // Async trigger verification email
    sendVerificationEmail(user.email, user.name, verificationToken).catch(() => {});

    return { user, accessToken, refreshToken };
  }

  static async login(input: LoginInput): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const user = await User.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.status === 'suspended') {
      throw new AppError('Your account has been suspended. Please contact support.', 403);
    }

    // Daily streak calculation
    const now = new Date();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
    if (lastActive) {
      const diffDays = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        user.streakCount += 1;
      } else if (diffDays > 1) {
        user.streakCount = 1;
      }
    } else {
      user.streakCount = 1;
    }
    user.lastActiveDate = now;

    const { accessToken, refreshToken } = generateTokens(user);

    // Keep up to 5 concurrent sessions
    user.refreshTokens = [refreshToken, ...(user.refreshTokens || []).slice(0, 4)];
    await user.save();

    return { user, accessToken, refreshToken };
  }

  static async refresh(token: string): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    if (!token) {
      throw new AppError('Refresh token required.', 401);
    }

    const payload = verifyRefreshToken(token);
    if (!payload) {
      throw new AppError('Invalid or expired refresh token.', 401);
    }

    const user = await User.findById(payload.userId);
    if (!user || !user.refreshTokens.includes(token)) {
      throw new AppError('Invalid refresh session. Please sign in again.', 401);
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    // Token rotation
    user.refreshTokens = user.refreshTokens.filter((t) => t !== token);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    return { user, accessToken, refreshToken: newRefreshToken };
  }

  static async logout(userId: string, refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: refreshToken },
    });
  }

  static async verifyEmail(token: string): Promise<{ message: string }> {
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new AppError('Invalid or expired email verification token.', 400);
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    user.xp += 25; // Reward XP for verification
    await user.save();

    return { message: 'Email verified successfully! You earned 25 XP.' };
  }

  static async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Return success anyway to prevent user enumeration
      return { message: 'If an account exists, a password reset link has been dispatched.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    sendPasswordResetEmail(user.email, user.name, resetToken).catch(() => {});

    return { message: 'If an account exists, a password reset link has been dispatched.' };
  }

  static async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new AppError('Password reset link is invalid or has expired.', 400);
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = []; // Revoke active sessions for security
    await user.save();

    return { message: 'Password has been reset successfully. You can now sign in.' };
  }

  static async getProfile(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return user;
  }

  static async updateProfile(userId: string, input: UpdateProfileInput): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (input.name) user.name = input.name;
    if (input.headline !== undefined) user.headline = input.headline;
    if (input.bio !== undefined) user.bio = input.bio;
    if (input.avatarUrl !== undefined) user.avatarUrl = input.avatarUrl;

    await user.save();
    return user;
  }

  static async changePassword(userId: string, input: ChangePasswordInput): Promise<{ message: string }> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    const isMatch = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Current password is incorrect.', 400);
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(input.newPassword, salt);
    await user.save();

    return { message: 'Password changed successfully.' };
  }
}

