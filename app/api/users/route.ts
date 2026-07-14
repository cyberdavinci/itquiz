import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schemas";
import { getSession, requireRole } from "@/lib/auth-session";

export async function GET() {
  try {
    const session = await getSession();
    requireRole(session, ["admin", "teacher"]);

    const rows = await db.select().from(users);
    return NextResponse.json({ users: rows });
  } catch (err) {
    if ((err as Error).message === "Forbidden" || (err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("List users error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);

    const body = (await req.json()) as { id?: string; status?: "active" | "suspended" };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "ID and status required" }, { status: 400 });
    }

    await db.update(users).set({ status: body.status }).where(eq(users.id, body.id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Forbidden" || (err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Update user error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    await db.delete(users).where(eq(users.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Forbidden" || (err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Delete user error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
