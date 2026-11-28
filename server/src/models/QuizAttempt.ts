import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IQuizAttemptAnswer {
  questionId: mongoose.Types.ObjectId;
  selectedOptionIndices: number[];
  isCorrect: boolean;
  pointsEarned: number;
}

export interface IQuizAttempt extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  quizId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  answers: IQuizAttemptAnswer[];
  scorePercentage: number;
  totalPoints: number;
  maxPoints: number;
  passed: boolean;
  timeSpentSeconds: number;
  attemptNumber: number;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    quizId: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    answers: [
      {
        questionId: {
          type: Schema.Types.ObjectId,
          ref: 'Question',
          required: true,
        },
        selectedOptionIndices: {
          type: [Number],
          required: true,
        },
        isCorrect: {
          type: Boolean,
          required: true,
        },
        pointsEarned: {
          type: Number,
          required: true,
        },
      },
    ],
    scorePercentage: {
      type: Number,
      required: true,
    },
    totalPoints: {
      type: Number,
      default: 0,
    },
    maxPoints: {
      type: Number,
      default: 0,
    },
    passed: {
      type: Boolean,
      required: true,
      index: true,
    },
    timeSpentSeconds: {
      type: Number,
      default: 0,
    },
    attemptNumber: {
      type: Number,
      default: 1,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

QuizAttemptSchema.index({ userId: 1, quizId: 1 });
QuizAttemptSchema.index({ courseId: 1, userId: 1 });

export const QuizAttempt: Model<IQuizAttempt> = mongoose.models.QuizAttempt || mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);

