import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { invites, classGroups, modules } from "@/db/schemas";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const clean = code.toUpperCase().replace(/\s/g, "");
    const [invite] = await db.select().from(invites).where(eq(invites.code, clean)).limit(1);

    if (!invite || invite.status !== "pending") {
      return NextResponse.json({ error: "Invalid or expired invite" }, { status: 404 });
    }

    const classes = await db.select().from(classGroups);
    const classNames = invite.classIds.map((id) => classes.find((c) => c.id === id)?.code ?? id);

    return NextResponse.json({
      invite: {
        email: invite.email,
        role: invite.role,
        classIds: invite.classIds,
        classNames,
      },
    });
  } catch (err) {
    console.error("Invite preview error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
