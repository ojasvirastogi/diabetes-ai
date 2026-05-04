import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { ConversationModel } from "@/lib/models/conversation";
import { ProductInstanceModel } from "@/lib/models/product-instance";
import { badRequest, forbidden, notFound } from "@/lib/services/errors";
import { generateAssistantReply } from "@/lib/services/ai-service";
import { getEnabledIntegrations, simulateIntegrations } from "@/lib/services/integration-service";
import { getProjectBySlugForUser } from "@/lib/services/project-service";
import {
  serializeConversation,
  serializeConversationSummary,
  serializeProductInstance
} from "@/lib/services/serializers";
import type { AppUser } from "@/types/domain";
import type { CreateConversationInput, SendMessageInput } from "@/lib/schemas/chat";

export async function listConversations(user: AppUser, projectSlug: string) {
  await connectToDatabase();
  const project = await getProjectBySlugForUser(user, projectSlug);
  const conversations = await ConversationModel.find({ projectId: project._id })
    .sort({ updatedAt: -1 })
    .limit(30)
    .exec();

  return conversations.map(serializeConversationSummary);
}

export async function createConversation(
  user: AppUser,
  projectSlug: string,
  input: CreateConversationInput
) {
  await connectToDatabase();
  const project = await getProjectBySlugForUser(user, projectSlug);
  const product = await ProductInstanceModel.findById(input.productInstanceId).exec();

  if (!product) {
    throw notFound("Product instance not found");
  }

  if (product.projectId.toString() !== project._id.toString()) {
    throw forbidden("Product instance is outside this project");
  }

  const conversation = await ConversationModel.create({
    projectId: project._id,
    productInstanceId: product._id,
    title: input.title ?? "New conversation",
    messages: []
  });

  return serializeConversation(conversation);
}

export async function getConversation(user: AppUser, projectSlug: string, conversationId: string) {
  await connectToDatabase();
  const project = await getProjectBySlugForUser(user, projectSlug);
  const conversation = await ConversationModel.findOne({
    _id: conversationId,
    projectId: project._id
  }).exec();

  if (!conversation) {
    throw notFound("Conversation not found");
  }

  return serializeConversation(conversation);
}

export async function sendMessage(user: AppUser, projectSlug: string, input: SendMessageInput) {
  await connectToDatabase();
  const project = await getProjectBySlugForUser(user, projectSlug);
  const product = await ProductInstanceModel.findById(input.productInstanceId).exec();

  if (!product) {
    throw notFound("Product instance not found");
  }

  if (product.projectId.toString() !== project._id.toString()) {
    throw forbidden("Product instance is outside this project");
  }

  let conversation = input.conversationId
    ? await ConversationModel.findOne({ _id: input.conversationId, projectId: project._id }).exec()
    : null;

  if (input.conversationId && !conversation) {
    throw notFound("Conversation not found");
  }

  conversation ??= await ConversationModel.create({
    projectId: project._id,
    productInstanceId: product._id,
    title: titleFromMessage(input.message),
    messages: []
  });

  if (conversation.productInstanceId.toString() !== product._id.toString()) {
    throw badRequest("Conversation belongs to a different product instance");
  }

  const serializedProduct = serializeProductInstance(product);
  const { steps, facts } = simulateIntegrations(serializedProduct);
  const enabledIntegrations = getEnabledIntegrations(serializedProduct);
  const reply = await generateAssistantReply({
    message: input.message,
    projectName: project.name,
    enabledIntegrations,
    integrationFacts: facts
  });

  conversation.messages.push({
    _id: new Types.ObjectId(),
    role: "user",
    content: input.message,
    createdAt: new Date()
  });
  conversation.messages.push({
    _id: new Types.ObjectId(),
    role: "assistant",
    content: reply,
    steps,
    createdAt: new Date()
  });

  if (conversation.messages.length <= 2) {
    conversation.title = titleFromMessage(input.message);
  }

  await conversation.save();
  return serializeConversation(conversation);
}

function titleFromMessage(message: string) {
  return message.trim().replace(/\s+/g, " ").slice(0, 58) || "New conversation";
}
