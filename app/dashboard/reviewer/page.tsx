"use client";
import { ClipboardList, Clock, CheckCircle, AlertTriangle, ChevronRight, User } from "lucide-react";

// ── types ──────────────────────────────────────────────────────────────────
type QueueItem = { name: string; initials: string; assignment: string; className: string; type: "Short Answer" | "Disputed Grade" | "Plagiarism Flag"; days: string };
type CompletedItem = { name: string; assignment: string; result: string; time: string };

// ── static data ────────────────────────────────────────────────────────────
const queue: QueueItem[] = [
  { name: "Kwame Osei", initials: "KO", assignment: "HTML Forms Quiz", className: "Web Foundations", type: "Short Answer", days: "3 days" },
  { name: "Amara Diallo", initials: "AD", assignment: "JavaScript Logic Quiz", className: "JS Essentials", type: "Disputed Grade", days: "2 days" },
  { name: "Tolu Balogun", initials: "TB", assignment: "CSS Practical", className: "UI Design", type: "Plagiarism Flag", days: "1 day" },
  { name: "Jamie Lee", initials: "JL", assignment: "Web Design Quiz", className: "Design Principles", type: "Short Answer", days: "5 hrs" },
];

const completed: CompletedItem[] = [
  { name: "Alex Chen", assignment: "CSS Grid Short Answer", result: "Score: 14/20", time: "2 hrs ago" },
  { name: "Maya Singh", assignment: "HTML Quiz", result: "Score: 18/20", time: "4 hrs ago" },
  { name: "Sam Acheampong", assignment: "JS Practical", result: "Grade Confirmed", time: "6 hrs ago" },
];

const typeBadge: Record<QueueItem["type"], string> = {
  "Short Answer": "bg-purple-100 text-purple-700",
  "Disputed Grade": "bg-red-100 text-red-700",
  "Plagiarism Flag": "bg-orange-100 text-orange-700",
};

const queueStats = [
  { label: "Awaiting Review", value: "4", icon: ClipboardList },
  { label: "Avg. Wait Time", value: "2.1 days", icon: Clock },
  { label: "Reviewed Today", value: "3", icon: CheckCircle },
];

export default function ReviewerDashboard() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold" style={{ color: "oklch(0.28 0.09 255)" }}>
            Review Queue
          </h1>
          <span className="bg-teal-100 text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full">
            4 items pending
          </span>
        </div>
        <AlertTriangle size={20} className="text-amber-400" />
      </div>

      {/* Queue Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {queueStats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-slate-100">
                <Icon size={17} className="text-slate-500" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-800">{s.value}</p>
                <p className="text-xs text-slate-400">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Review Queue List */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4 flex items-center gap-2">
          <ClipboardList size={15} className="text-slate-500" /> Review Queue
          <span className="ml-auto text-xs font-normal text-slate-400 normal-case">Oldest first</span>
        </h2>
        <div className="space-y-3">
          {queue.map((item) => (
            <div key={item.name + item.assignment} className="flex items-center gap-4 p-3 border border-slate-100 rounded-xl hover:border-slate-200 transition-colors">
              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                style={{ background: "oklch(0.53 0.12 183)" }}
              >
                {item.initials}
              </div>
              {/* Info */}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                <p className="text-xs text-slate-500 truncate">{item.assignment} · {item.className}</p>
              </div>
              {/* Badges */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[item.type]}`}>
                  {item.type}
                </span>
                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Clock size={11} /> {item.days}
                </span>
                <button
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white"
                  style={{ background: "oklch(0.53 0.12 183)" }}
                >
                  Review <ChevronRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Completed Today */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4 flex items-center gap-2">
          <CheckCircle size={15} className="text-teal-500" /> Completed Today
        </h2>
        <ul className="divide-y divide-slate-100">
          {completed.map((c, i) => (
            <li key={i} className="flex items-center justify-between py-3 gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <User size={13} className="text-slate-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-400 truncate">{c.assignment}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">{c.result}</span>
                <span className="text-xs text-slate-400">{c.time}</span>
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Resolved</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
