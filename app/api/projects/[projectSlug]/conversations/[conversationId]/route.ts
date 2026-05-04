import { objectIdSchema, projectSlugSchema } from "@/lib/schemas/common";
import { getConversation } from "@/lib/services/chat-service";
import { jsonError, jsonOk } from "@/lib/services/route-helpers";
import { getCurrentUser } from "@/lib/services/session-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectSlug: string; conversationId: string }> }
) {
  try {
    const { projectSlug, conversationId } = await context.params;
    const slug = projectSlugSchema.parse(projectSlug);
    const id = objectIdSchema.parse(conversationId);
    const user = await getCurrentUser();
    const conversation = await getConversation(user, slug, id);
    return jsonOk({ conversation });
  } catch (error) {
    return jsonError(error);
  }
}
