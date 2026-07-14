import { NextRequest, NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { certificates, classGroups, enrollments } from "@/db/schemas";
import { getSession, requireAuth, requireRole } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    const user = requireAuth(session);
    const roles = user.roles;
    const isAdmin = roles.includes("admin") || roles.includes("developer");

    let rows = await db.select().from(certificates);

    if (!isAdmin) {
      if (roles.includes("student")) {
        rows = rows.filter((c) => c.studentId === user.id);
      } else if (roles.includes("teacher")) {
        const teacherClasses = await db
          .select({ id: classGroups.id })
          .from(classGroups)
          .where(eq(classGroups.teacherId, user.id));
        const classIds = teacherClasses.map((c) => c.id);
        const classStudents = classIds.length
          ? await db
              .select({ studentId: enrollments.studentId })
              .from(enrollments)
              .where(inArray(enrollments.classId, classIds))
          : [];
        const studentIds = new Set(classStudents.map((e) => e.studentId).concat(user.id));
        rows = rows.filter((c) => studentIds.has(c.studentId));
      } else {
        rows = [];
      }
    }

    return NextResponse.json({ certificates: rows });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("List certificates error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);
    const body = (await req.json()) as {
      studentId: string;
      studentName: string;
      level: string;
      program: string;
    };
    if (!body.studentId || !body.studentName || !body.level || !body.program) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const [row] = await db
      .insert(certificates)
      .values({
        id: generateId("cert"),
        studentId: body.studentId,
        studentName: body.studentName,
        level: body.level,
        program: body.program,
      })
      .returning();
    return NextResponse.json({ certificate: row }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Create certificate error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.delete(certificates).where(eq(certificates.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Delete certificate error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
