import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, invites, enrollments } from "@/db/schemas";
import { hashPassword } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      code?: string;
      name?: string;
      email?: string;
      password?: string;
    };
    const { code, name, email, password } = body;

    if (!code || !name || !email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const [invite] = await db.select().from(invites).where(eq(invites.code, code)).limit(1);
    if (!invite || invite.status !== "pending") {
      return NextResponse.json({ error: "Invalid or expired invite code" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [existing] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const userId = generateId("u");
    const passwordHash = await hashPassword(password);

    await db.insert(users).values({
      id: userId,
      name: name.trim(),
      email: normalizedEmail,
      roles: [invite.role],
      passwordHash,
    });

    for (const classId of invite.classIds) {
      await db.insert(enrollments).values({
        id: generateId("e"),
        studentId: userId,
        classId,
        status: "active",
      });
    }

    await db
      .update(invites)
      .set({ status: "used" })
      .where(eq(invites.id, invite.id));

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, roles: user.roles } });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
