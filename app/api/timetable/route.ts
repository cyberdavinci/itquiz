import { NextRequest, NextResponse } from "next/server";
import { eq, and, or, sql, inArray } from "drizzle-orm";
import { db } from "@/db";
import { timetable, classGroups, modules, rooms, users, enrollments } from "@/db/schemas";
import { getSession, requireAuth, requireRole } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

function parseTime(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return parseTime(aStart) < parseTime(bEnd) && parseTime(bStart) < parseTime(aEnd);
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    const user = requireAuth(session);
    const roles = user.roles;
    const isAdmin = roles.includes("admin") || roles.includes("developer");

    const url = new URL(req.url);
    const classId = url.searchParams.get("classId");
    const teacherId = url.searchParams.get("teacherId");
    const roomId = url.searchParams.get("roomId");
    const dayOfWeek = url.searchParams.get("dayOfWeek");

    const conditions = [];
    if (classId) conditions.push(eq(timetable.classId, classId));
    if (teacherId) conditions.push(eq(timetable.teacherId, teacherId));
    if (roomId) conditions.push(eq(timetable.roomId, roomId));
    if (dayOfWeek) conditions.push(eq(timetable.dayOfWeek, parseInt(dayOfWeek)));

    if (!isAdmin) {
      if (roles.includes("student")) {
        const studentClasses = await db
          .select({ classId: enrollments.classId })
          .from(enrollments)
          .where(eq(enrollments.studentId, user.id));
        const classIds = studentClasses.map((e) => e.classId);
        if (classIds.length) {
          conditions.push(inArray(timetable.classId, classIds));
        } else {
          // No enrollments means no timetable entries visible
          return NextResponse.json({ timetable: [] });
        }
      } else if (roles.includes("teacher")) {
        const teacherClasses = await db
          .select({ id: classGroups.id })
          .from(classGroups)
          .where(eq(classGroups.teacherId, user.id));
        const classIds = teacherClasses.map((c) => c.id);
        conditions.push(or(
          eq(timetable.teacherId, user.id),
          classIds.length ? inArray(timetable.classId, classIds) : sql`false`
        ));
      } else {
        return NextResponse.json({ timetable: [] });
      }
    }

    const rows = await db
      .select({
        id: timetable.id,
        classId: timetable.classId,
        moduleId: timetable.moduleId,
        teacherId: timetable.teacherId,
        roomId: timetable.roomId,
        dayOfWeek: timetable.dayOfWeek,
        startTime: timetable.startTime,
        endTime: timetable.endTime,
        recurring: timetable.recurring,
        effectiveFrom: timetable.effectiveFrom,
        effectiveTo: timetable.effectiveTo,
        status: timetable.status,
        classCode: classGroups.code,
        classYear: classGroups.year,
        moduleCode: modules.code,
        moduleTitle: modules.title,
        teacherName: users.name,
        roomName: rooms.name,
      })
      .from(timetable)
      .leftJoin(classGroups, eq(timetable.classId, classGroups.id))
      .leftJoin(modules, eq(timetable.moduleId, modules.id))
      .leftJoin(users, eq(timetable.teacherId, users.id))
      .leftJoin(rooms, eq(timetable.roomId, rooms.id))
      .where(conditions.length ? and(...conditions) : undefined);

    return NextResponse.json({ timetable: rows });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("List timetable error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);

    const body = (await req.json()) as {
      classId: string;
      moduleId: string;
      teacherId: string;
      roomId: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      recurring?: boolean;
      effectiveFrom: string;
      effectiveTo?: string;
    };

    if (
      !body.classId || !body.moduleId || !body.teacherId || !body.roomId ||
      body.dayOfWeek === undefined || !body.startTime || !body.endTime || !body.effectiveFrom
    ) {
      return NextResponse.json({ error: "All required fields must be provided" }, { status: 400 });
    }

    if (parseTime(body.startTime) >= parseTime(body.endTime)) {
      return NextResponse.json({ error: "Start time must be before end time" }, { status: 400 });
    }

    // Conflict detection
    const conflicts = await db
      .select()
      .from(timetable)
      .where(
        and(
          eq(timetable.dayOfWeek, body.dayOfWeek),
          eq(timetable.status, "active"),
          or(
            eq(timetable.roomId, body.roomId),
            eq(timetable.teacherId, body.teacherId),
            eq(timetable.classId, body.classId)
          )
        )
      );

    const hasConflict = conflicts.some((c) => overlaps(c.startTime, c.endTime, body.startTime, body.endTime));
    if (hasConflict) {
      return NextResponse.json(
        { error: "This session conflicts with an existing room, teacher, or class booking" },
        { status: 409 }
      );
    }

    const id = generateId("tt");
    const [row] = await db
      .insert(timetable)
      .values({
        id,
        classId: body.classId,
        moduleId: body.moduleId,
        teacherId: body.teacherId,
        roomId: body.roomId,
        dayOfWeek: body.dayOfWeek,
        startTime: body.startTime,
        endTime: body.endTime,
        recurring: body.recurring ?? true,
        effectiveFrom: body.effectiveFrom,
        effectiveTo: body.effectiveTo,
        status: "active",
      })
      .returning();

    return NextResponse.json({ session: row }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Create timetable error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["admin"]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.delete(timetable).where(eq(timetable.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Delete timetable error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
