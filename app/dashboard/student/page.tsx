"use client";

import Link from "next/link";
import {
  BookOpen,
  FileText,
  Award,
  Clock,
  ChevronRight,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { useDataStore } from "@/lib/data";

// ── Types ────────────────────────────────────────────────────────────────────

type BadgeVariant = "blue" | "green" | "amber" | "red" | "teal" | "slate";

// ── Tiny primitives ───────────────────────────────────────────────────────────

const variantClasses: Record<BadgeVariant, string> = {
  blue:  "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  amber: "bg-amber-100 text-amber-700",
  red:   "bg-red-100 text-red-700",
  teal:  "bg-teal-100 text-teal-700",
  slate: "bg-slate-100 text-slate-600",
};

function Badge({ label, variant }: { label: string; variant: BadgeVariant }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]}`}>
      {label}
    </span>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-slate-200 rounded-xl ${className}`}>
      {children}
    </div>
  );
}

function SectionHeading({ title }: { title: string }) {
  return <h2 className="text-base font-semibold text-slate-800 mb-3">{title}</h2>;
}

// ── Stat cards ────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon,
  label,
  value,
  badge,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  badge?: { label: string; variant: BadgeVariant };
}) {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
           style={{ backgroundColor: "oklch(0.28 0.09 255 / 0.08)" }}>
        <Icon className="w-5 h-5" style={{ color: "oklch(0.28 0.09 255)" }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-2xl font-bold text-slate-800">{value}</span>
          {badge && <Badge label={badge.label} variant={badge.variant} />}
        </div>
      </div>
    </Card>
  );
}

// ── Progress bar ──────────────────────────────────────────────────────────────

function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
      <div
        className="h-1.5 rounded-full transition-all"
        style={{
          width: `${pct}%`,
          backgroundColor: pct === 100 ? "oklch(0.53 0.12 183)" : "oklch(0.28 0.09 255)",
        }}
      />
    </div>
  );
}

