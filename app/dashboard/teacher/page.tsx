"use client";

import Link from "next/link";
import {
  Users,
  FileText,
  ClipboardList,
  Clock,
  ChevronRight,
  AlertCircle,
  TrendingUp,
  BookOpen,
} from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { useDataStore, type ClassGroup } from "@/lib/data";

// ── Sub-components ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: "Submitted" | "Graded" }) {
  const map = {
    Submitted: "bg-blue-50 text-blue-700 ring-blue-200",
    Graded:    "bg-emerald-50 text-emerald-700 ring-emerald-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${map[status]}`}>
      {status}
    </span>
  );
}

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / (1000 * 60));
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  return `${days}d ago`;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function TeacherDashboard() {
  const authUser = useAuthStore((s) => s.user);
  const { users, courses, modules, classes, assignments, submissions, grades, enrollments } = useDataStore();

  const teacherId = authUser?.id;
  const myClasses = classes.filter((c) => c.teacherId === teacherId);

  const classRows = myClasses.map((cls) => {
    const enrolledCount = enrollments.filter((e) => e.classId === cls.id).length;
    const classSubmissions = submissions.filter((s) => assignments.some((a) => a.id === s.assignmentId && a.classId === cls.id));
    const ungraded = classSubmissions.filter((s) => !grades.some((g) => g.submissionId === s.id)).length;
    return { cls, course: courses.find((c) => c.id === cls.courseId), enrolledCount, submittedCount: classSubmissions.length, ungraded };
  });

  const totalStudents = myClasses.reduce((sum, cls) => sum + enrollments.filter((e) => e.classId === cls.id).length, 0);
  const ungradedCount = submissions.filter((s) => !grades.some((g) => g.submissionId === s.id)).length;

  const myGradeTotal = grades
    .filter((g) => submissions.some((s) => s.id === g.submissionId && myClasses.some((cls) => cls.id === assignments.find((a) => a.id === s.assignmentId)?.classId)))
    .reduce((acc, g) => acc + g.totalScore, 0);
  const myGradeCount = grades.filter((g) => submissions.some((s) => s.id === g.submissionId && myClasses.some((cls) => cls.id === assignments.find((a) => a.id === s.assignmentId)?.classId))).length;
  const avgScore = myGradeCount ? Math.round(myGradeTotal / myGradeCount) : 0;

  const queue = submissions
    .filter((s) => !grades.some((g) => g.submissionId === s.id))
    .slice()
    .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime())
    .slice(0, 5)
    .map((s) => {
      const a = assignments.find((x) => x.id === s.assignmentId)!;
      const cls = classes.find((c) => c.id === a.classId)!;
      return { assignment: a, cls, submission: s };
    });

  const recentSubmissions = submissions
    .slice()
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 6)
    .map((s) => {
      const a = assignments.find((x) => x.id === s.assignmentId);
      const student = users.find((u) => u.id === s.studentId);
      const isGraded = grades.some((g) => g.submissionId === s.id);
      return { student, assignment: a, submission: s, isGraded };
    });

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-6 py-6 space-y-6">

      {/* 1 · Welcome row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[oklch(0.28_0.09_255)]">
            {authUser?.name ?? "Teacher"}&rsquo;s Classes
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        {ungradedCount > 0 && (
          <div className="flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-medium text-amber-700 ring-1 ring-amber-200">
            <AlertCircle size={15} />
            {ungradedCount} assignment{ungradedCount === 1 ? "" : "s"} need grading
          </div>
        )}
      </div>

      {/* 2 · Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Active Classes", value: String(myClasses.length), icon: BookOpen, badge: null },
          { label: "Total Students", value: String(totalStudents), icon: Users, badge: null },
          { label: "Ungraded", value: String(ungradedCount), icon: ClipboardList, badge: "amber" },
          { label: "Avg. Score", value: `${avgScore}%`, icon: TrendingUp, badge: null },
        ].map(({ label, value, icon: Icon, badge }) => (
          <div key={label} className="relative flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</span>
              <Icon size={16} className="text-slate-400" />
            </div>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-[oklch(0.28_0.09_255)]">{value}</span>
              {badge === "amber" && (
                <span className="mb-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">needs action</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 3 · Classes Overview table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-[oklch(0.28_0.09_255)] flex items-center gap-2">
            <BookOpen size={16} /> Classes Overview
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="text-left px-5 py-3">Class Name</th>
                <th className="text-left px-5 py-3">Course</th>
                <th className="text-center px-4 py-3">Students</th>
                <th className="text-center px-4 py-3">Submissions</th>
                <th className="text-center px-4 py-3">Ungraded</th>
                <th className="text-right px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classRows.map((row, i) => (
                <tr key={row.cls.id} className={`${i < classRows.length - 1 ? "border-b border-slate-50" : ""} hover:bg-slate-50 transition-colors`}>
                  <td className="px-5 py-3.5 font-medium text-slate-800">{row.cls.code} {row.cls.year}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.course?.title ?? "—"}</td>
                  <td className="px-4 py-3.5 text-center text-slate-700">{row.enrolledCount}</td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="font-medium text-slate-800">{row.submittedCount}</span>
                    <span className="text-slate-400">/{row.enrolledCount}</span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    {row.ungraded > 0 && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">{row.ungraded}</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <Link href={`/dashboard/teacher/classes`} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors inline-block">
                      View Roster
                    </Link>
                    <Link href={`/dashboard/teacher/grading`} className="rounded-lg bg-[oklch(0.28_0.09_255)] px-3 py-1 text-xs font-medium text-white hover:opacity-90 transition-opacity inline-block">
                      Grade
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4 · Grading Queue */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-[oklch(0.28_0.09_255)] flex items-center gap-2">
            <ClipboardList size={16} /> Grading Queue
          </h2>
          <Link href="/dashboard/teacher/grading" className="flex items-center gap-1 text-xs font-medium text-[oklch(0.53_0.12_183)] hover:underline">
            Grade Next <ChevronRight size={13} />
          </Link>
        </div>
        <ul className="divide-y divide-slate-50">
          {queue.map(({ assignment, cls, submission }) => (
            <li key={submission.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-3">
                <FileText size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <p className="font-medium text-slate-800 text-sm">{assignment.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{cls.code} {cls.year}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 ml-auto">
                <div className="text-right">
                  <p className="text-sm font-semibold text-amber-600">1 waiting</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 justify-end"><Clock size={11} />{relativeTime(submission.submittedAt)}</p>
                </div>
                <Link href="/dashboard/teacher/grading" className="rounded-lg bg-[oklch(0.53_0.12_183)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity whitespace-nowrap inline-block">
                  Grade Now
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 5 · Recent Submissions */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-[oklch(0.28_0.09_255)] flex items-center gap-2">
            <Clock size={16} /> Recent Submissions
          </h2>
        </div>
        <ul className="divide-y divide-slate-50">
          {recentSubmissions.map(({ student, assignment, submission, isGraded }) => (
            <li key={submission.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white bg-[oklch(0.28_0.09_255)]`}>
                {student ? initials(student.name) : "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{student?.name ?? "Unknown"}</p>
                <p className="text-xs text-slate-500 truncate">{assignment?.title ?? "—"}</p>
              </div>
              <div className="text-right flex flex-col items-end gap-1">
                <StatusBadge status={isGraded ? "Graded" : "Submitted"} />
                <span className="text-xs text-slate-400">{relativeTime(submission.submittedAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

    </div>
  );
}
