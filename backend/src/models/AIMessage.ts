
import mongoose, { Schema, Document } from "mongoose";

export type AIMessageRole = "user" | "assistant";

export interface IAIMessage extends Document {
  conversation: mongoose.Types.ObjectId;
  role: AIMessageRole;
  content: string;
  modelName?: string;
}

const aiMessageSchema = new Schema<IAIMessage>(
  {
    conversation: {
      type: Schema.Types.ObjectId,
      ref: "AIConversation",
      required: true,
      index: true,
    },

    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20000,
    },

    modelName: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

aiMessageSchema.index({
  conversation: 1,
  createdAt: 1,
});

const AIMessage =
  mongoose.models.AIMessage ||
  mongoose.model<IAIMessage>("AIMessage", aiMessageSchema);

export default AIMessage;