function getGradeLetter(score: number, max: number) {
  if (max === 0) return "—";
  const pct = (score / max) * 100;
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

function relativeDue(dueDate: string) {
  const diff = new Date(dueDate).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`;
  if (days === 0) return "Today";
  return `${days} day${days === 1 ? "" : "s"}`;
}

function statusVariant(status: string): BadgeVariant {
  if (status === "graded") return "green";
  if (status === "submitted") return "blue";
  if (status === "in_progress") return "teal";
  if (status === "late" || status === "overdue") return "red";
  return "amber";
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function StudentDashboard() {
  const authUser = useAuthStore((s) => s.user);
  const { users, courses, modules, classes, assignments, submissions, grades, enrollments } = useDataStore();

  const studentId = authUser?.id;
  const enrolledClassIds = enrollments.filter((e) => e.studentId === studentId).map((e) => e.classId);
  const enrolledClasses = classes.filter((c) => enrolledClassIds.includes(c.id));

  const visibleAssignments = assignments.filter((a) => enrolledClassIds.includes(a.classId) && a.status === "published");

  function assignmentStatus(assignmentId: string) {
    const latest = submissions
      .filter((s) => s.assignmentId === assignmentId && s.studentId === studentId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0];
    if (latest) return { status: latest.status, label: latest.status.replace("_", " ") };
    const assignment = assignments.find((a) => a.id === assignmentId);
    if (assignment && new Date(assignment.dueDate) < new Date()) return { status: "overdue", label: "Overdue" };
    return { status: "not_started", label: "Not Started" };
  }

  const dueSoon = visibleAssignments
    .slice()
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const recentGrades = grades
    .filter((g) => submissions.some((s) => s.id === g.submissionId && s.studentId === studentId))
    .slice()
    .sort((a, b) => new Date(b.gradedAt).getTime() - new Date(a.gradedAt).getTime())
    .slice(0, 5)
    .map((g) => {
      const sub = submissions.find((s) => s.id === g.submissionId)!;
      const assignment = assignments.find((a) => a.id === sub.assignmentId)!;
      const module = modules.find((m) => m.id === assignment.moduleId);
      return {
        assignment: assignment.title,
        course: module?.title ?? "—",
        score: `${g.totalScore}/${assignment.maxScore}`,
        grade: getGradeLetter(g.totalScore, assignment.maxScore),
        date: new Date(g.gradedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      };
    });

  const gpaScore = recentGrades.length
    ? recentGrades.reduce((acc, g) => {
        const max = parseInt(g.score.split("/")[1]) || 1;
        const score = parseInt(g.score.split("/")[0]) || 0;
        return acc + score / max;
      }, 0) / recentGrades.length
    : 0;
  const gpa = gpaScore ? (gpaScore * 4).toFixed(1) : "—";

  const assignmentsDue = visibleAssignments.filter((a) => {
    const s = assignmentStatus(a.id);
    return s.status !== "graded" && s.status !== "submitted" && new Date(a.dueDate) >= new Date();
  }).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 space-y-6">

      {/* 1 · Greeting */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Welcome back, {authUser?.name ?? "Student"}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge label={`${authUser?.level ?? "Student"} Level`} variant="slate" />
          </div>
        </div>
        <Badge label="● Active" variant="green" />
      </div>

      {/* 2 · Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={BookOpen}  label="Classes Enrolled" value={enrolledClasses.length} />
        <StatCard icon={AlertCircle} label="Assignments Due" value={assignmentsDue} badge={{ label: "Due", variant: "amber" }} />
        <StatCard icon={TrendingUp} label="Current GPA" value={gpa} />
      </div>

      {/* 3 · Upcoming assignments */}
      <div>
        <SectionHeading title="Upcoming Assignments" />
        <div className="space-y-3">
          {dueSoon.length === 0 && (
            <Card className="p-6 text-center text-slate-400 text-sm">No upcoming assignments.</Card>
          )}
          {dueSoon.map((a) => {
            const status = assignmentStatus(a.id);
            const module = modules.find((m) => m.id === a.moduleId);
            const href = a.type === "practical"
              ? `/dashboard/student/assignments/submit?id=${a.id}`
              : `/dashboard/student/assignments/test?id=${a.id}`;
            return (
              <Card key={a.id} className="p-4 flex flex-wrap items-center gap-3">
                <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{a.title}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span className="text-xs text-slate-500">Due: {relativeDue(a.dueDate)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge label={module?.code ?? a.category} variant="slate" />
                  <Badge label={status.label} variant={statusVariant(status.status)} />
                  <Link href={href}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white"
                    style={{ backgroundColor: "oklch(0.53 0.12 183)" }}>
                    {status.status === "in_progress" ? "Continue" : "Start"}
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 4 · Current courses */}
      <div>
        <SectionHeading title="Current Courses" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {enrolledClasses.map((cls) => {
            const course = courses.find((c) => c.id === cls.courseId);
            const teacher = users.find((u) => u.id === cls.teacherId);
            const classAssignments = assignments.filter((a) => a.classId === cls.id);
            const graded = submissions.filter((s) =>
              s.studentId === studentId &&
              classAssignments.some((a) => a.id === s.assignmentId) &&
              grades.some((g) => g.submissionId === s.id)
            ).length;
            const pending = classAssignments.length - graded;
            const pct = classAssignments.length ? Math.round((graded / classAssignments.length) * 100) : 0;
            return (
              <Card key={cls.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{course?.title ?? cls.code}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{teacher?.name ?? "—"}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-700">{pct}%</span>
                </div>
                <ProgressBar pct={pct} />
                <p className="text-xs text-slate-400 mt-2">{classAssignments.length} assignments · {graded} graded{pending > 0 ? `, ${pending} pending` : ""}</p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 5 · Recent grades */}
      <div>
        <SectionHeading title="Recent Grades" />
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["Assignment", "Course", "Score", "Grade", "Date"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentGrades.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-400 text-sm">No grades yet.</td>
                </tr>
              )}
              {recentGrades.map((g, i) => (
                <tr key={g.assignment} className={i < recentGrades.length - 1 ? "border-b border-slate-100" : ""}>
                  <td className="px-4 py-3 font-medium text-slate-800">{g.assignment}</td>
                  <td className="px-4 py-3 text-slate-500">{g.course}</td>
                  <td className="px-4 py-3 text-slate-700">{g.score}</td>
                  <td className="px-4 py-3">
                    <Badge label={g.grade} variant={g.grade.startsWith("A") ? "green" : g.grade.startsWith("B") ? "blue" : g.grade === "F" ? "red" : "amber"} />
                  </td>
                  <td className="px-4 py-3 text-slate-400">{g.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

    </div>
  );
}
