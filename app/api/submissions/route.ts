import { NextRequest, NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { submissions, submissionFiles, submissionAnswers, assignments, classGroups } from "@/db/schemas";
import { getSession, requireAuth } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    requireAuth(session);

    const user = session.user!;
    const roles = user.roles;
    const isAdmin = roles.includes("admin") || roles.includes("developer");

    let rows = await db.select().from(submissions);

    if (!isAdmin) {
      if (roles.includes("student")) {
        rows = rows.filter((s) => s.studentId === user.id);
      } else if (roles.includes("teacher")) {
        const teacherClasses = await db
          .select({ id: classGroups.id })
          .from(classGroups)
          .where(eq(classGroups.teacherId, user.id));
        const classIds = teacherClasses.map((c) => c.id);
        const classAssignments = classIds.length
          ? await db
              .select({ id: assignments.id })
              .from(assignments)
              .where(inArray(assignments.classId, classIds))
          : [];
        const assignmentIds = new Set(classAssignments.map((a) => a.id));
        rows = rows.filter((s) => assignmentIds.has(s.assignmentId));
      } else {
        rows = [];
      }
    }

    const submissionIds = rows.map((s) => s.id);
    const files = submissionIds.length
      ? await db.select().from(submissionFiles).where(inArray(submissionFiles.submissionId, submissionIds))
      : [];
    const answers = submissionIds.length
      ? await db.select().from(submissionAnswers).where(inArray(submissionAnswers.submissionId, submissionIds))
      : [];

    return NextResponse.json({
      submissions: rows.map((s) => ({
        ...s,
        files: files.filter((f) => f.submissionId === s.id),
        answers: answers.filter((a) => a.submissionId === s.id).map((a) => ({
          questionId: a.questionId,
          selected: a.selected,
        })),
      })),
    });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("List submissions error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);

    const body = (await req.json()) as {
      assignmentId: string;
      files?: { name: string; size: number; type: string; path: string; url?: string }[];
      note?: string;
      answers?: { questionId: string; selected: string }[];
      mcqScore?: number;
      theoryAnswer?: string;
      previewUrl?: string;
      attemptNumber: number;
      status?: string;
    };

    if (!body.assignmentId || !body.attemptNumber) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const id = generateId("s");
    const [submission] = await db
      .insert(submissions)
      .values({
        id,
        assignmentId: body.assignmentId,
        studentId: session.user!.id,
        note: body.note ?? "",
        attemptNumber: body.attemptNumber,
        mcqScore: body.mcqScore,
        theoryAnswer: body.theoryAnswer,
        previewUrl: body.previewUrl,
        status: (body.status as any) ?? "submitted",
      })
      .returning();

    if (body.files?.length) {
      await db.insert(submissionFiles).values(
        body.files.map((f) => ({ id: generateId("sf"), submissionId: id, ...f }))
      );
    }

    if (body.answers?.length) {
      await db.insert(submissionAnswers).values(
        body.answers.map((a) => ({ id: generateId("sa"), submissionId: id, questionId: a.questionId, selected: a.selected }))
      );
    }

    await db
      .update(assignments)
      .set({ submittedCount: db.$count(assignments) })
      .where(eq(assignments.id, body.assignmentId));

    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Create submission error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
