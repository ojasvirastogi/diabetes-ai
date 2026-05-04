import { NextRequest } from "next/server";
import { projectSlugSchema } from "@/lib/schemas/common";
import { sendMessageSchema } from "@/lib/schemas/chat";
import { sendMessage } from "@/lib/services/chat-service";
import { jsonError, jsonOk } from "@/lib/services/route-helpers";
import { getCurrentUser } from "@/lib/services/session-service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ projectSlug: string }> }
) {
  try {
    const { projectSlug } = await context.params;
    const slug = projectSlugSchema.parse(projectSlug);
    const input = sendMessageSchema.parse(await request.json());
    const user = await getCurrentUser();
    const conversation = await sendMessage(user, slug, input);
    return jsonOk({ conversation });
  } catch (error) {
    return jsonError(error);
  }
}
