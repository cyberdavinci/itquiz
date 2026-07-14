"use client";

import { useMemo, useState } from "react";
import { Clock, Plus, Trash2, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { useDataStore } from "@/lib/data";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function AdminTimetable() {
  const { classes, modules, rooms, users, timetable, addTimetable, deleteTimetable } = useDataStore();
  const teachers = users.filter((u) => u.roles.includes("teacher"));

  const [classId, setClassId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("11:00");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedClass = classes.find((c) => c.id === classId);
  const availableModules = selectedClass
    ? modules.filter((m) => selectedClass.moduleIds.includes(m.id))
    : [];

  const filtered = useMemo(() => {
    return timetable.slice().sort((a, b) => {
      if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
      return a.startTime.localeCompare(b.startTime);
    });
  }, [timetable]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!classId || !moduleId || !teacherId || !roomId || !effectiveFrom) {
      setError("Class, module, teacher, room and effective-from date are required.");
      return;
    }
    setSaving(true);
    try {
      await addTimetable({
        classId,
        moduleId,
        teacherId,
        roomId,
        dayOfWeek,
        startTime,
        endTime,
        recurring: true,
        effectiveFrom,
        effectiveTo: effectiveTo || undefined,
        status: "active",
      });
      toast.success("Timetable session added");
      setModuleId(""); setTeacherId(""); setRoomId(""); setStartTime("09:00"); setEndTime("11:00");
    } catch (err: any) {
      setError(err?.message ?? "Failed to add session");
    } finally {
      setSaving(false);
    }
  }

  const sessionsByDay = useMemo(() => {
    const map: Record<string, typeof timetable> = {};
    DAYS.forEach((_, i) => (map[i] = []));
    filtered.forEach((s) => {
      if (!map[s.dayOfWeek]) map[s.dayOfWeek] = [];
      map[s.dayOfWeek].push(s);
    });
    return map;
  }, [filtered]);

  function positionPct(time: string) {
    const [h, m] = time.split(":").map(Number);
    const minutes = (h - 7) * 60 + m;
    const total = 14 * 60;
    return (minutes / total) * 100;
  }

  function durationPct(start: string, end: string) {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    const startMin = (sh - 7) * 60 + sm;
    const endMin = (eh - 7) * 60 + em;
    return ((endMin - startMin) / (14 * 60)) * 100;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Timetable</h1>
        <p className="text-slate-500 text-sm mt-1">{timetable.length} scheduled session{timetable.length !== 1 ? "s" : ""}</p>
      </div>

      {/* Create form */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-500" /> Schedule Session
        </h2>
        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Class</label>
            <select value={classId} onChange={(e) => { setClassId(e.target.value); setModuleId(""); }}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
              <option value="">Select class…</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.code} {c.year}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Module</label>
            <select value={moduleId} onChange={(e) => setModuleId(e.target.value)} disabled={!classId}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none disabled:opacity-50">
              <option value="">{classId ? "Select module…" : "Select class first"}</option>
              {availableModules.map((m) => <option key={m.id} value={m.id}>{m.code} — {m.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Teacher</label>
            <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
              <option value="">Select teacher…</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Room</label>
            <select value={roomId} onChange={(e) => setRoomId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
              <option value="">Select room…</option>
              {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Day</label>
            <select value={dayOfWeek} onChange={(e) => setDayOfWeek(parseInt(e.target.value))}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none">
              {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Start Time</label>
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">End Time</label>
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Effective From</label>
            <input type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Effective To <span className="normal-case font-normal text-slate-400">(optional)</span></label>
            <input type="date" value={effectiveTo} onChange={(e) => setEffectiveTo(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
          </div>
          <div className="lg:col-span-4 flex items-end">
            <button type="submit" disabled={saving}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "oklch(0.28 0.09 255)" }}>
              {saving ? "Saving…" : "Add Session"}
            </button>
          </div>
        </form>
      </div>

      {/* Weekly view */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-700">Weekly Timetable</span>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {DAYS.map((day, di) => {
            const sessions = sessionsByDay[di];
            return (
              <div key={day} className="border border-slate-200 rounded-xl p-4">
                <h3 className="text-sm font-bold text-slate-700 mb-3">{day}</h3>
                <div className="space-y-2">
                  {sessions.length === 0 && <p className="text-xs text-slate-400">No sessions</p>}
                  {sessions.map((s) => (
                    <div key={s.id} className="rounded-lg border border-indigo-100 bg-indigo-50 p-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-indigo-900">{s.moduleCode ?? s.moduleId}</span>
                        <button onClick={() => deleteTimetable(s.id)} className="p-1 rounded hover:bg-red-100 text-red-500">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="mt-1 text-indigo-700 flex items-center gap-2 flex-wrap">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {s.startTime}–{s.endTime}</span>
                        <span>{s.roomName ?? s.roomId}</span>
                      </div>
                      <div className="text-[10px] text-indigo-600 mt-0.5">{s.teacherName ?? s.teacherId} · {s.classCode ?? s.classId}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
