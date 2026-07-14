"use client";

import { useState, useMemo } from "react";
import { Award, Download, FileText, CheckCircle, Clock } from "lucide-react";
import { useDataStore } from "@/lib/data";
import { useAuthStore } from "@/lib/auth";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcFinal(r: ModuleRecord, inclAssignments: boolean, assignWeight: number): number | null {
  const parts: number[] = [];
  let maxPossible = 0;

  if (r.t1 !== null) { parts.push(r.t1 / 5); maxPossible += 20; }
  if (r.t2 !== null) { parts.push(r.t2 / 5); maxPossible += 20; }
  if (r.t3 !== null) { parts.push(r.t3 / 5); maxPossible += 20; }
  if (r.exam !== null) { parts.push(r.exam / 2.5); maxPossible += 40; }
  if (inclAssignments && r.assignments !== null) {
    parts.push((r.assignments / 100) * assignWeight);
    maxPossible += assignWeight;
  }

  if (parts.length === 0) return null;
  const raw = parts.reduce((a, b) => a + b, 0);
  return Math.round((raw / maxPossible) * 100);
}

function gradeFromScore(score: number | null): { letter: string; color: string } {
  if (score === null) return { letter: "—", color: "text-slate-400" };
  if (score >= 70) return { letter: "A", color: "text-green-700" };
  if (score >= 60) return { letter: "B", color: "text-blue-700" };
  if (score >= 50) return { letter: "C", color: "text-amber-700" };
  return { letter: "F", color: "text-red-600" };
}

function ScoreCell({ val, max = 100 }: { val: number | null; max?: number }) {
  if (val === null) return <span className="text-slate-300 text-xs">—</span>;
  return (
    <span className="font-semibold text-slate-700">
      {val}<span className="text-slate-400 text-xs font-normal">/{max}</span>
    </span>
  );
}

type ModuleRecord = {
  moduleId: string;
  t1: number | null;
  t2: number | null;
  t3: number | null;
  exam: number | null;
  assignments: number | null;
};

