"use client";
import { useState } from "react";
import { Zap, History } from "lucide-react";

type Flag = { id: number; name: string; desc: string; enabled: boolean; changedBy: string; changedAt: string };

const INITIAL_FLAGS: Flag[] = [
  { id: 1, name: "Finance Gate", desc: "Block certificates/transcripts if student has outstanding fees.", enabled: true, changedBy: "admin-4", changedAt: "Jul 5, 2025" },
  { id: 2, name: "Progression Gate", desc: "Require Foundation before Certificate, Certificate before Diploma.", enabled: true, changedBy: "dev-1", changedAt: "Jan 10, 2025" },
  { id: 3, name: "Certificate Auto-Issue", desc: "Issue certificates automatically when eligibility is met, skip Admin approval.", enabled: false, changedBy: "admin-4", changedAt: "Jul 8, 2025" },
  { id: 4, name: "Multiple Quiz Attempts", desc: "Allow students to re-attempt quizzes (configurable per assignment).", enabled: true, changedBy: "dev-1", changedAt: "Mar 1, 2025" },
  { id: 5, name: "PWA Offline Mode", desc: "Enable service worker caching for offline grades and certificates.", enabled: true, changedBy: "dev-1", changedAt: "Jan 10, 2025" },
  { id: 6, name: "Plagiarism Scan", desc: "Auto-flag practical submissions for plagiarism before grading.", enabled: false, changedBy: "dev-1", changedAt: "Jun 1, 2025" },
  { id: 7, name: "Grade Audit Trail", desc: "Log every grade change with who changed it and previous value.", enabled: true, changedBy: "dev-1", changedAt: "Jan 10, 2025" },
];

export default function DeveloperFlags() {
  const [flags, setFlags] = useState<Flag[]>(INITIAL_FLAGS);

  function toggle(id: number) {
    setFlags(fs => fs.map(f => f.id === id ? { ...f, enabled: !f.enabled, changedBy: "dev-1", changedAt: "Just now" } : f));
  }

  const enabled = flags.filter(f => f.enabled).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Feature Flags</h1>
        <p className="text-slate-500 text-sm mt-1">{enabled} of {flags.length} flags enabled</p>
      </div>

      <div className="space-y-3">
        {flags.map((flag) => (
          <div key={flag.id} className={`bg-white rounded-xl border transition-colors ${flag.enabled ? "border-teal-200" : "border-slate-200"}`}>
            <div className="px-5 py-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${flag.enabled ? "bg-teal-50" : "bg-slate-100"}`}>
                  <Zap className={`w-4 h-4 ${flag.enabled ? "text-teal-600" : "text-slate-400"}`} />
                </div>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{flag.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{flag.desc}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                    <History className="w-3 h-3" /> Last changed by {flag.changedBy} · {flag.changedAt}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-xs font-bold ${flag.enabled ? "text-teal-600" : "text-slate-400"}`}>
                  {flag.enabled ? "ON" : "OFF"}
                </span>
                <button onClick={() => toggle(flag.id)}
                  className="relative w-11 h-6 rounded-full transition-colors"
                  style={{ background: flag.enabled ? "oklch(0.53 0.12 183)" : "#cbd5e1" }}>
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${flag.enabled ? "translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
