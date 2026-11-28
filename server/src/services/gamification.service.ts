import { User, IUser } from '../models/User.js';
import { Badge, IBadge } from '../models/Badge.js';
import { UserBadge } from '../models/UserBadge.js';
import { Enrollment } from '../models/Enrollment.js';

export class GamificationService {
  static async getGlobalLeaderboard(limit = 25): Promise<{
    topUsers: Array<{
      _id: string;
      name: string;
      avatarUrl?: string;
      xp: number;
      streakCount: number;
      role: string;
      badgesCount: number;
    }>;
  }> {
    const users = await User.find({ status: 'active' })
      .select('name avatarUrl xp streakCount role')
      .sort({ xp: -1 })
      .limit(limit)
      .lean();

    const userIds = users.map((u) => u._id);
    const badges = await UserBadge.find({ userId: { $in: userIds } }).lean();

    const badgeCountMap = new Map<string, number>();
    badges.forEach((b) => {
      const uId = b.userId.toString();
      badgeCountMap.set(uId, (badgeCountMap.get(uId) || 0) + 1);
    });

    return {
      topUsers: users.map((u) => ({
        _id: u._id.toString(),
        name: u.name,
        avatarUrl: u.avatarUrl,
        xp: u.xp || 0,
        streakCount: u.streakCount || 0,
        role: u.role,
        badgesCount: badgeCountMap.get(u._id.toString()) || 0,
      })),
    };
  }

  static async getCourseLeaderboard(courseId: string, limit = 20) {
    const enrollments = await Enrollment.find({ courseId })
      .populate('userId', 'name avatarUrl xp streakCount')
      .sort({ completionPercentage: -1, updatedAt: -1 })
      .limit(limit)
      .lean();

    return enrollments.map((e: any) => ({
      userId: e.userId?._id,
      name: e.userId?.name || 'Student',
      avatarUrl: e.userId?.avatarUrl,
      completionPercentage: e.completionPercentage,
      isCompleted: e.isCompleted,
      xp: e.userId?.xp || 0,
    }));
  }

  static async getAllBadges(): Promise<IBadge[]> {
    return Badge.find().sort({ xpReward: 1 }).lean() as any;
  }

  static async getUserBadges(userId: string) {
    const userBadges = await UserBadge.find({ userId }).populate('badgeId').lean();
    return userBadges.map((ub: any) => ({
      ...ub.badgeId,
      awardedAt: ub.awardedAt,
    }));
  }
}
