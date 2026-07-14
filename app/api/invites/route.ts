import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { invites, users, type UserRole } from "@/db/schemas";
import { getSession, requireRole } from "@/lib/auth-session";
import { generateId, generateInviteCode } from "@/lib/ids";
import { sendEmail, buildInviteEmail } from "@/lib/email";

export async function GET() {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);

    const rows = await db.select().from(invites).orderBy(invites.createdAt);
    return NextResponse.json({ invites: rows });
  } catch (err) {
    if ((err as Error).message === "Forbidden" || (err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("List invites error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);

    const body = (await req.json()) as {
      email?: string;
      role?: UserRole;
      classIds?: string[];
    };
    const { email, role, classIds } = body;

    if (!email || !role) {
      return NextResponse.json({ error: "Email and role required" }, { status: 400 });
    }

    const code = generateInviteCode();
    const [invite] = await db
      .insert(invites)
      .values({
        id: generateId("inv"),
        email: email.trim().toLowerCase(),
        role,
        classIds: classIds ?? [],
        invitedBy: session.user!.id,
        status: "pending",
        code,
      })
      .returning();

    let emailSent = false;
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      const { subject, text, html } = buildInviteEmail({ email, code, role, appUrl });
      await sendEmail({ to: email, subject, text, html });
      emailSent = true;
    } catch (emailErr) {
      console.error("Failed to send invite email:", emailErr);
    }

    return NextResponse.json({ invite, emailSent }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Forbidden" || (err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Create invite error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
