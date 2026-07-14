import { NextRequest, NextResponse } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { grades, submissions, assignments, classGroups } from "@/db/schemas";
import { getSession, requireAuth, requireRole } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

export async function GET() {
  try {
    const session = await getSession();
    requireAuth(session);

    const user = session.user!;
    const roles = user.roles;
    const isAdmin = roles.includes("admin") || roles.includes("developer");

    let rows = await db.select().from(grades);

    if (!isAdmin) {
      const allSubmissions = await db.select().from(submissions);
      let visibleSubmissionIds = new Set<string>();

      if (roles.includes("student")) {
        visibleSubmissionIds = new Set(
          allSubmissions.filter((s) => s.studentId === user.id).map((s) => s.id)
        );
      } else if (roles.includes("teacher")) {
        const teacherClasses = await db
          .select({ id: classGroups.id })
          .from(classGroups)
          .where(eq(classGroups.teacherId, user.id));
        const classIds = teacherClasses.map((c) => c.id);
        const classAssignments = classIds.length
          ? await db.select({ id: assignments.id }).from(assignments).where(inArray(assignments.classId, classIds))
          : [];
        const assignmentIds = new Set(classAssignments.map((a) => a.id));
        visibleSubmissionIds = new Set(
          allSubmissions.filter((s) => assignmentIds.has(s.assignmentId)).map((s) => s.id)
        );
      }

      rows = rows.filter((g) => visibleSubmissionIds.has(g.submissionId));
    }

    return NextResponse.json({ grades: rows });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("List grades error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, ["teacher", "admin"]);

    const body = (await req.json()) as {
      submissionId: string;
      rubric: Record<string, number>;
      totalScore: number;
      feedback?: string;
    };

    if (!body.submissionId || body.totalScore == null) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [grade] = await db
      .insert(grades)
      .values({
        id: generateId("g"),
        submissionId: body.submissionId,
        rubric: JSON.stringify(body.rubric),
        totalScore: body.totalScore,
        feedback: body.feedback ?? "",
        gradedBy: session.user!.id,
      })
      .returning();

    await db.update(submissions).set({ status: "graded" }).where(eq(submissions.id, body.submissionId));

    const [submission] = await db.select().from(submissions).where(eq(submissions.id, body.submissionId)).limit(1);
    if (submission) {
      await db
        .update(assignments)
        .set({ gradedCount: db.$count(assignments) })
        .where(eq(assignments.id, submission.assignmentId));
    }

    return NextResponse.json({ grade }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((err as Error).message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Create grade error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
