
import mongoose, { Schema, Document } from "mongoose";

export interface IAIConversation extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  lastMessage: string;
  lastMessageAt?: Date;
}

const aiConversationSchema = new Schema<IAIConversation>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "New AI Chat",
    },

    lastMessage: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    lastMessageAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

aiConversationSchema.index({
  user: 1,
  updatedAt: -1,
});

const AIConversation =
  mongoose.models.AIConversation ||
  mongoose.model<IAIConversation>(
    "AIConversation",
    aiConversationSchema
  );

export default AIConversation;
