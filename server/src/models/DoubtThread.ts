import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDoubtMessage {
  senderId: mongoose.Types.ObjectId;
  message: string;
  createdAt: Date;
}

export interface IDoubtThread extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  lessonId?: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  teacherId: mongoose.Types.ObjectId;
  title: string;
  status: 'open' | 'resolved';
  messages: IDoubtMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const DoubtThreadSchema = new Schema<IDoubtThread>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson',
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    teacherId: {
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
    status: {
      type: String,
      enum: ['open', 'resolved'],
      default: 'open',
      index: true,
    },
    messages: [
      {
        senderId: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        message: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

DoubtThreadSchema.index({ courseId: 1, studentId: 1, teacherId: 1 });

export const DoubtThread: Model<IDoubtThread> = mongoose.models.DoubtThread || mongoose.model<IDoubtThread>('DoubtThread', DoubtThreadSchema);

