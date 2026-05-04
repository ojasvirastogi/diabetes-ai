import { projectSlugSchema } from "@/lib/schemas/common";
import { getProjectContext } from "@/lib/services/project-service";
import { jsonError, jsonOk } from "@/lib/services/route-helpers";
import { getCurrentUser } from "@/lib/services/session-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectSlug: string }> }
) {
  try {
    const { projectSlug } = await context.params;
    const slug = projectSlugSchema.parse(projectSlug);
    const user = await getCurrentUser();
    const project = await getProjectContext(user, slug);
    return jsonOk(project);
  } catch (error) {
    return jsonError(error);
  }
}
