"use client";
import { Users, FileText, ChevronRight, BookOpen, BarChart3 } from "lucide-react";
import Link from "next/link";
import { useDataStore } from "@/lib/data";
import { useAuthStore } from "@/lib/auth";

const STATUS_STYLE: Record<string, string> = {
  graded:      "bg-green-100 text-green-700",
  submitted:   "bg-blue-100 text-blue-700",
  not_started: "bg-slate-100 text-slate-500",
  overdue:     "bg-red-100 text-red-600",
};
const STATUS_LABEL: Record<string, string> = {
  graded: "Graded", submitted: "Submitted", not_started: "Not Started", overdue: "Overdue",
};

const LEVEL_STYLE: Record<string, string> = {
  Foundation: "bg-blue-50 text-blue-700", Certificate: "bg-teal-50 text-teal-700",
  Diploma: "bg-indigo-50 text-indigo-700", Standalone: "bg-purple-50 text-purple-700",
};

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export default function TeacherClasses() {
  const user = useAuthStore((s) => s.user);
  const { classes, courses, rooms, modules, assignments, submissions, enrollments, users } = useDataStore();

  const myClasses = classes.filter((c) => c.teacherId === user?.id && c.status === "active");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>My Classes</h1>
          <p className="text-slate-500 text-sm mt-1">{myClasses.length} classes · {myClasses.reduce((s, c) => s + c.studentCount, 0)} students total</p>
        </div>
        <Link href="/dashboard/teacher/assignments/new"
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.53 0.12 183)" }}>
          + New Assignment
        </Link>
      </div>

      <div className="space-y-5">
        {myClasses.map((cls) => {
          const course = courses.find((c) => c.id === cls.courseId);
          const room = rooms.find((r) => r.id === cls.roomId);
          const clsModules = modules.filter((m) => cls.moduleIds.includes(m.id));
          const clsAssignments = assignments.filter((a) => a.classId === cls.id);
          const ungraded = clsAssignments.reduce((s, a) => s + (a.submittedCount - a.gradedCount), 0);
          const roster = enrollments
            .filter((e) => e.classId === cls.id)
            .map((e) => {
              const student = users.find((u) => u.id === e.studentId);
              if (!student) return null;
              const sub = submissions.find((s) => s.studentId === student.id && clsAssignments.some((a) => a.id === s.assignmentId));
              let status = "not_started";
              if (sub) status = sub.status === "graded" ? "graded" : "submitted";
              return { name: student.name, initials: getInitials(student.name), status };
            })
            .filter(Boolean) as { name: string; initials: string; status: string }[];

          return (
            <div key={cls.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {/* Header */}
              <div className="px-5 py-4 border-b border-slate-100">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-800 text-lg">{cls.code} <span className="text-slate-500 font-medium">{cls.year}</span></h3>
                      {course && <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEVEL_STYLE[course.level] ?? ""}`}>{course.level}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls.status === "active" ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>{cls.status}</span>
                    </div>
                    {course && <p className="text-sm text-slate-500 mt-0.5">{course.title}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 flex-wrap">
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {cls.studentCount} students</span>
                      {room && <span className="flex items-center gap-1">📍 {room.name}</span>}
                      <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {clsModules.length} modules</span>
                      <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {clsAssignments.length} assignments</span>
                      {ungraded > 0 && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold">{ungraded} ungraded</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Link href={`/dashboard/teacher/classes/${cls.id}/grades`}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50">
                      <BarChart3 className="w-3.5 h-3.5" /> Grade Book
                    </Link>
                    <Link href="/dashboard/teacher/grading"
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                      style={{ background: "oklch(0.28 0.09 255)" }}>
                      Grade <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Modules */}
              <div className="px-5 py-3 border-b border-slate-50">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Modules</p>
                <div className="flex flex-wrap gap-1.5">
                  {clsModules.map((m) => (
                    <span key={m.id} className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
                      <span className="font-mono font-bold text-indigo-600 mr-1">{m.code}</span>{m.title}
                    </span>
                  ))}
                </div>
              </div>

              {/* Roster preview */}
              <div className="px-5 py-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Student Roster (preview)</p>
                <div className="flex flex-wrap gap-2">
                  {roster.map((s) => (
                    <div key={s.name} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-100 bg-slate-50">
                      <div className="w-6 h-6 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                        style={{ background: "oklch(0.28 0.09 255)" }}>{s.initials}</div>
                      <span className="text-xs text-slate-700 font-medium">{s.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${STATUS_STYLE[s.status]}`}>{STATUS_LABEL[s.status]}</span>
                    </div>
                  ))}
                  {cls.studentCount > roster.length && (
                    <span className="flex items-center px-3 py-1.5 text-xs text-slate-400">+{cls.studentCount - roster.length} more</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
