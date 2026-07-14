"use client";
import { useState } from "react";
import { Activity, Server, Database, Zap, Settings, Terminal, AlertTriangle } from "lucide-react";

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

interface LogEntry {
  level: "INFO" | "WARN" | "ERROR";
  message: string;
  time: string;
}

const navy = { backgroundColor: "oklch(0.28 0.09 255)" };

const seedFlags: FeatureFlag[] = [
  { id: "finance-gate",    name: "Finance Gate",            description: "Block certificate/transcript if fees outstanding", enabled: true  },
  { id: "progression",     name: "Progression Gate",        description: "Require Foundation before Certificate",            enabled: true  },
  { id: "cert-auto",       name: "Certificate Auto-Issue",  description: "Issue certs automatically on completion",          enabled: false },
  { id: "multi-quiz",      name: "Multiple Quiz Attempts",  description: "Allow students multiple quiz attempts",            enabled: true  },
  { id: "pwa-offline",     name: "PWA Offline Mode",        description: "Enable service worker caching",                   enabled: true  },
];

const logs: LogEntry[] = [
  { level: "INFO",  message: "User login: teacher@school.edu",                       time: "2 min ago"  },
  { level: "INFO",  message: "Certificate issued: cert-2025-148",                    time: "10 min ago" },
  { level: "WARN",  message: "Upload size limit hit: student 72, 18.2 MB",           time: "35 min ago" },
  { level: "INFO",  message: "Grade updated: submission-443 by teacher-12",           time: "1 hr ago"   },
  { level: "ERROR", message: "Email send failed: invoice to emma.asante@gmail.com",  time: "2 hrs ago"  },
  { level: "INFO",  message: "Quiz auto-graded: attempt-889, score 78%",             time: "3 hrs ago"  },
];

const envConfig = [
  { key: "NODE_ENV",       value: "production"    },
  { key: "DATABASE",       value: "Connected"     },
  { key: "STORAGE",        value: "Local Volume"  },
  { key: "MAX_UPLOAD_MB",  value: "50"            },
  { key: "PWA_ENABLED",    value: "true"          },
];

const logBadge: Record<LogEntry["level"], string> = {
  INFO:  "bg-blue-100 text-blue-700",
  WARN:  "bg-amber-100 text-amber-700",
  ERROR: "bg-red-100 text-red-700",
};

const logIcon: Record<LogEntry["level"], React.ReactNode> = {
  INFO:  <Activity className="w-3.5 h-3.5" />,
  WARN:  <AlertTriangle className="w-3.5 h-3.5" />,
  ERROR: <AlertTriangle className="w-3.5 h-3.5" />,
};

export default function DeveloperDashboard() {
  const [flags, setFlags] = useState<FeatureFlag[]>(seedFlags);

  const toggle = (id: string) =>
    setFlags((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
    );

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: "#F8FAFC" }}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg text-white" style={navy}>
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">System Health</h1>
            <p className="text-xs text-slate-400">Last checked 2 min ago</p>
          </div>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Activity className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* System status cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "API Server",    icon: <Activity className="w-5 h-5 text-slate-600" /> },
          { label: "Database",      icon: <Database className="w-5 h-5 text-slate-600" /> },
          { label: "File Storage",  icon: <Server className="w-5 h-5 text-slate-600" /> },
        ].map(({ label, icon }) => (
          <div key={label} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
            <div className="p-3 rounded-full bg-slate-100">{icon}</div>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                <span className="text-sm font-semibold text-green-700">Healthy</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Feature Flags */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" /> Feature Flags
        </h2>
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-left">
                <th className="px-4 py-3 font-medium">Flag</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Description</th>
                <th className="px-4 py-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {flags.map((flag) => (
                <tr key={flag.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800">{flag.name}</td>
                  <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">{flag.description}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggle(flag.id)}
                      aria-label={`Toggle ${flag.name}`}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                        flag.enabled ? "bg-green-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          flag.enabled ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Logs */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-500" /> Recent Logs
        </h2>
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-50">
          {logs.map((log, i) => (
            <div key={i} className="px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors">
              <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full mt-0.5 shrink-0 ${logBadge[log.level]}`}>
                {logIcon[log.level]} {log.level}
              </span>
              <span className="text-sm text-slate-700 flex-1">{log.message}</span>
              <span className="text-xs text-slate-400 shrink-0">{log.time}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Environment Config */}
      <section>
        <h2 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Settings className="w-4 h-4 text-slate-500" /> Environment Config
        </h2>
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-left">
                <th className="px-4 py-3 font-medium">Key</th>
                <th className="px-4 py-3 font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {envConfig.map((row) => (
                <tr key={row.key} className="border-b border-slate-50">
                  <td className="px-4 py-2.5 font-mono text-slate-600">{row.key}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-800">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
