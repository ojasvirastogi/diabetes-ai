import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { UserModel } from "@/lib/models/user";
import { serializeUser } from "@/lib/services/serializers";
import type { AppUser } from "@/types/domain";
import { notFound, unauthorized } from "./errors";

const SESSION_COOKIE = "debales_demo_user";
const DEFAULT_USER_EMAIL = "admin@acme.test";

export async function getCurrentUser(): Promise<AppUser> {
  await connectToDatabase();
  const cookieStore = await cookies();
  const cookieUserId = cookieStore.get(SESSION_COOKIE)?.value;

  const user =
    (cookieUserId ? await UserModel.findById(cookieUserId).exec() : null) ??
    (await UserModel.findOne({ email: DEFAULT_USER_EMAIL }).exec());

  if (!user) {
    throw unauthorized("Run npm run seed, then refresh to load the demo users.");
  }

  return serializeUser(user);
}

export async function listDemoUsers() {
  await connectToDatabase();
  const users = await UserModel.find().sort({ email: 1 }).exec();
  return users.map(serializeUser);
}

export async function setDemoUser(userId: string) {
  await connectToDatabase();
  const user = await UserModel.findById(userId).exec();

  if (!user) {
    throw notFound("User not found");
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, user._id.toString(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });

  return serializeUser(user);
}
