import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { rooms } from "@/db/schemas";
import { getSession, requireAuth } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    requireAuth(session);
    const rows = await db.select().from(rooms);
    return NextResponse.json({ rooms: rows });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("List rooms error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);
    const body = (await req.json()) as { name?: string; capacity?: number };
    if (!body.name || body.capacity == null) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const [row] = await db
      .insert(rooms)
      .values({ id: generateId("r"), name: body.name, capacity: body.capacity })
      .returning();
    return NextResponse.json({ room: row }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Create room error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.delete(rooms).where(eq(rooms.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Delete room error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
