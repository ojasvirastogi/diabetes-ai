import { model, models, Schema, Types } from "mongoose";
import type { MessageRole } from "@/types/domain";

export type MessageSubdocument = {
  _id: Types.ObjectId;
  role: MessageRole;
  content: string;
  steps?: string[];
  createdAt: Date;
};

export type ConversationDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  productInstanceId: Types.ObjectId;
  title: string;
  messages: MessageSubdocument[];
  createdAt: Date;
  updatedAt: Date;
};

const messageSchema = new Schema<MessageSubdocument>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    steps: { type: [String], default: undefined }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const conversationSchema = new Schema<ConversationDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    productInstanceId: {
      type: Schema.Types.ObjectId,
      ref: "ProductInstance",
      required: true,
      index: true
    },
    title: { type: String, required: true },
    messages: { type: [messageSchema], default: [] }
  },
  { timestamps: true }
);

conversationSchema.index({ projectId: 1, productInstanceId: 1, updatedAt: -1 });

export const ConversationModel =
  models.Conversation ||
  model<ConversationDocument>("Conversation", conversationSchema);
