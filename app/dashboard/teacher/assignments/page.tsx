"use client";
import { useState } from "react";
import { FileText, Plus, Clock, ChevronRight, ClipboardList } from "lucide-react";
import Link from "next/link";
import { useDataStore, AssignmentCategory } from "@/lib/data";

const CAT_STYLE: Record<AssignmentCategory, string> = {
  assignment: "bg-teal-50 text-teal-700",
  test1:      "bg-blue-50 text-blue-700",
  test2:      "bg-indigo-50 text-indigo-700",
  test3:      "bg-purple-50 text-purple-700",
  exam:       "bg-amber-50 text-amber-700",
};
const CAT_LABEL: Record<AssignmentCategory, string> = {
  assignment: "Assignment", test1: "Test 1", test2: "Test 2", test3: "Test 3", exam: "Exam",
};
const TYPE_STYLE: Record<string, string> = {
  practical: "bg-emerald-50 text-emerald-700",
  mcq:       "bg-purple-50 text-purple-700",
  theory:    "bg-orange-50 text-orange-700",
  mixed:     "bg-pink-50 text-pink-700",
};

export default function TeacherAssignments() {
  const { assignments, classes, modules } = useDataStore();
  const [tab, setTab] = useState<"assignments" | "tests">("assignments");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft" | "closed">("all");

  const isTestCat = (c: AssignmentCategory) => c !== "assignment";
  const filtered = assignments.filter((a) => {
    const tabMatch = tab === "assignments" ? !isTestCat(a.category) : isTestCat(a.category);
    const statusMatch = statusFilter === "all" || a.status === statusFilter;
    return tabMatch && statusMatch;
  });

  function getClass(id: string) { return classes.find((c) => c.id === id); }
  function getModule(id: string) { return modules.find((m) => m.id === id); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Assignments & Tests</h1>
          <p className="text-slate-500 text-sm mt-1">{assignments.length} total across all classes and modules</p>
        </div>
        <Link href="/dashboard/teacher/assignments/new"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.53 0.12 183)" }}>
          <Plus className="w-4 h-4" /> New Assignment / Test
        </Link>
      </div>

      {/* Main tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {([
          { key: "assignments", label: "Assignments", icon: FileText },
          { key: "tests",       label: "Tests & Exams", icon: ClipboardList },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === key ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex gap-1 flex-wrap">
        {(["all", "published", "draft", "closed"] as const).map((f) => (
          <button key={f} onClick={() => setStatusFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all ${statusFilter === f ? "text-white border-transparent" : "border-slate-200 text-slate-500 bg-white hover:bg-slate-50"}`}
            style={statusFilter === f ? { background: "oklch(0.28 0.09 255)" } : {}}>
            {f === "all" ? "All Statuses" : f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-14 flex flex-col items-center text-slate-400">
          {tab === "assignments" ? <FileText className="w-10 h-10 mb-3 text-slate-300" /> : <ClipboardList className="w-10 h-10 mb-3 text-slate-300" />}
          <p className="font-medium">No {tab === "assignments" ? "assignments" : "tests or exams"} yet</p>
          <p className="text-sm mt-1">
            <Link href="/dashboard/teacher/assignments/new" className="text-teal-600 hover:underline font-medium">Create one now →</Link>
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
                <th className="text-left px-5 py-3 font-semibold">Title</th>
                <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Class · Module</th>
                <th className="text-center px-4 py-3 font-semibold">Category</th>
                <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Type</th>
                <th className="text-center px-4 py-3 font-semibold">Due</th>
                <th className="text-center px-4 py-3 font-semibold">Submitted</th>
                <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => {
                const cls = getClass(a.classId);
                const mod = getModule(a.moduleId);
                const ungraded = a.submittedCount - a.gradedCount;
                return (
                  <tr key={a.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-800">{a.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <div className="text-slate-700 font-medium">{cls ? `${cls.code} ${cls.year}` : "—"}</div>
                      <div className="text-xs text-slate-400">{mod ? `${mod.code} — ${mod.title}` : "—"}</div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${CAT_STYLE[a.category]}`}>{CAT_LABEL[a.category]}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase ${TYPE_STYLE[a.type]}`}>{a.type}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="flex items-center justify-center gap-1 text-slate-500 text-xs"><Clock className="w-3.5 h-3.5" />{a.dueDate}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="font-semibold text-slate-700">{a.submittedCount}</span>
                      {ungraded > 0 && <span className="ml-1 text-xs px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-bold">{ungraded} ungraded</span>}
                    </td>
                    <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${a.status === "published" ? "bg-green-50 text-green-700" : a.status === "draft" ? "bg-slate-100 text-slate-500" : "bg-red-50 text-red-600"}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link href="/dashboard/teacher/grading"
                        className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 whitespace-nowrap">
                        Grade <ChevronRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
