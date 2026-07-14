"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Clock, ClipboardList, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { useDataStore, type SubmissionStatus } from "@/lib/data";

type StudentStatus = "not_started" | "in_progress" | SubmissionStatus | "overdue";

const STATUS_STYLE: Record<StudentStatus, string> = {
  not_started: "bg-slate-100 text-slate-500",
  in_progress: "bg-blue-50 text-blue-700",
  submitted:   "bg-indigo-50 text-indigo-700",
  graded:      "bg-green-50 text-green-700",
  late:        "bg-red-50 text-red-600",
  overdue:     "bg-red-50 text-red-600",
};
const STATUS_LABEL: Record<StudentStatus, string> = {
  not_started: "Not Started", in_progress: "In Progress",
  submitted: "Submitted", graded: "Graded", late: "Late", overdue: "Overdue",
};
const CAT_STYLE: Record<string, string> = {
  assignment: "bg-teal-50 text-teal-700", test1: "bg-blue-50 text-blue-700",
  test2: "bg-indigo-50 text-indigo-700",  test3: "bg-purple-50 text-purple-700",
  exam:  "bg-amber-50 text-amber-700",
};
const CAT_LABEL: Record<string, string> = {
  assignment: "Assignment", test1: "Test 1", test2: "Test 2", test3: "Test 3", exam: "Exam",
};

function isOverdue(dueDate: string) {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date();
}

export default function StudentAssignments() {
  const authUser = useAuthStore((s) => s.user);
  const { assignments, classes, modules, submissions, grades, enrollments } = useDataStore();
  const [tab, setTab] = useState<"assignments" | "tests">("assignments");
  const [statusFilter, setStatusFilter] = useState<"all" | StudentStatus>("all");

  const studentId = authUser?.id;
  const enrolledClassIds = enrollments.filter((e) => e.studentId === studentId).map((e) => e.classId);

  const isTest = (cat: string) => cat !== "assignment";
  const visibleAssignments = assignments.filter((a) => enrolledClassIds.includes(a.classId) && a.status === "published");

  function getSubmissionStatus(assignmentId: string): StudentStatus {
    const latest = submissions
      .filter((s) => s.assignmentId === assignmentId && s.studentId === studentId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0];
    if (latest) return latest.status;
    const assignment = assignments.find((a) => a.id === assignmentId);
    if (assignment && isOverdue(assignment.dueDate)) return "overdue";
    return "not_started";
  }

  function getScore(assignmentId: string): number | undefined {
    const latest = submissions
      .filter((s) => s.assignmentId === assignmentId && s.studentId === studentId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0];
    if (!latest) return undefined;
    const grade = grades.find((g) => g.submissionId === latest.id);
    if (grade) return grade.totalScore;
    if (latest.mcqScore !== undefined) return latest.mcqScore;
    return undefined;
  }

  const filtered = visibleAssignments.filter((a) => {
    const tabMatch = tab === "assignments" ? !isTest(a.category) : isTest(a.category);
    const status = getSubmissionStatus(a.id);
    const statusMatch = statusFilter === "all" || status === statusFilter;
    return tabMatch && statusMatch;
  });

  function getClass(id: string) { return classes.find((c) => c.id === id); }
  function getModule(id: string) { return modules.find((m) => m.id === id); }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Assignments & Tests</h1>
        <p className="text-slate-500 text-sm mt-1">All work across your enrolled modules</p>
      </div>

      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {([{ key: "assignments", label: "Assignments", icon: FileText }, { key: "tests", label: "Tests & Exams", icon: ClipboardList }] as const).map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === key ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <div className="flex gap-1 flex-wrap">
        {(["all", "not_started", "in_progress", "submitted", "graded", "overdue"] as const).map((f) => (
          <button key={f} onClick={() => setStatusFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${statusFilter === f ? "text-white border-transparent" : "border-slate-200 text-slate-500 bg-white hover:bg-slate-50"}`}
            style={statusFilter === f ? { background: "oklch(0.28 0.09 255)" } : {}}>
            {f === "all" ? "All" : STATUS_LABEL[f as StudentStatus]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-14 flex flex-col items-center text-slate-400">
          <FileText className="w-10 h-10 mb-3 text-slate-300" />
          <p className="font-medium">Nothing here yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const cls = getClass(a.classId);
            const mod = getModule(a.moduleId);
            const status = getSubmissionStatus(a.id);
            const score = getScore(a.id);
            return (
              <div key={a.id} className={`bg-white rounded-xl border-l-4 border border-slate-200 px-5 py-4 flex items-center gap-4 flex-wrap ${status === "overdue" || status === "late" ? "border-l-red-400" : status === "graded" ? "border-l-green-400" : "border-l-slate-200"}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded font-semibold ${CAT_STYLE[a.category]}`}>{CAT_LABEL[a.category]}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>
                    {score !== undefined && <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">{score}/{a.maxScore}</span>}
                  </div>
                  <p className="font-semibold text-slate-800">{a.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                    {cls && <span>{cls.code} {cls.year}</span>}
                    {mod && <span className="font-mono font-bold text-indigo-600">{mod.code} — {mod.title}</span>}
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Due: {a.dueDate}</span>
                  </div>
                </div>
                {(status === "not_started" || status === "in_progress" || status === "overdue") && (
                  <Link
                    href={
                      a.type === "practical"
                        ? `/dashboard/student/assignments/submit?id=${a.id}`
                        : `/dashboard/student/assignments/test?id=${a.id}`
                    }
                    className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg text-white whitespace-nowrap"
                    style={{ background: status === "overdue" ? "#dc2626" : "oklch(0.53 0.12 183)" }}>
                    {status === "in_progress" ? "Continue" : status === "overdue" ? "Submit Late" : "Start"}
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
