import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAIChatSource {
  lessonId: mongoose.Types.ObjectId;
  lessonTitle: string;
  snippet: string;
}

export interface IAIChat extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  courseId?: mongoose.Types.ObjectId;
  lessonId?: mongoose.Types.ObjectId;
  prompt: string;
  response: string;
  language: 'en' | 'hi' | 'gu';
  sources: IAIChatSource[];
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AIChatSchema = new Schema<IAIChat>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      index: true,
    },
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson',
    },
    prompt: {
      type: String,
      required: true,
    },
    response: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      enum: ['en', 'hi', 'gu'],
      default: 'en',
    },
    sources: [
      {
        lessonId: {
          type: Schema.Types.ObjectId,
          ref: 'Lesson',
        },
        lessonTitle: {
          type: String,
        },
        snippet: {
          type: String,
        },
      },
    ],
    imageUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

AIChatSchema.index({ userId: 1, createdAt: -1 });

export const AIChat: Model<IAIChat> = mongoose.models.AIChat || mongoose.model<IAIChat>('AIChat', AIChatSchema);
