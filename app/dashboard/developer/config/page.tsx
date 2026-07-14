"use client";
import { Save, ShieldCheck } from "lucide-react";
import { useState } from "react";

const ENV = [
  { key: "NODE_ENV", value: "production", editable: false },
  { key: "DATABASE_URL", value: "postgres://***:***@db.host:5432/edutrack", editable: false },
  { key: "STORAGE_DRIVER", value: "local", editable: false },
  { key: "MAX_UPLOAD_MB", value: "50", editable: true },
  { key: "PWA_ENABLED", value: "true", editable: false },
  { key: "ALLOWED_FILE_TYPES", value: "html,css,js,txt,md,json", editable: true },
  { key: "SESSION_TIMEOUT_HOURS", value: "8", editable: true },
  { key: "SMTP_HOST", value: "smtp.resend.com", editable: false },
];

export default function DeveloperConfig() {
  const [saved, setSaved] = useState(false);
  function save() { setSaved(true); setTimeout(() => setSaved(false), 2000); }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Configuration</h1>
          <p className="text-slate-500 text-sm mt-1">Environment variables and runtime settings</p>
        </div>
        <button onClick={save}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: saved ? "oklch(0.52 0.14 148)" : "oklch(0.53 0.12 183)" }}>
          <Save className="w-4 h-4" />{saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3.5 flex items-center gap-3 text-sm text-amber-800">
        <ShieldCheck className="w-4 h-4 shrink-0 text-amber-600" />
        Sensitive values are masked. Editable fields affect runtime behaviour — changes require redeploy in production.
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Environment Variables</p>
        </div>
        <div className="divide-y divide-slate-100">
          {ENV.map((e) => (
            <div key={e.key} className="px-5 py-3.5 flex items-center gap-4">
              <code className="text-xs font-mono font-bold text-slate-600 w-52 shrink-0">{e.key}</code>
              {e.editable
                ? <input defaultValue={e.value}
                    className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-2"
                    style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
                : <span className="flex-1 text-xs font-mono text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">{e.value}</span>
              }
              {!e.editable && (
                <span className="text-xs text-slate-400 font-medium shrink-0">read-only</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
