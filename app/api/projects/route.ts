import { getCurrentUser } from "@/lib/services/session-service";
import { listProjectsForUser } from "@/lib/services/project-service";
import { jsonError, jsonOk } from "@/lib/services/route-helpers";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const projects = await listProjectsForUser(user);
    return jsonOk({ projects });
  } catch (error) {
    return jsonError(error);
  }
}
