import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { UserRole } from "@/db/schemas";
import { sessionOptions } from "./session-options";

export interface SessionData {
  user?: {
    id: string;
    name: string;
    email: string;
    roles: UserRole[];
  };
}

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function requireAuth(session: IronSession<SessionData>) {
  if (!session.user) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export function requireRole(session: IronSession<SessionData>, roles: string[]) {
  const user = requireAuth(session);
  if (!user.roles.some((r) => roles.includes(r))) {
    throw new Error("Forbidden");
  }
  return user;
}
