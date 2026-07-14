import { NextRequest, NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { assignments, assignmentQuestions, classGroups, enrollments } from "@/db/schemas";
import { getSession, requireAuth, requireRole } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    const user = requireAuth(session);
    const roles = user.roles;
    const isAdmin = roles.includes("admin") || roles.includes("developer");

    let rows = await db.select().from(assignments);

    if (!isAdmin) {
      if (roles.includes("student")) {
        const studentClasses = await db
          .select({ classId: enrollments.classId })
          .from(enrollments)
          .where(eq(enrollments.studentId, user.id));
        const classIds = new Set(studentClasses.map((e) => e.classId));
        rows = rows.filter((a) => classIds.has(a.classId));
      } else if (roles.includes("teacher")) {
        const teacherClasses = await db
          .select({ id: classGroups.id })
          .from(classGroups)
          .where(eq(classGroups.teacherId, user.id));
        const classIds = new Set(teacherClasses.map((c) => c.id));
        rows = rows.filter((a) => classIds.has(a.classId));
      } else {
        rows = [];
      }
    }

    const assignmentIds = rows.map((a) => a.id);
    const questions = assignmentIds.length
      ? await db.select().from(assignmentQuestions).where(inArray(assignmentQuestions.assignmentId, assignmentIds))
      : [];

    return NextResponse.json({
      assignments: rows.map((a) => ({
        ...a,
        questions: questions
          .filter((q) => q.assignmentId === a.id)
          .map((q) => ({
            id: q.id,
            text: q.text,
            options: q.options.map((text) => ({
              text,
              isCorrect: text === q.correctOption,
            })),
          })),
      })),
    });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("List assignments error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["teacher", "admin"]);

    const body = (await req.json()) as {
      title: string;
      classId: string;
      moduleId: string;
      category: string;
      type: string;
      practicalFormat?: string;
      instructionFile?: string;
      dueDate: string;
      passMark: number;
      maxScore: number;
      attemptLimit: number;
      questions?: { text: string; options: string[]; correctOption: string }[];
      theoryPrompt?: string;
      status?: string;
    };

    const id = generateId("a");
    const [assignment] = await db
      .insert(assignments)
      .values({
        id,
        title: body.title,
        classId: body.classId,
        moduleId: body.moduleId,
        category: body.category as any,
        type: body.type as any,
        practicalFormat: body.practicalFormat as any,
        instructionFile: body.instructionFile,
        dueDate: body.dueDate,
        passMark: body.passMark,
        maxScore: body.maxScore,
        attemptLimit: body.attemptLimit,
        theoryPrompt: body.theoryPrompt,
        status: (body.status as any) ?? "published",
      })
      .returning();

    if (body.questions?.length) {
      await db.insert(assignmentQuestions).values(
        body.questions.map((q) => ({
          id: generateId("q"),
          assignmentId: id,
          text: q.text,
          options: q.options,
          correctOption: q.correctOption,
        }))
      );
    }

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Create assignment error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["teacher", "admin"]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    await db.delete(assignments).where(eq(assignments.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Delete assignment error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
