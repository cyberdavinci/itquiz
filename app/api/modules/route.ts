import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { modules } from "@/db/schemas";
import { getSession, requireAuth } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    requireAuth(session);
    const rows = await db.select().from(modules);
    return NextResponse.json({ modules: rows });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("List modules error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);
    const body = (await req.json()) as { code?: string; title?: string; description?: string };
    if (!body.code || !body.title || !body.description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const [row] = await db
      .insert(modules)
      .values({ id: generateId("m"), code: body.code, title: body.title, description: body.description })
      .returning();
    return NextResponse.json({ module: row }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Create module error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.delete(modules).where(eq(modules.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Delete module error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
