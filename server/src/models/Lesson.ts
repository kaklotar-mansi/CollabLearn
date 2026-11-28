import mongoose, { Schema, Document, Model } from 'mongoose';

export type LessonType = 'youtube' | 'video' | 'pdf' | 'text';

export interface ILesson extends Document {
  _id: mongoose.Types.ObjectId;
  sectionId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  title: string;
  type: LessonType;
  youtubeVideoId?: string;
  contentUrl?: string;
  textContent?: string;
  durationSeconds: number;
  order: number;
  isFreePreview: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LessonSchema = new Schema<ILesson>(
  {
    sectionId: {
      type: Schema.Types.ObjectId,
      ref: 'Section',
      required: true,
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['youtube', 'video', 'pdf', 'text'],
      default: 'youtube',
      required: true,
    },
    youtubeVideoId: {
      type: String,
      trim: true,
    },
    contentUrl: {
      type: String,
      trim: true,
    },
    textContent: {
      type: String,
      default: '',
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
    isFreePreview: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

LessonSchema.index({ sectionId: 1, order: 1 });
LessonSchema.index({ courseId: 1 });

export const Lesson: Model<ILesson> = mongoose.models.Lesson || mongoose.model<ILesson>('Lesson', LessonSchema);

