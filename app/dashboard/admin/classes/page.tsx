"use client";
import { useState } from "react";
import { School, Plus, Trash2, Users, Calendar, Building2, ChevronDown, ChevronUp } from "lucide-react";
import { useDataStore } from "@/lib/data";

const BLANK = { code: "", year: "", courseId: "", roomId: "", teacherId: "", moduleIds: [] as string[], studentCount: "", startDate: "", endDate: "" };

const LEVEL_STYLE: Record<string, string> = {
  Foundation: "bg-blue-50 text-blue-700", Certificate: "bg-teal-50 text-teal-700",
  Diploma: "bg-indigo-50 text-indigo-700", Standalone: "bg-purple-50 text-purple-700",
};
const STATUS_STYLE: Record<string, string> = {
  active: "bg-green-50 text-green-700", completed: "bg-slate-100 text-slate-500", upcoming: "bg-amber-50 text-amber-700",
};

export default function AdminClasses() {
  const { classes, courses, modules, rooms, users, addClass, deleteClass } = useDataStore();
  const teachers = users.filter((u) => u.roles.includes("teacher"));
  const [form, setForm] = useState({ ...BLANK });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  function setF(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  function toggleModule(id: string) {
    setForm((f) => ({
      ...f,
      moduleIds: f.moduleIds.includes(id) ? f.moduleIds.filter((x) => x !== id) : [...f.moduleIds, id],
    }));
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.code.trim() || !form.year.trim() || !form.courseId || !form.roomId || !form.teacherId) {
      setError("Code, year, course, room and teacher are all required."); return;
    }
    if (form.moduleIds.length === 0) { setError("Select at least one module."); return; }
    addClass({
      code: form.code.trim().toUpperCase(), year: form.year.trim(), courseId: form.courseId,
      roomId: form.roomId, teacherId: form.teacherId,
      moduleIds: form.moduleIds, studentCount: parseInt(form.studentCount) || 0,
      startDate: form.startDate, endDate: form.endDate, status: "upcoming",
    });
    setForm({ ...BLANK }); setError(""); setShowForm(false);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Classes</h1>
          <p className="text-slate-500 text-sm mt-1">{classes.length} classes · e.g. DIT 1 2025–2026</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.53 0.12 183)" }}>
          <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "New Class"}
        </button>
      </div>

      {saved && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3">Class created successfully.</p>}

      {/* Create form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-700 mb-5">Create New Class</h2>
          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Class Code</label>
                <input value={form.code} onChange={(e) => setF("code", e.target.value)}
                  placeholder="e.g. DIT 1, CIT 2, FIT 1"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Year</label>
                <input value={form.year} onChange={(e) => setF("year", e.target.value)}
                  placeholder="e.g. 2025 or 2025-2026"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Course</label>
                <select value={form.courseId} onChange={(e) => setF("courseId", e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
                  <option value="">Select course…</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Room</label>
                <select value={form.roomId} onChange={(e) => setF("roomId", e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
                  <option value="">Select room…</option>
                  {rooms.map((r) => <option key={r.id} value={r.id}>{r.name} (cap. {r.capacity})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Teacher</label>
                <select value={form.teacherId} onChange={(e) => setF("teacherId", e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
                  <option value="">Select teacher…</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Start Date</label>
                <input type="date" value={form.startDate} onChange={(e) => setF("startDate", e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">End Date</label>
                <input type="date" value={form.endDate} onChange={(e) => setF("endDate", e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              </div>
            </div>

            {/* Module selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Modules for this class <span className="normal-case font-normal">(select all that apply)</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {modules.map((m) => {
                  const checked = form.moduleIds.includes(m.id);
                  return (
                    <button key={m.id} type="button" onClick={() => toggleModule(m.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all text-sm ${
                        checked ? "border-teal-400 bg-teal-50 text-teal-700 font-semibold"
                                : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                      <div className={`w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center ${checked ? "border-teal-500 bg-teal-500" : "border-slate-300"}`}>
                        {checked && <span className="text-white text-[10px] font-black">✓</span>}
                      </div>
                      <span className="text-xs font-mono font-bold">{m.code}</span>
                      <span className="truncate text-xs">{m.title}</span>
                    </button>
                  );
                })}
              </div>
              {form.moduleIds.length > 0 && (
                <p className="text-xs text-teal-600 mt-2 font-medium">{form.moduleIds.length} module{form.moduleIds.length > 1 ? "s" : ""} selected</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit"
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: "oklch(0.28 0.09 255)" }}>
                Create Class
              </button>
              <button type="button" onClick={() => { setShowForm(false); setError(""); }}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Class list */}
      <div className="space-y-3">
        {classes.map((cls) => {
          const course = courses.find((c) => c.id === cls.courseId);
          const room = rooms.find((r) => r.id === cls.roomId);
          const clsModules = modules.filter((m) => cls.moduleIds.includes(m.id));
          const isOpen = expanded === cls.id;
          return (
            <div key={cls.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-bold text-white text-sm leading-tight text-center"
                    style={{ background: "oklch(0.28 0.09 255)" }}>
                    {cls.code.split(" ")[0]}<br/>{cls.code.split(" ")[1]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-800">{cls.code} {cls.year}</h3>
                      {course && <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEVEL_STYLE[course.level]}`}>{course.level}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLE[cls.status]}`}>{cls.status}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                      {course && <span>{course.title}</span>}
                      {room && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{room.name}</span>}
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{cls.studentCount} students</span>
                      {cls.startDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{cls.startDate}{cls.endDate ? ` – ${cls.endDate}` : ""}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setExpanded(isOpen ? null : cls.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  <button onClick={() => deleteClass(cls.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {isOpen && (
                <div className="px-5 py-4 border-t border-slate-100 bg-slate-50">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">Modules ({clsModules.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {clsModules.map((m) => (
                      <span key={m.id} className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700">
                        <span className="font-mono font-bold text-indigo-600 mr-1.5">{m.code}</span>{m.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {classes.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 py-14 flex flex-col items-center text-slate-400">
            <School className="w-10 h-10 mb-3 text-slate-300" />
            <p className="font-medium">No classes yet</p>
            <p className="text-sm mt-1">Click "New Class" to create the first one.</p>
          </div>
        )}
      </div>
    </div>
  );
}
