import { NextRequest } from "next/server";
import { setSessionSchema } from "@/lib/schemas/session";
import { getCurrentUser, listDemoUsers, setDemoUser } from "@/lib/services/session-service";
import { jsonError, jsonOk } from "@/lib/services/route-helpers";

export async function GET() {
  try {
    const [currentUser, users] = await Promise.all([getCurrentUser(), listDemoUsers()]);
    return jsonOk({ currentUser, users });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const input = setSessionSchema.parse(await request.json());
    const currentUser = await setDemoUser(input.userId);
    const users = await listDemoUsers();
    return jsonOk({ currentUser, users });
  } catch (error) {
    return jsonError(error);
  }
}
