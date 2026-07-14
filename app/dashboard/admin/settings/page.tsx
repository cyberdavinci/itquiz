"use client";
import { useState } from "react";
import { Save, Settings } from "lucide-react";

export default function AdminSettings() {
  const [institutionName, setInstitutionName] = useState("EduTrack IT Institute");
  const [requireProg, setRequireProg] = useState(true);
  const [financeGate, setFinanceGate] = useState(true);
  const [autoIssueCerts, setAutoIssueCerts] = useState(false);
  const [maxUploadMb, setMaxUploadMb] = useState("50");
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
    <button onClick={onChange}
      className="relative w-11 h-6 rounded-full transition-colors shrink-0"
      style={{ background: value ? "oklch(0.53 0.12 183)" : "#cbd5e1" }}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${value ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Institution Settings</h1>
          <p className="text-slate-500 text-sm mt-1">Configure platform-wide academic and operational policies</p>
        </div>
        <button onClick={save}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all"
          style={{ background: saved ? "oklch(0.52 0.14 148)" : "oklch(0.53 0.12 183)" }}>
          <Save className="w-4 h-4" /> {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {/* Institution */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
          <Settings className="w-4 h-4 text-slate-400" />
          <h2 className="font-semibold text-slate-700">Institution Info</h2>
        </div>
        <div className="px-5 py-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Institution Name</label>
            <input value={institutionName} onChange={(e) => setInstitutionName(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Max Upload Size (MB)</label>
            <input type="number" value={maxUploadMb} onChange={(e) => setMaxUploadMb(e.target.value)}
              className="w-32 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
        </div>
      </div>

      {/* Academic policies */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700">Academic Policies</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            {
              label: "Progression Gate",
              desc: "Require students to complete Foundation before Certificate, and Certificate before Diploma.",
              value: requireProg, toggle: () => setRequireProg(v => !v),
            },
            {
              label: "Finance Gate for Certificates",
              desc: "Withhold certificates and transcripts if the student has outstanding fees.",
              value: financeGate, toggle: () => setFinanceGate(v => !v),
            },
            {
              label: "Auto-Issue Certificates",
              desc: "Automatically issue certificates when eligibility is met, without Admin approval step.",
              value: autoIssueCerts, toggle: () => setAutoIssueCerts(v => !v),
            },
          ].map((s) => (
            <div key={s.label} className="px-5 py-4 flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-slate-800 text-sm">{s.label}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{s.desc}</p>
              </div>
              <Toggle value={s.value} onChange={s.toggle} />
            </div>
          ))}
        </div>
      </div>

      {/* Levels config */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700">Academic Levels</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { level: "Foundation", prereq: "None", courses: 6, passMark: "60%" },
            { level: "Certificate", prereq: "Foundation", courses: 8, passMark: "60%" },
            { level: "Diploma", prereq: "Certificate", courses: 10, passMark: "65%" },
          ].map((l) => (
            <div key={l.level} className="px-5 py-4 flex items-center justify-between text-sm">
              <div>
                <p className="font-semibold text-slate-800">{l.level}</p>
                <p className="text-xs text-slate-400 mt-0.5">Prerequisite: {l.prereq} · {l.courses} courses · Pass mark: {l.passMark}</p>
              </div>
              <button className="text-xs text-teal-600 hover:underline font-medium">Edit</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
