import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { enrollments, classGroups } from "@/db/schemas";
import { getSession, requireAuth, requireRole } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    const user = requireAuth(session);
    const roles = user.roles;
    const isAdmin = roles.includes("admin") || roles.includes("developer");

    let rows = await db.select().from(enrollments);

    if (!isAdmin) {
      if (roles.includes("student")) {
        rows = rows.filter((e) => e.studentId === user.id);
      } else if (roles.includes("teacher")) {
        const teacherClasses = await db
          .select({ id: classGroups.id })
          .from(classGroups)
          .where(eq(classGroups.teacherId, user.id));
        const classIds = new Set(teacherClasses.map((c) => c.id));
        rows = rows.filter((e) => classIds.has(e.classId));
      } else {
        rows = [];
      }
    }

    return NextResponse.json({ enrollments: rows });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("List enrollments error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);
    const body = (await req.json()) as { studentId?: string; classId?: string; status?: string };
    if (!body.studentId || !body.classId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const [row] = await db
      .insert(enrollments)
      .values({
        id: generateId("e"),
        studentId: body.studentId,
        classId: body.classId,
        status: (body.status as any) ?? "active",
      })
      .returning();
    return NextResponse.json({ enrollment: row }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Create enrollment error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.delete(enrollments).where(eq(enrollments.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Delete enrollment error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
