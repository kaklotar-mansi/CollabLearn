import mongoose, { Schema, Document, Model } from 'mongoose';

export type QuestionType = 'single' | 'multi' | 'true_false';

export interface IQuestion extends Document {
  _id: mongoose.Types.ObjectId;
  quizId: mongoose.Types.ObjectId;
  questionText: string;
  type: QuestionType;
  options: string[];
  correctOptionIndices: number[];
  explanation: string;
  points: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    quizId: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
      index: true,
    },
    questionText: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['single', 'multi', 'true_false'],
      default: 'single',
    },
    options: {
      type: [String],
      required: true,
    },
    correctOptionIndices: {
      type: [Number],
      required: true,
    },
    explanation: {
      type: String,
      default: '',
    },
    points: {
      type: Number,
      default: 10,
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

QuestionSchema.index({ quizId: 1, order: 1 });

export const Question: Model<IQuestion> = mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);

