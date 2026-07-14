"use client";
import { useState } from "react";
import { BookOpen, Plus, Trash2, Clock } from "lucide-react";
import { useDataStore, Course } from "@/lib/data";

type Level = Course["level"];
const LEVELS: Level[] = ["Foundation", "Certificate", "Diploma", "Standalone"];

const LEVEL_STYLE: Record<Level, string> = {
  Foundation:  "bg-blue-50 text-blue-700",
  Certificate: "bg-teal-50 text-teal-700",
  Diploma:     "bg-indigo-50 text-indigo-700",
  Standalone:  "bg-purple-50 text-purple-700",
};

const BLANK = { code: "", title: "", level: "Foundation" as Level, durationMonths: 6 };

export default function AdminCourses() {
  const { courses, addCourse, deleteCourse } = useDataStore();
  const [form, setForm] = useState({ ...BLANK });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function set(k: string, v: string | number) { setForm((f) => ({ ...f, [k]: v })); }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) { setError("Code and title are required."); return; }
    addCourse({ code: form.code.trim().toUpperCase(), title: form.title.trim(), level: form.level, durationMonths: Number(form.durationMonths) });
    setForm({ ...BLANK }); setError("");
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Courses</h1>
        <p className="text-slate-500 text-sm mt-1">{courses.length} courses · Top-level programmes (e.g. Diploma in IT)</p>
      </div>

      {/* Add form */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-500" /> Add New Course
        </h2>
        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
        {saved && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4">Course added.</p>}
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Code</label>
            <input value={form.code} onChange={(e) => set("code", e.target.value)}
              placeholder="e.g. DIT, CIT, CSEC"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Level</label>
            <select value={form.level} onChange={(e) => set("level", e.target.value as Level)}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Full Title</label>
            <input value={form.title} onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Diploma in Information Technology"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Duration (months)</label>
            <input type="number" value={form.durationMonths} onChange={(e) => set("durationMonths", e.target.value)}
              min={1} max={36}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
          <div className="flex items-end">
            <button type="submit"
              className="w-full px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
              style={{ background: "oklch(0.53 0.12 183)" }}>
              <Plus className="w-4 h-4" /> Add Course
            </button>
          </div>
        </form>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-700">All Courses</span>
        </div>
        <div className="divide-y divide-slate-100">
          {courses.map((c) => (
            <div key={c.id} className="px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm text-white shrink-0"
                  style={{ background: "oklch(0.28 0.09 255)" }}>{c.code}</div>
                <div>
                  <p className="font-semibold text-slate-800">{c.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LEVEL_STYLE[c.level]}`}>{c.level}</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {c.durationMonths} months</span>
                  </div>
                </div>
              </div>
              <button onClick={() => deleteCourse(c.id)}
                className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
