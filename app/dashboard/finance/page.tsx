"use client";
import { useState } from "react";
import { DollarSign, AlertCircle, CheckCircle, Users, Clock } from "lucide-react";

type GateStatus = "Blocked" | "Warning" | "Active";
type Filter = "All" | "Outstanding" | "Cleared";

interface OutstandingRow {
  id: number;
  name: string;
  level: string;
  amount: string;
  days: number;
  gate: GateStatus;
  paid: boolean;
}

interface RecentPayment {
  name: string;
  level: string;
  amount: string;
  date: string;
}

const seed: OutstandingRow[] = [
  { id: 1, name: "Emma Asante",   level: "Foundation",  amount: "GHS 800",   days: 12, gate: "Blocked",  paid: false },
  { id: 2, name: "James Nkrumah", level: "Certificate", amount: "GHS 1,200", days: 8,  gate: "Warning",  paid: false },
  { id: 3, name: "Abena Mensah",  level: "Foundation",  amount: "GHS 800",   days: 5,  gate: "Warning",  paid: false },
  { id: 4, name: "Kofi Aidoo",    level: "Diploma",     amount: "GHS 1,500", days: 3,  gate: "Active",   paid: false },
  { id: 5, name: "Ama Boateng",   level: "Certificate", amount: "GHS 1,200", days: 1,  gate: "Active",   paid: false },
  { id: 6, name: "Yaw Darko",     level: "Foundation",  amount: "GHS 800",   days: 1,  gate: "Active",   paid: false },
];

const recentPayments: RecentPayment[] = [
  { name: "Sarah Mensah", level: "Certificate", amount: "GHS 1,200", date: "Jul 7, 2025" },
  { name: "Alex Chen",    level: "Foundation",  amount: "GHS 800",   date: "Jul 5, 2025" },
  { name: "Kwame Osei",   level: "Diploma",     amount: "GHS 1,500", date: "Jul 3, 2025" },
  { name: "Maya Singh",   level: "Foundation",  amount: "GHS 800",   date: "Jul 2, 2025" },
];

const navy = { backgroundColor: "oklch(0.28 0.09 255)" };
const teal = { backgroundColor: "oklch(0.53 0.12 183)" };

const gatePill: Record<GateStatus, string> = {
  Blocked: "bg-red-100 text-red-700",
  Warning: "bg-amber-100 text-amber-700",
  Active:  "bg-green-100 text-green-700",
};

const filters: Filter[] = ["All", "Outstanding", "Cleared"];

export default function FinanceDashboard() {
  const [filter, setFilter] = useState<Filter>("All");
  const [rows, setRows] = useState<OutstandingRow[]>(seed);

  const markPaid = (id: number) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, paid: true } : r)));

  const unpaid = rows.filter((r) => !r.paid);
  const paid   = rows.filter((r) => r.paid);

  const showOutstanding =
    filter === "All" || filter === "Outstanding";
  const showCleared =
    filter === "All" || filter === "Cleared";

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: "#F8FAFC" }}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg text-white" style={navy}>
            <DollarSign className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Finance Management</h1>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={
                filter === f
                  ? { ...navy, color: "#fff" }
                  : { color: "#475569" }
              }
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-full bg-slate-100">
            <Users className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Enrolled</p>
            <p className="text-2xl font-bold text-slate-800">148</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-full bg-green-50">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Cleared</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-slate-800">{142 + paid.length}</p>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Paid</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-full bg-red-50">
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Outstanding</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-slate-800">{unpaid.length}</p>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">Enrollment at risk</span>
            </div>
          </div>
        </div>
      </div>

      {/* Outstanding Payments */}
      {showOutstanding && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500" /> Outstanding Payments
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 text-left">
                    <th className="px-4 py-3 font-medium">Student Name</th>
                    <th className="px-4 py-3 font-medium">Level</th>
                    <th className="px-4 py-3 font-medium">Amount Due</th>
                    <th className="px-4 py-3 font-medium">Days Overdue</th>
                    <th className="px-4 py-3 font-medium">Gate Status</th>
                    <th className="px-4 py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {unpaid.map((row) => (
                    <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
                      <td className="px-4 py-3 text-slate-600">{row.level}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{row.amount}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-slate-600">
                          <Clock className="w-3.5 h-3.5" /> {row.days}d
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${gatePill[row.gate]}`}>
                          {row.gate}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => markPaid(row.id)}
                          className="text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-opacity hover:opacity-80"
                          style={teal}
                        >
                          Mark Paid
                        </button>
                      </td>
                    </tr>
                  ))}
                  {unpaid.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        All payments cleared!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Recent Payments */}
      {showCleared && (
        <section>
          <h2 className="text-lg font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" /> Recent Payments
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500 text-left">
                    <th className="px-4 py-3 font-medium">Student Name</th>
                    <th className="px-4 py-3 font-medium">Level</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {paid.map((r) => (
                    <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">{r.name}</td>
                      <td className="px-4 py-3 text-slate-600">{r.level}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{r.amount}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">Cleared</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">—</td>
                    </tr>
                  ))}
                  {recentPayments.map((r) => (
                    <tr key={r.name} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">{r.name}</td>
                      <td className="px-4 py-3 text-slate-600">{r.level}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{r.amount}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">Cleared</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{r.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
