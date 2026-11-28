import mongoose, { Schema, Document, Model } from 'mongoose';

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced' | 'all';

export interface ICourse extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: CourseLevel;
  language: string;
  thumbnailUrl: string;
  price: number;
  instructorId: mongoose.Types.ObjectId;
  isPublished: boolean;
  ratingAverage: number;
  ratingCount: number;
  totalDurationSeconds: number;
  outcomes: string[];
  prerequisites: string[];
  enrollmentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'all'],
      default: 'all',
      index: true,
    },
    language: {
      type: String,
      default: 'English',
      index: true,
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      default: 0,
      index: true,
    },
    instructorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    totalDurationSeconds: {
      type: Number,
      default: 0,
    },
    outcomes: {
      type: [String],
      default: [],
    },
    prerequisites: {
      type: [String],
      default: [],
    },
    enrollmentCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

CourseSchema.index({ title: 'text', description: 'text', category: 'text' });
CourseSchema.index({ category: 1, isPublished: 1 });
CourseSchema.index({ price: 1, ratingAverage: -1 });

export const Course: Model<ICourse> = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);

