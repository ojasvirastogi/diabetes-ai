import { NextRequest } from "next/server";
import { projectSlugSchema } from "@/lib/schemas/common";
import { createConversationSchema } from "@/lib/schemas/chat";
import { createConversation, listConversations } from "@/lib/services/chat-service";
import { jsonError, jsonOk } from "@/lib/services/route-helpers";
import { getCurrentUser } from "@/lib/services/session-service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ projectSlug: string }> }
) {
  try {
    const { projectSlug } = await context.params;
    const slug = projectSlugSchema.parse(projectSlug);
    const user = await getCurrentUser();
    const conversations = await listConversations(user, slug);
    return jsonOk({ conversations });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ projectSlug: string }> }
) {
  try {
    const { projectSlug } = await context.params;
    const slug = projectSlugSchema.parse(projectSlug);
    const input = createConversationSchema.parse(await request.json());
    const user = await getCurrentUser();
    const conversation = await createConversation(user, slug, input);
    return jsonOk({ conversation }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