// ─── Main component ───────────────────────────────────────────────────────────
export default function StudentTranscript() {
  const authUser = useAuthStore((s) => s.user);
  const { classes, modules, courses, enrollments } = useDataStore();

  const studentId = authUser?.id;
  const enrolledClassIds = enrollments.filter((e) => e.studentId === studentId).map((e) => e.classId);
  const enrolledClasses = classes.filter((c) => enrolledClassIds.includes(c.id));
  const [selectedClassId, setSelectedClassId] = useState(enrolledClasses[0]?.id ?? "");

  const cls = classes.find((c) => c.id === selectedClassId);
  const course = courses.find((c) => c.id === cls?.courseId);
  const clsModules = modules.filter((m) => cls?.moduleIds.includes(m.id));

  const transcriptRows: ModuleRecord[] = useMemo(
    () => clsModules.map((m) => ({ moduleId: m.id, t1: null, t2: null, t3: null, exam: null, assignments: null })),
    [clsModules]
  );
  const overallScores = transcriptRows.map((r) => calcFinal(r, false, 0)).filter((s): s is number => s !== null);
  const overallGPA = overallScores.length > 0
    ? (overallScores.reduce((a, b) => a + b, 0) / overallScores.length / 25).toFixed(2) // 0–4 scale
    : null;

  const verificationCode = "TRN-2025-AC-0072";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>
            Academic Transcript
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Official record of all module scores per class
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.28 0.09 255)" }}>
          <Download className="w-4 h-4" /> Download PDF
        </button>
      </div>

      {/* Class selector */}
      {enrolledClasses.length > 1 && (
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Select Class</label>
          <div className="flex gap-2 flex-wrap">
            {enrolledClasses.map((c) => {
              const co = courses.find((x) => x.id === c.courseId);
              return (
                <button key={c.id} onClick={() => setSelectedClassId(c.id)}
                  className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                    selectedClassId === c.id
                      ? "border-[oklch(0.28_0.09_255)] bg-indigo-50 text-[oklch(0.28_0.09_255)]"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}>
                  {c.code} {c.year}
                  {co && <span className="text-xs font-normal ml-1 opacity-60">· {co.level}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Header card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ background: "oklch(0.28 0.09 255)" }}>
                AC
              </div>
              <div>
                <h2 className="font-bold text-slate-800 text-lg">Alex Chen</h2>
                <p className="text-sm text-slate-500">Student ID: STU-2025-0072</p>
              </div>
            </div>
            <div className="text-sm text-slate-600 space-y-0.5">
              <p><span className="text-slate-400 font-medium">Programme:</span> {course?.title ?? "—"}</p>
              <p><span className="text-slate-400 font-medium">Class:</span> {cls ? `${cls.code} ${cls.year}` : "—"}</p>
              <p><span className="text-slate-400 font-medium">Period:</span> {cls?.startDate} – {cls?.endDate}</p>
            </div>
          </div>
          <div className="text-right space-y-1">
            {overallGPA && (
              <div>
                <div className="text-4xl font-black" style={{ color: "oklch(0.28 0.09 255)" }}>{overallGPA}</div>
                <div className="text-xs text-slate-500">Overall GPA (4.0 scale)</div>
              </div>
            )}
            <div className="text-xs text-slate-400 mt-2 font-mono">{verificationCode}</div>
            <div className="text-xs text-slate-400">Verification code</div>
          </div>
        </div>
      </div>

      {/* Module-by-module breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-700">Module Results</span>
          <span className="text-xs text-slate-400 ml-auto">
            Grading: T1/T2/T3 each = 20 pts · Exam = 40 pts
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
                <th className="text-left px-5 py-3 font-semibold">Module</th>
                <th className="text-center px-3 py-3 font-semibold">T1<br/><span className="text-[10px] font-normal normal-case">/100</span></th>
                <th className="text-center px-3 py-3 font-semibold">T2<br/><span className="text-[10px] font-normal normal-case">/100</span></th>
                <th className="text-center px-3 py-3 font-semibold">T3<br/><span className="text-[10px] font-normal normal-case">/100</span></th>
                <th className="text-center px-3 py-3 font-semibold">Exam<br/><span className="text-[10px] font-normal normal-case">/100</span></th>
                <th className="text-center px-3 py-3 font-semibold">Assign.<br/><span className="text-[10px] font-normal normal-case">/100</span></th>
                <th className="text-center px-4 py-3 font-semibold">Final<br/><span className="text-[10px] font-normal normal-case">/100</span></th>
                <th className="text-center px-4 py-3 font-semibold">Grade</th>
                <th className="text-center px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {clsModules.map((m) => {
                const row = transcriptRows.find((r) => r.moduleId === m.id);
                const final = row ? calcFinal(row, row.assignments !== null, 10) : null;
                const { letter, color } = gradeFromScore(final);
                const complete = row && row.t1 !== null && row.t2 !== null && row.t3 !== null && row.exam !== null;

                return (
                  <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-indigo-600">{m.code}</span>
                        <span className="font-medium text-slate-800 text-sm">{m.title}</span>
                      </div>
                    </td>
                    {(["t1","t2","t3","exam","assignments"] as (keyof ModuleRecord)[]).map((field) => (
                      <td key={field} className="px-3 py-3.5 text-center">
                        <ScoreCell val={row?.[field] as number | null ?? null} />
                      </td>
                    ))}
                    <td className="px-4 py-3.5 text-center">
                      {final !== null
                        ? <span className="font-bold text-slate-800">{final}</span>
                        : <span className="text-slate-300 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`text-base font-black ${color}`}>{letter}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {complete
                        ? <span className="flex items-center justify-center gap-1 text-xs text-green-700 font-semibold"><CheckCircle className="w-3.5 h-3.5" />Done</span>
                        : <span className="flex items-center justify-center gap-1 text-xs text-amber-600 font-semibold"><Clock className="w-3.5 h-3.5" />In Progress</span>
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Overall footer */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-teal-500" />
            <span className="font-semibold text-slate-700 text-sm">Overall GPA</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-2xl font-black" style={{ color: "oklch(0.28 0.09 255)" }}>
              {overallGPA ?? "—"}
            </span>
            <span className="text-xs text-slate-500">(4.0 scale)</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Grading Formula</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-600">
          {[
            ["Test 1", "score ÷ 5 = 20 marks"],
            ["Test 2", "score ÷ 5 = 20 marks"],
            ["Test 3", "score ÷ 5 = 20 marks"],
            ["Exam",   "score ÷ 2.5 = 40 marks"],
          ].map(([k, v]) => (
            <div key={k} className="bg-slate-50 rounded-lg px-3 py-2">
              <span className="font-bold text-slate-700">{k}</span>
              <br />{v}
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-xs text-center">
          {[["A", "70–100%","bg-green-50 text-green-700"], ["B","60–69%","bg-blue-50 text-blue-700"], ["C","50–59%","bg-amber-50 text-amber-700"], ["F","<50%","bg-red-50 text-red-600"]].map(([g,r,s]) => (
            <div key={g} className={`rounded-lg px-2 py-1.5 font-bold ${s}`}>{g} &nbsp;<span className="font-normal opacity-70">{r}</span></div>
          ))}
        </div>
      </div>

      {/* Verification note */}
      <div className="text-center text-xs text-slate-400 pb-2">
        Verification code: <span className="font-mono font-bold text-slate-600">{verificationCode}</span> · 
        <a href={`/verify/${verificationCode}`} className="text-teal-600 hover:underline ml-1">Verify online →</a>
      </div>
    </div>
  );
}
