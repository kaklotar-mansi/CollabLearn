import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IQuiz extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  sectionId?: mongoose.Types.ObjectId;
  title: string;
  description: string;
  timeLimitMinutes: number;
  passingScorePercentage: number;
  isFinalExam: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const QuizSchema = new Schema<IQuiz>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    sectionId: {
      type: Schema.Types.ObjectId,
      ref: 'Section',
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
    timeLimitMinutes: {
      type: Number,
      default: 15,
    },
    passingScorePercentage: {
      type: Number,
      default: 70,
    },
    isFinalExam: {
      type: Boolean,
      default: false,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

QuizSchema.index({ courseId: 1, sectionId: 1 });

export const Quiz: Model<IQuiz> = mongoose.models.Quiz || mongoose.model<IQuiz>('Quiz', QuizSchema);

