"use client";
import { useState } from "react";
import { Terminal, RefreshCw } from "lucide-react";

const ALL_LOGS = [
  { id: 1, level: "INFO", message: "User login: teacher@edutrack.dev", time: "2 min ago" },
  { id: 2, level: "INFO", message: "Certificate issued: CERT-2025-0072", time: "10 min ago" },
  { id: 3, level: "WARN", message: "Upload size limit hit: student 72, 18.2 MB submitted", time: "35 min ago" },
  { id: 4, level: "INFO", message: "Grade updated: submission-443 by teacher-12 (65 → 78)", time: "1 hr ago" },
  { id: 5, level: "ERROR", message: "Email send failed: invoice to emma.asante@gmail.com", time: "2 hrs ago" },
  { id: 6, level: "INFO", message: "Quiz auto-graded: attempt-889, score 78%", time: "3 hrs ago" },
  { id: 7, level: "INFO", message: "New enrollment: sarah.mensah enrolled in Certificate", time: "4 hrs ago" },
  { id: 8, level: "WARN", message: "Slow query detected: /api/submissions — 1.8s response", time: "5 hrs ago" },
  { id: 9, level: "ERROR", message: "File storage write error: submission-501 — disk quota warning", time: "6 hrs ago" },
  { id: 10, level: "INFO", message: "Feature flag toggled: certificate-auto-issue set to false by admin-4", time: "8 hrs ago" },
  { id: 11, level: "INFO", message: "User created: dr.patel@edutrack.dev — role: teacher", time: "1 day ago" },
  { id: 12, level: "WARN", message: "Failed login attempt: unknown@gmail.com (3rd attempt)", time: "1 day ago" },
];

const LEVEL_STYLE: Record<string, string> = {
  INFO: "bg-blue-50 text-blue-700",
  WARN: "bg-amber-50 text-amber-700",
  ERROR: "bg-red-50 text-red-600",
};

export default function DeveloperLogs() {
  const [filter, setFilter] = useState("ALL");
  const filtered = filter === "ALL" ? ALL_LOGS : ALL_LOGS.filter(l => l.level === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>System Logs</h1>
          <p className="text-slate-500 text-sm mt-1">Last 24 hrs · {ALL_LOGS.filter(l => l.level === "ERROR").length} errors · {ALL_LOGS.filter(l => l.level === "WARN").length} warnings</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm border border-slate-200 text-slate-600 hover:bg-slate-50">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {["ALL", "INFO", "WARN", "ERROR"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Log list */}
      <div className="bg-slate-900 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-400" />
          <span className="text-slate-400 text-xs font-mono">system.log — {filtered.length} entries</span>
        </div>
        <div className="divide-y divide-slate-800">
          {filtered.map((log) => (
            <div key={log.id} className="px-4 py-2.5 flex items-start gap-3 font-mono text-xs">
              <span className={`shrink-0 mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${LEVEL_STYLE[log.level]}`}>{log.level}</span>
              <span className="text-slate-300 flex-1 leading-relaxed">{log.message}</span>
              <span className="text-slate-600 shrink-0 whitespace-nowrap">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
