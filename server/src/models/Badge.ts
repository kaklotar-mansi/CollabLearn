import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBadge extends Document {
  _id: mongoose.Types.ObjectId;
  code: string;
  name: string;
  description: string;
  category: 'streak' | 'learning' | 'quiz' | 'community';
  icon: string;
  xpReward: number;
  createdAt: Date;
  updatedAt: Date;
}

const BadgeSchema = new Schema<IBadge>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['streak', 'learning', 'quiz', 'community'],
      default: 'learning',
    },
    icon: {
      type: String,
      required: true,
    },
    xpReward: {
      type: Number,
      default: 50,
    },
  },
  {
    timestamps: true,
  }
);

export const Badge: Model<IBadge> = mongoose.models.Badge || mongoose.model<IBadge>('Badge', BadgeSchema);
