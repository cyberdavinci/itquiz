"use client";
import { BookOpen, Users, FileText, ChevronRight, Clock } from "lucide-react";
import Link from "next/link";

const COURSES = [
  { id: 1, title: "Web Design Fundamentals", teacher: "Ms. Johnson", cohort: "Cohort 2025-A", level: "Foundation", assignments: 3, graded: 2, pending: 1, progress: 67, nextDue: "Tomorrow", color: "border-l-blue-400" },
  { id: 2, title: "HTML & CSS", teacher: "Mr. Osei", cohort: "Cohort 2025-A", level: "Foundation", assignments: 4, graded: 3, pending: 1, progress: 75, nextDue: "In 3 days", color: "border-l-teal-400" },
  { id: 3, title: "JavaScript Fundamentals", teacher: "Ms. Johnson", cohort: "Cohort 2025-A", level: "Foundation", assignments: 2, graded: 1, pending: 1, progress: 50, nextDue: "Jul 15", color: "border-l-purple-400" },
  { id: 4, title: "Git & Version Control", teacher: "Mr. Patel", cohort: "Cohort 2025-A", level: "Foundation", assignments: 1, graded: 1, pending: 0, progress: 100, nextDue: "—", color: "border-l-green-400" },
];

const LEVEL_COLOR: Record<string, string> = {
  Foundation: "bg-blue-50 text-blue-700 border-blue-200",
  Certificate: "bg-teal-50 text-teal-700 border-teal-200",
  Diploma: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export default function StudentCourses() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>My Courses</h1>
        <p className="text-slate-500 text-sm mt-1">Foundation Level · Cohort 2025-A · 4 active courses</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COURSES.map((c) => (
          <div key={c.id} className={`bg-white rounded-xl border border-slate-200 border-l-4 ${c.color} p-5 hover:shadow-sm transition-shadow`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-slate-800">{c.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-500">{c.teacher}</span>
                  <span className="text-slate-300">·</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${LEVEL_COLOR[c.level]}`}>{c.level}</span>
                </div>
              </div>
              <Link href="/dashboard/student/assignments" className="text-slate-400 hover:text-slate-600">
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Progress */}
            <div className="mb-3">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Progress</span>
                <span className="font-semibold">{c.progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${c.progress}%`, background: c.progress === 100 ? "oklch(0.53 0.12 183)" : "oklch(0.28 0.09 255)" }}
                />
              </div>
            </div>

            {/* Stats row */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {c.graded}/{c.assignments} graded</span>
                {c.pending > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold">{c.pending} pending</span>
                )}
              </div>
              {c.nextDue !== "—" && (
                <span className="flex items-center gap-1 text-slate-400"><Clock className="w-3.5 h-3.5" /> Due {c.nextDue}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-teal-500" /> Level Overview — Foundation
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { label: "Courses", value: "4" },
            { label: "Assignments Total", value: "10" },
            { label: "Completed", value: "7" },
            { label: "Overall Progress", value: "73%" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-bold" style={{ color: "oklch(0.28 0.09 255)" }}>{s.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
