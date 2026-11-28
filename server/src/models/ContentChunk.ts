import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IContentChunk extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  lessonId: mongoose.Types.ObjectId;
  lessonTitle: string;
  chunkIndex: number;
  content: string;
  embedding: number[];
  keywords: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ContentChunkSchema = new Schema<IContentChunk>(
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
      required: true,
      index: true,
    },
    lessonTitle: {
      type: String,
      required: true,
    },
    chunkIndex: {
      type: Number,
      default: 0,
    },
    content: {
      type: String,
      required: true,
    },
    embedding: {
      type: [Number],
      default: [],
    },
    keywords: {
      type: [String],
      default: [],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ContentChunkSchema.index({ courseId: 1, lessonId: 1 });
ContentChunkSchema.index({ content: 'text', keywords: 'text' });

export const ContentChunk: Model<IContentChunk> = mongoose.models.ContentChunk || mongoose.model<IContentChunk>('ContentChunk', ContentChunkSchema);
