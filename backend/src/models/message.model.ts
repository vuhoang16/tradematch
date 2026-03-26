import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  matchId: string;
  senderId: string;
  type: 'text' | 'image';
  content: string;
  readBy: string[];
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    matchId: {
      type: String,
      required: true,
      index: true,
    },
    senderId: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['text', 'image'],
      required: true,
      default: 'text',
    },
    content: {
      type: String,
      required: true,
    },
    readBy: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// TTL index: expire image messages after 365 days
// Note: MongoDB TTL indexes only work on Date fields.
// We create a partial TTL index for image-type messages.
// Because partial filter expressions don't directly work with TTL, we use
// a separate expireAt field strategy via a hook for images.
MessageSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 365 * 24 * 60 * 60, // 365 days
    partialFilterExpression: { type: 'image' },
    name: 'image_ttl',
  }
);

// Compound index for cursor-based pagination per match
MessageSchema.index({ matchId: 1, createdAt: -1 });

export const Message = mongoose.model<IMessage>('Message', MessageSchema);
