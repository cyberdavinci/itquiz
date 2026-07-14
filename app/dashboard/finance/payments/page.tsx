"use client";
import { useState } from "react";
import { Search, CheckCircle, AlertCircle } from "lucide-react";

const ALL_PAYMENTS = [
  { id: 1, student: "Emma Asante", level: "Foundation", amount: "GHS 800", daysOverdue: 12, gate: "blocked", cleared: false },
  { id: 2, student: "James Nkrumah", level: "Certificate", amount: "GHS 1,200", daysOverdue: 8, gate: "warning", cleared: false },
  { id: 3, student: "Abena Mensah", level: "Foundation", amount: "GHS 800", daysOverdue: 5, gate: "warning", cleared: false },
  { id: 4, student: "Kofi Aidoo", level: "Diploma", amount: "GHS 1,500", daysOverdue: 3, gate: "active", cleared: false },
  { id: 5, student: "Ama Boateng", level: "Certificate", amount: "GHS 1,200", daysOverdue: 1, gate: "active", cleared: false },
  { id: 6, student: "Yaw Darko", level: "Foundation", amount: "GHS 800", daysOverdue: 1, gate: "active", cleared: false },
  { id: 7, student: "Sarah Mensah", level: "Certificate", amount: "GHS 1,200", daysOverdue: 0, gate: "active", cleared: true, clearedDate: "Jul 7, 2025" },
  { id: 8, student: "Alex Chen", level: "Foundation", amount: "GHS 800", daysOverdue: 0, gate: "active", cleared: true, clearedDate: "Jul 5, 2025" },
  { id: 9, student: "Kwame Osei", level: "Diploma", amount: "GHS 1,500", daysOverdue: 0, gate: "active", cleared: true, clearedDate: "Jul 3, 2025" },
  { id: 10, student: "Maya Singh", level: "Foundation", amount: "GHS 800", daysOverdue: 0, gate: "active", cleared: true, clearedDate: "Jul 2, 2025" },
];

const GATE_STYLE: Record<string, string> = {
  blocked: "bg-red-100 text-red-700",
  warning: "bg-amber-100 text-amber-700",
  active: "bg-green-100 text-green-700",
};

export default function FinancePayments() {
  const [payments, setPayments] = useState(ALL_PAYMENTS);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"outstanding" | "cleared">("outstanding");

  function markPaid(id: number) {
    setPayments((ps) => ps.map((p) => p.id === id
      ? { ...p, cleared: true, daysOverdue: 0, gate: "active", clearedDate: "Today" }
      : p));
  }

  const filtered = payments.filter((p) => {
    const matchSearch = p.student.toLowerCase().includes(search.toLowerCase());
    const matchTab = tab === "outstanding" ? !p.cleared : p.cleared;
    return matchSearch && matchTab;
  });

  const outstandingCount = payments.filter(p => !p.cleared).length;
  const clearedCount = payments.filter(p => p.cleared).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Payment Records</h1>
        <p className="text-slate-500 text-sm mt-1">{outstandingCount} outstanding · {clearedCount} cleared</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student…"
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none" />
        </div>
        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
          {(["outstanding", "cleared"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-all ${tab === t ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              {t} {t === "outstanding" ? `(${outstandingCount})` : `(${clearedCount})`}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
              <th className="text-left px-5 py-3 font-semibold">Student</th>
              <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Level</th>
              <th className="text-center px-4 py-3 font-semibold">Amount</th>
              {tab === "outstanding" && <th className="text-center px-4 py-3 font-semibold">Overdue</th>}
              {tab === "outstanding" && <th className="text-center px-4 py-3 font-semibold">Gate</th>}
              {tab === "cleared" && <th className="text-center px-4 py-3 font-semibold">Cleared</th>}
              {tab === "outstanding" && <th className="px-4 py-3"></th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    {p.cleared
                      ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      : <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />}
                    <span className="font-medium text-slate-800">{p.student}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-center text-slate-500 hidden sm:table-cell">{p.level}</td>
                <td className="px-4 py-3.5 text-center font-semibold text-slate-700">{p.amount}</td>
                {tab === "outstanding" && (
                  <td className="px-4 py-3.5 text-center text-slate-500">{p.daysOverdue > 0 ? `${p.daysOverdue} days` : "Today"}</td>
                )}
                {tab === "outstanding" && (
                  <td className="px-4 py-3.5 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${GATE_STYLE[p.gate]}`}>{p.gate}</span>
                  </td>
                )}
                {tab === "cleared" && (
                  <td className="px-4 py-3.5 text-center text-slate-400">{(p as {clearedDate?: string}).clearedDate ?? "—"}</td>
                )}
                {tab === "outstanding" && (
                  <td className="px-4 py-3.5">
                    <button onClick={() => markPaid(p.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                      style={{ background: "oklch(0.53 0.12 183)" }}>
                      Mark Paid
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400 text-sm">No records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
