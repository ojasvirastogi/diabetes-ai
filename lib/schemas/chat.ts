import { z } from "zod";
import { objectIdSchema } from "./common";

export const createConversationSchema = z.object({
  productInstanceId: objectIdSchema,
  title: z.string().min(1).max(80).optional()
});

export const sendMessageSchema = z.object({
  productInstanceId: objectIdSchema,
  conversationId: objectIdSchema.optional(),
  message: z.string().min(1).max(2000)
});

export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
