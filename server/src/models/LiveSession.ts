import mongoose, { Schema, Document, Model } from 'mongoose';

export type LiveSessionStatus = 'scheduled' | 'live' | 'ended';

export interface ILiveSessionAttendee {
  userId: mongoose.Types.ObjectId;
  userName: string;
  joinedAt: Date;
  leftAt?: Date;
}

export interface ILiveSession extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  instructorId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  roomId: string;
  scheduledStartTime: Date;
  actualStartTime?: Date;
  endedAt?: Date;
  status: LiveSessionStatus;
  attendees: ILiveSessionAttendee[];
  createdAt: Date;
  updatedAt: Date;
}

const LiveSessionSchema = new Schema<ILiveSession>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    instructorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    scheduledStartTime: {
      type: Date,
      required: true,
    },
    actualStartTime: {
      type: Date,
    },
    endedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'ended'],
      default: 'scheduled',
      index: true,
    },
    attendees: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        userName: {
          type: String,
          required: true,
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
        leftAt: {
          type: Date,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

LiveSessionSchema.index({ courseId: 1, status: 1 });

export const LiveSession: Model<ILiveSession> = mongoose.models.LiveSession || mongoose.model<ILiveSession>('LiveSession', LiveSessionSchema);
