import { projectSlugSchema } from "@/lib/schemas/common";
import { getAdminDashboard } from "@/lib/services/dashboard-service";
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
    const dashboard = await getAdminDashboard(user, slug);
    return jsonOk(dashboard);
  } catch (error) {
    return jsonError(error);
  }
}
