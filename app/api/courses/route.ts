import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { courses } from "@/db/schemas";
import { getSession, requireAuth } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    requireAuth(session);

    const rows = await db.select().from(courses);
    return NextResponse.json({ courses: rows });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("List courses error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);

    const body = (await req.json()) as {
      code?: string;
      title?: string;
      level?: string;
      durationMonths?: number;
    };

    if (!body.code || !body.title || !body.level || body.durationMonths == null) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [row] = await db
      .insert(courses)
      .values({
        id: generateId("c"),
        code: body.code,
        title: body.title,
        level: body.level as any,
        durationMonths: body.durationMonths,
      })
      .returning();

    return NextResponse.json({ course: row }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Create course error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    await db.delete(courses).where(eq(courses.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Delete course error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
