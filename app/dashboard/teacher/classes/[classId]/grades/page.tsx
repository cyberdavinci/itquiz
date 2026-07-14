"use client";
import { useState, useMemo } from "react";
import { ChevronLeft, Award, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useDataStore } from "@/lib/data";

type Scores = { t1: number | null; t2: number | null; t3: number | null; exam: number | null };

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

function calcModuleFinal(s: Scores): number | null {
  const { t1, t2, t3, exam } = s;
  const parts: number[] = [];
  if (t1 !== null) parts.push(t1 / 5);
  if (t2 !== null) parts.push(t2 / 5);
  if (t3 !== null) parts.push(t3 / 5);
  if (exam !== null) parts.push(exam / 2.5);
  if (parts.length === 0) return null;
  const max = (t1 !== null ? 20 : 0) + (t2 !== null ? 20 : 0) + (t3 !== null ? 20 : 0) + (exam !== null ? 40 : 0);
  return Math.round((parts.reduce((a, b) => a + b, 0) / max) * 100);
}

function gradeLabel(score: number | null): { label: string; style: string } {
  if (score === null) return { label: "—", style: "text-slate-400" };
  if (score >= 70) return { label: "A", style: "text-green-700 font-bold" };
  if (score >= 60) return { label: "B", style: "text-blue-700 font-bold" };
  if (score >= 50) return { label: "C", style: "text-amber-700 font-bold" };
  return { label: "F", style: "text-red-600 font-bold" };
}

function ScoreCell({ val }: { val: number | null }) {
  if (val === null) return <span className="text-slate-300">—</span>;
  return <span className="font-semibold text-slate-700">{val}</span>;
}

export default function GradeBook({ params }: { params: { classId: string } }) {
  const { classes, modules, courses, enrollments, users } = useDataStore();
  const cls = classes.find((c) => c.id === params.classId);
  const course = courses.find((c) => c.id === cls?.courseId);
  const clsModules = modules.filter((m) => cls?.moduleIds.includes(m.id));
  const [selectedModule, setSelectedModule] = useState(clsModules[0]?.id ?? "");
  const [scores, setScores] = useState<Record<string, Record<string, Scores>>>({});

  const students = useMemo(() => {
    if (!cls) return [];
    return enrollments
      .filter((e) => e.classId === cls.id)
      .map((e) => users.find((u) => u.id === e.studentId))
      .filter(Boolean)
      .map((u) => ({ id: u!.id, name: u!.name, initials: getInitials(u!.name) }));
  }, [cls, enrollments, users]);

  const activeModule = clsModules.find((m) => m.id === selectedModule);

  function updateScore(studentId: string, field: keyof Scores, val: string) {
    const n = val === "" ? null : Math.max(0, Math.min(100, parseInt(val) || 0));
    setScores((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [selectedModule]: { ...(prev[studentId]?.[selectedModule] ?? { t1: null, t2: null, t3: null, exam: null }), [field]: n },
      },
    }));
  }

  function getScore(studentId: string): Scores {
    return scores[studentId]?.[selectedModule] ?? { t1: null, t2: null, t3: null, exam: null };
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/teacher/classes" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Classes
        </Link>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>
          Grade Book — {cls ? `${cls.code} ${cls.year}` : "Class"}
        </h1>
        <p className="text-slate-500 text-sm mt-1">{course?.title} · {students.length} students</p>
      </div>

      {/* Module selector */}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Select Module</p>
        <div className="flex gap-2 flex-wrap">
          {clsModules.map((m) => (
            <button key={m.id} onClick={() => setSelectedModule(m.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm transition-all ${
                selectedModule === m.id ? "border-[oklch(0.28_0.09_255)] bg-indigo-50 text-[oklch(0.28_0.09_255)] font-semibold"
                                        : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
              <span className="font-mono text-xs font-bold">{m.code}</span>
              <span className="hidden sm:inline">{m.title}</span>
            </button>
          ))}
        </div>
      </div>

      {activeModule && (
        <>
          {/* Grade formula reminder */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-5 py-3 text-sm text-indigo-800">
            <strong>{activeModule.title}</strong> — Module final (out of 100):
            <span className="font-mono ml-2">T1(÷5) + T2(÷5) + T3(÷5) + Exam(÷2.5) = 100</span>
          </div>

          {/* Grade table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
                  <th className="text-left px-5 py-3 font-semibold">Student</th>
                  <th className="text-center px-3 py-3 font-semibold">T1 <span className="font-normal normal-case">/100 → 20</span></th>
                  <th className="text-center px-3 py-3 font-semibold">T2 <span className="font-normal normal-case">/100 → 20</span></th>
                  <th className="text-center px-3 py-3 font-semibold">T3 <span className="font-normal normal-case">/100 → 20</span></th>
                  <th className="text-center px-3 py-3 font-semibold">Exam <span className="font-normal normal-case">/100 → 40</span></th>
                  <th className="text-center px-4 py-3 font-semibold">Final</th>
                  <th className="text-center px-4 py-3 font-semibold">Grade</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const s = getScore(student.id);
                  const final = calcModuleFinal(s);
                  const g = gradeLabel(final);
                  return (
                    <tr key={student.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                            style={{ background: "oklch(0.28 0.09 255)" }}>{student.initials}</div>
                          <span className="font-medium text-slate-800">{student.name}</span>
                        </div>
                      </td>
                      {(["t1","t2","t3","exam"] as (keyof Scores)[]).map((field) => (
                        <td key={field} className="px-3 py-3 text-center">
                          <input
                            type="number" min={0} max={100}
                            value={s[field] ?? ""}
                            onChange={(e) => updateScore(student.id, field, e.target.value)}
                            placeholder="—"
                            className="w-16 text-center border border-slate-200 rounded-lg py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 placeholder:text-slate-300"
                            style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
                        </td>
                      ))}
                      <td className="px-4 py-3 text-center">
                        {final !== null ? (
                          <span className="font-bold text-slate-800">{final}</span>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={g.style}>{g.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Class Average", value: Math.round(students.reduce((sum, st) => { const f = calcModuleFinal(getScore(st.id)); return sum + (f ?? 0); }, 0) / students.filter((st) => calcModuleFinal(getScore(st.id)) !== null).length) + "%" },
              { label: "Pass Rate", value: students.filter((st) => { const f = calcModuleFinal(getScore(st.id)); return f !== null && f >= 50; }).length + "/" + students.length },
              { label: "A Grades", value: String(students.filter((st) => { const f = calcModuleFinal(getScore(st.id)); return f !== null && f >= 70; }).length) },
              { label: "Failing", value: String(students.filter((st) => { const f = calcModuleFinal(getScore(st.id)); return f !== null && f < 50; }).length) },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
                <div className="text-2xl font-bold" style={{ color: "oklch(0.28 0.09 255)" }}>{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: "oklch(0.53 0.12 183)" }}>
              <Award className="w-4 h-4" /> Save All Grades
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50">
              <TrendingUp className="w-4 h-4" /> Export to PDF
            </button>
          </div>
        </>
      )}
    </div>
  );
}
