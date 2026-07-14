"use client";
import { TrendingUp, Award, Loader2 } from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { useDataStore } from "@/lib/data";

function gradeColor(grade: string) {
  if (grade.startsWith("A")) return "bg-green-100 text-green-700";
  if (grade.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (grade.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

function letterGrade(score: number, max: number) {
  if (max === 0) return "—";
  const pct = (score / max) * 100;
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

function gpaFromPct(pct: number) {
  if (pct >= 80) return 4.0;
  if (pct >= 70) return 3.0;
  if (pct >= 60) return 2.0;
  if (pct >= 50) return 1.0;
  return 0;
}

export default function StudentGrades() {
  const authUser = useAuthStore((s) => s.user);
  const { courses, modules, classes, assignments, submissions, grades, enrollments } = useDataStore();

  const studentId = authUser?.id;
  const enrolledClassIds = enrollments.filter((e) => e.studentId === studentId).map((e) => e.classId);

  const myGrades = grades
    .filter((g) => {
      const sub = submissions.find((s) => s.id === g.submissionId);
      return sub && sub.studentId === studentId;
    })
    .map((g) => {
      const sub = submissions.find((s) => s.id === g.submissionId)!;
      const assignment = assignments.find((a) => a.id === sub.assignmentId)!;
      const module = modules.find((m) => m.id === assignment.moduleId);
      const cls = classes.find((c) => c.id === assignment.classId);
      const course = courses.find((c) => c.id === cls?.courseId);
      const pct = (g.totalScore / (assignment.maxScore || 1)) * 100;
      return {
        assignment: assignment.title,
        course: course?.title ?? module?.title ?? "—",
        type: assignment.type === "practical" ? "Practical" : assignment.type === "mcq" ? "Quiz" : "Mixed",
        score: g.totalScore,
        max: assignment.maxScore,
        grade: letterGrade(g.totalScore, assignment.maxScore),
        date: new Date(g.gradedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        pct,
      };
    })
    .sort((a, b) => b.pct - a.pct);

  const courseSummary = enrolledClassIds
    .map((classId) => {
      const cls = classes.find((c) => c.id === classId);
      const course = courses.find((c) => c.id === cls?.courseId);
      if (!course) return null;
      const classGrades = myGrades.filter((g) => {
        const assignment = assignments.find((a) => a.title === g.assignment);
        return assignment && assignment.classId === classId;
      });
      const avgPct = classGrades.length ? classGrades.reduce((s, g) => s + g.pct, 0) / classGrades.length : 0;
      return {
        course: course.title,
        finalGrade: letterGrade(avgPct, 100),
        gpa: gpaFromPct(avgPct),
        status: avgPct >= 50 ? "Completed" : "In Progress",
      };
    })
    .filter(Boolean) as { course: string; finalGrade: string; gpa: number; status: string }[];

  const avgGpa = courseSummary.length
    ? (courseSummary.reduce((s, c) => s + c.gpa, 0) / courseSummary.length).toFixed(2)
    : "—";

  if (!studentId) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>My Grades</h1>
        <p className="text-slate-500 text-sm mt-1">All assignment scores and course summaries</p>
      </div>

      <div className="rounded-xl p-5 flex items-center gap-5" style={{ background: "oklch(0.28 0.09 255)" }}>
        <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center shrink-0">
          <Award className="w-7 h-7 text-white" />
        </div>
        <div>
          <p className="text-white/70 text-sm font-medium">Current GPA — {authUser?.level ?? "Student"} Level</p>
          <p className="text-white text-4xl font-black tracking-tight">{avgGpa}</p>
        </div>
        <div className="ml-auto text-right hidden md:block">
          <p className="text-white/60 text-xs mb-1">Trend</p>
          <TrendingUp className="w-6 h-6 text-teal-300 ml-auto" />
          <p className="text-teal-300 text-xs mt-0.5 font-semibold">Live</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700">Course Summary</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
              <th className="text-left px-5 py-3 font-semibold">Course</th>
              <th className="text-center px-4 py-3 font-semibold">Grade</th>
              <th className="text-center px-4 py-3 font-semibold">GPA</th>
              <th className="text-center px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {courseSummary.map((c) => (
              <tr key={c.course} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3.5 font-medium text-slate-800">{c.course}</td>
                <td className="px-4 py-3.5 text-center">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${gradeColor(c.finalGrade)}`}>{c.finalGrade}</span>
                </td>
                <td className="px-4 py-3.5 text-center font-semibold text-slate-700">{c.gpa.toFixed(1)}</td>
                <td className="px-4 py-3.5 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.status === "Completed" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700"}`}>{c.status}</span>
                </td>
              </tr>
            ))}
            {courseSummary.length === 0 && (
              <tr><td colSpan={4} className="px-5 py-12 text-center text-slate-400 text-sm">No graded courses yet.</td></tr>
            )}
            <tr className="border-t-2 border-slate-200 bg-slate-50">
              <td className="px-5 py-3 font-bold text-slate-700">Overall</td>
              <td className="px-4 py-3 text-center">—</td>
              <td className="px-4 py-3 text-center font-black text-lg" style={{ color: "oklch(0.28 0.09 255)" }}>{avgGpa}</td>
              <td className="px-4 py-3 text-center"><span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">In Progress</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700">Assignment History</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
              <th className="text-left px-5 py-3 font-semibold">Assignment</th>
              <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Course</th>
              <th className="text-center px-4 py-3 font-semibold">Type</th>
              <th className="text-center px-4 py-3 font-semibold">Score</th>
              <th className="text-center px-4 py-3 font-semibold">Grade</th>
              <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Date</th>
            </tr>
          </thead>
          <tbody>
            {myGrades.map((g, i) => (
              <tr key={i} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3.5 font-medium text-slate-800">{g.assignment}</td>
                <td className="px-4 py-3.5 text-slate-500 hidden md:table-cell">{g.course}</td>
                <td className="px-4 py-3.5 text-center">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${g.type === "Practical" ? "bg-teal-50 text-teal-700" : g.type === "Quiz" ? "bg-purple-50 text-purple-700" : "bg-blue-50 text-blue-700"}`}>{g.type}</span>
                </td>
                <td className="px-4 py-3.5 text-center font-semibold text-slate-700">{g.score}/{g.max}</td>
                <td className="px-4 py-3.5 text-center">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${gradeColor(g.grade)}`}>{g.grade}</span>
                </td>
                <td className="px-4 py-3.5 text-center text-slate-400 hidden sm:table-cell">{g.date}</td>
              </tr>
            ))}
            {myGrades.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-400 text-sm">No graded assignments yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
