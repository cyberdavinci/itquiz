"use client";

import { useMemo } from "react";
import { Clock, CalendarDays, BookOpen, Users } from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { useDataStore } from "@/lib/data";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TeacherTimetable() {
  const authUser = useAuthStore((s) => s.user);
  const { timetable } = useDataStore();

  const sessions = useMemo(() => {
    return timetable
      .filter((s) => s.teacherId === authUser?.id)
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime));
  }, [timetable, authUser?.id]);

  const sessionsByDay = useMemo(() => {
    const map: Record<number, typeof sessions> = {};
    DAYS.forEach((_, i) => (map[i] = []));
    sessions.forEach((s) => {
      if (!map[s.dayOfWeek]) map[s.dayOfWeek] = [];
      map[s.dayOfWeek].push(s);
    });
    return map;
  }, [sessions]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>My Teaching Schedule</h1>
        <p className="text-slate-500 text-sm mt-1">{sessions.length} session{sessions.length !== 1 ? "s" : ""} this week</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-700">Weekly Schedule</span>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {DAYS.map((day, di) => {
            const daySessions = sessionsByDay[di];
            return (
              <div key={day} className="border border-slate-200 rounded-xl p-4">
                <h3 className="text-sm font-bold text-slate-700 mb-3">{day}</h3>
                <div className="space-y-2">
                  {daySessions.length === 0 && <p className="text-xs text-slate-400">No classes</p>}
                  {daySessions.map((s) => (
                    <div key={s.id} className="rounded-lg border border-indigo-100 bg-indigo-50 p-2.5 text-xs">
                      <div className="font-semibold text-indigo-900 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> {s.moduleCode ?? s.moduleId}
                      </div>
                      <div className="mt-1 text-indigo-700 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {s.startTime}–{s.endTime}
                      </div>
                      <div className="text-[10px] text-indigo-600 mt-0.5 flex items-center gap-1">
                        <Users className="w-3 h-3" /> {s.classCode ?? s.classId} · {s.roomName ?? s.roomId}
                      </div>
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
