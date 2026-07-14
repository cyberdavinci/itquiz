import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { classGroups, classModules, enrollments } from "@/db/schemas";
import { getSession, requireAuth, requireRole } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    const user = requireAuth(session);
    const roles = user.roles;
    const isAdmin = roles.includes("admin") || roles.includes("developer");

    let classRows = await db.select().from(classGroups);

    if (!isAdmin) {
      if (roles.includes("student")) {
        const studentClasses = await db
          .select({ classId: enrollments.classId })
          .from(enrollments)
          .where(eq(enrollments.studentId, user.id));
        const classIds = new Set(studentClasses.map((e) => e.classId));
        classRows = classRows.filter((c) => classIds.has(c.id));
      } else if (roles.includes("teacher")) {
        classRows = classRows.filter((c) => c.teacherId === user.id);
      } else {
        classRows = [];
      }
    }

    const modules = await db.select().from(classModules);

    return NextResponse.json({
      classes: classRows.map((c) => ({
        ...c,
        moduleIds: modules.filter((m) => m.classId === c.id).map((m) => m.moduleId),
      })),
    });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("List classes error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);
    const body = (await req.json()) as {
      code?: string;
      year?: string;
      courseId?: string;
      roomId?: string;
      teacherId?: string;
      moduleIds?: string[];
      startDate?: string;
      endDate?: string;
      status?: string;
    };
    if (
      !body.code ||
      !body.year ||
      !body.courseId ||
      !body.roomId ||
      !body.teacherId ||
      !body.startDate ||
      !body.endDate
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const id = generateId("cl");
    const [row] = await db
      .insert(classGroups)
      .values({
        id,
        code: body.code,
        year: body.year,
        courseId: body.courseId,
        roomId: body.roomId,
        teacherId: body.teacherId,
        startDate: body.startDate,
        endDate: body.endDate,
        status: (body.status as any) ?? "active",
      })
      .returning();

    if (body.moduleIds?.length) {
      await db.insert(classModules).values(
        body.moduleIds.map((moduleId) => ({ id: generateId("cm"), classId: id, moduleId }))
      );
    }

    return NextResponse.json({ class: row }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Create class error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.delete(classGroups).where(eq(classGroups.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Delete class error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
