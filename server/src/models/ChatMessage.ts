import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IChatMessage extends Document {
  _id: mongoose.Types.ObjectId;
  roomId: string;
  senderId: mongoose.Types.ObjectId;
  senderName: string;
  senderAvatar?: string;
  senderRole: string;
  message: string;
  replyToId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    roomId: {
      type: String,
      required: true,
      index: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderName: {
      type: String,
      required: true,
    },
    senderAvatar: {
      type: String,
      default: '',
    },
    senderRole: {
      type: String,
      default: 'student',
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    replyToId: {
      type: Schema.Types.ObjectId,
      ref: 'ChatMessage',
    },
  },
  {
    timestamps: true,
  }
);

ChatMessageSchema.index({ roomId: 1, createdAt: 1 });

export const ChatMessage: Model<IChatMessage> = mongoose.models.ChatMessage || mongoose.model<IChatMessage>('ChatMessage', ChatMessageSchema);

