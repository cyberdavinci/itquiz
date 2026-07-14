"use client";
import { useState } from "react";
import { Clock, CheckCircle, ChevronRight } from "lucide-react";

const QUEUE_INITIAL = [
  { id: 1, student: "Kwame Osei", initials: "KO", assignment: "HTML Forms Quiz", class: "Cohort 2025-B", type: "Short Answer", daysWaiting: 3 },
  { id: 2, student: "Amara Diallo", initials: "AD", assignment: "JavaScript Logic Quiz", class: "Cohort 2025-C", type: "Disputed Grade", daysWaiting: 2 },
  { id: 3, student: "Tolu Balogun", initials: "TB", assignment: "CSS Practical", class: "Cohort 2025-A", type: "Plagiarism Flag", daysWaiting: 1 },
  { id: 4, student: "Jamie Lee", initials: "JL", assignment: "Web Design Quiz", class: "Cohort 2025-A", type: "Short Answer", daysWaiting: 0 },
];

const TYPE_STYLE: Record<string, string> = {
  "Short Answer": "bg-purple-50 text-purple-700",
  "Disputed Grade": "bg-red-50 text-red-600",
  "Plagiarism Flag": "bg-orange-50 text-orange-700",
};

export default function ReviewerQueue() {
  const [queue, setQueue] = useState(QUEUE_INITIAL);
  const [resolved, setResolved] = useState<typeof QUEUE_INITIAL>([]);

  function resolve(id: number) {
    const item = queue.find(q => q.id === id);
    if (item) {
      setQueue(q => q.filter(i => i.id !== id));
      setResolved(r => [item, ...r]);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Review Queue</h1>
        <p className="text-slate-500 text-sm mt-1">{queue.length} awaiting review · sorted oldest-first</p>
      </div>

      {/* Queue */}
      <div className="space-y-3">
        {queue.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 py-14 flex flex-col items-center text-slate-400">
            <CheckCircle className="w-10 h-10 mb-3 text-green-300" />
            <p className="font-semibold">All caught up!</p>
            <p className="text-sm mt-1">No items in the review queue.</p>
          </div>
        )}
        {queue.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-slate-200 px-5 py-4 flex items-center gap-4 flex-wrap">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
              style={{ background: "oklch(0.28 0.09 255)" }}>
              {item.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-slate-800">{item.student}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${TYPE_STYLE[item.type]}`}>{item.type}</span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{item.assignment} · {item.class}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs font-medium text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                {item.daysWaiting > 0 ? `${item.daysWaiting} day${item.daysWaiting > 1 ? "s" : ""} waiting` : "Just submitted"}
              </span>
              <button onClick={() => resolve(item.id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                style={{ background: "oklch(0.53 0.12 183)" }}>
                Review <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Resolved */}
      {resolved.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <h2 className="font-semibold text-slate-700">Resolved this session ({resolved.length})</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {resolved.map((item) => (
              <div key={item.id} className="px-5 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 opacity-60"
                  style={{ background: "oklch(0.28 0.09 255)" }}>
                  {item.initials}
                </div>
                <span className="text-sm text-slate-600">{item.student} — {item.assignment}</span>
                <span className="ml-auto px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700">Resolved</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
