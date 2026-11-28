import { Notification, INotification, NotificationType } from '../models/Notification.js';
import { sendEmail } from './email.service.js';
import { User } from '../models/User.js';

export class NotificationService {
  static async notify({
    userId,
    type,
    title,
    message,
    link,
    metadata,
    sendEmailAlert = false,
  }: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    link?: string;
    metadata?: Record<string, any>;
    sendEmailAlert?: boolean;
  }): Promise<INotification> {
    const notification = new Notification({
      userId,
      type,
      title,
      message,
      link: link || '',
      metadata,
      isRead: false,
    });
    await notification.save();

    if (sendEmailAlert) {
      User.findById(userId).then((u) => {
        if (u && u.email) {
          sendEmail({
            to: u.email,
            subject: `[CollabLearn] ${title}`,
            html: `<p>Hello ${u.name},</p><p>${message}</p>${
              link ? `<p><a href="${link}">View on CollabLearn</a></p>` : ''
            }`,
          }).catch(() => {});
        }
      });
    }

    return notification;
  }

  static async getUserNotifications(userId: string): Promise<INotification[]> {
    return Notification.find({ userId }).sort({ createdAt: -1 }).limit(30).lean() as any;
  }

  static async markAsRead(notificationId: string, userId: string): Promise<void> {
    await Notification.findOneAndUpdate({ _id: notificationId, userId }, { isRead: true });
  }

  static async markAllAsRead(userId: string): Promise<void> {
    await Notification.updateMany({ userId, isRead: false }, { isRead: true });
  }
}
