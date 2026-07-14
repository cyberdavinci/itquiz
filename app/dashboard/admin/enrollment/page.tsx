"use client";
import { useMemo, useState } from "react";
import { GraduationCap, Search, UserPlus, Trash2, X } from "lucide-react";
import { useDataStore } from "@/lib/data";

const LEVEL_STYLE: Record<string, string> = {
  Foundation: "bg-blue-50 text-blue-700",
  Certificate: "bg-teal-50 text-teal-700",
  Diploma: "bg-indigo-50 text-indigo-700",
};

export default function AdminEnrollment() {
  const { users, classes, enrollments, addEnrollment, deleteEnrollment } = useDataStore();
  const students = users.filter((u) => u.roles.includes("student"));

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [classId, setClassId] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const rows = useMemo(() => {
    return enrollments
      .map((e) => {
        const student = students.find((s) => s.id === e.studentId);
        const cls = classes.find((c) => c.id === e.classId);
        const course = cls ? useDataStore.getState().courses.find((c) => c.id === cls.courseId) : undefined;
        return {
          id: e.id,
          studentId: e.studentId,
          studentName: student?.name ?? "Unknown",
          email: student?.email ?? "—",
          level: student?.level ?? "—",
          classCode: cls ? `${cls.code} ${cls.year}` : "—",
          courseLevel: course?.level ?? "—",
        };
      })
      .filter((r) => {
        const matchSearch = r.studentName.toLowerCase().includes(search.toLowerCase()) || r.email.toLowerCase().includes(search.toLowerCase());
        const matchClass = classFilter === "all" || r.classCode.toLowerCase().includes(classFilter.toLowerCase());
        return matchSearch && matchClass;
      });
  }, [enrollments, students, classes, search, classFilter]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!studentId) { setError("Select a student."); return; }
    if (!classId) { setError("Select a class."); return; }
    if (enrollments.some((en) => en.studentId === studentId && en.classId === classId)) {
      setError("This student is already enrolled in the selected class."); return;
    }
    addEnrollment({ studentId, classId, status: "active" });
    setStudentId(""); setClassId(""); setShowForm(false);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }

  const unenrolledStudents = (classId
    ? students.filter((s) => !enrollments.some((e) => e.studentId === s.id && e.classId === classId))
    : students
  ).filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Enrollment</h1>
          <p className="text-slate-500 text-sm mt-1">{enrollments.length} enrollment{enrollments.length !== 1 ? "s" : ""} across {classes.length} class{classes.length !== 1 ? "es" : ""}</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.53 0.12 183)" }}>
          <UserPlus className="w-4 h-4" /> Enroll Student
        </button>
      </div>

      {saved && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3">Enrollment added.</p>}

      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-slate-700">Enroll Student in Class</h2>
            <button onClick={() => { setShowForm(false); setError(""); }} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400"><X className="w-4 h-4" /></button>
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Student</label>
              <select value={studentId} onChange={(e) => setStudentId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53_0.12_183)" } as React.CSSProperties}>
                <option value="">Select student…</option>
                {unenrolledStudents.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.email}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Class</label>
              <select value={classId} onChange={(e) => setClassId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53_0.12_183)" } as React.CSSProperties}>
                <option value="">Select class…</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.code} {c.year}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" className="px-6 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: "oklch(0.28 0.09 255)" }}>Enroll</button>
              <button type="button" onClick={() => { setShowForm(false); setError(""); }} className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student…"
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none" />
        </div>
        <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none">
          <option value="all">All Classes</option>
          {classes.map((c) => <option key={c.id} value={`${c.code} ${c.year}`}>{c.code} {c.year}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
              <th className="text-left px-5 py-3 font-semibold">Student</th>
              <th className="text-center px-4 py-3 font-semibold">Level</th>
              <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Class</th>
              <th className="text-center px-4 py-3 font-semibold">Program</th>
              <th className="text-right px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3.5">
                  <div className="font-medium text-slate-800">{r.studentName}</div>
                  <div className="text-xs text-slate-400 font-mono">{r.email}</div>
                </td>
                <td className="px-4 py-3.5 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${LEVEL_STYLE[r.level] ?? "bg-slate-100 text-slate-600"}`}>{r.level}</span>
                </td>
                <td className="px-4 py-3.5 text-center text-slate-600 hidden sm:table-cell">{r.classCode}</td>
                <td className="px-4 py-3.5 text-center text-slate-600">{r.courseLevel}</td>
                <td className="px-4 py-3.5 text-right">
                  <button onClick={() => deleteEnrollment(r.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400 text-sm">No enrollments match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
