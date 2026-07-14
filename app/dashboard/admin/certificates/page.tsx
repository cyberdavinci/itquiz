"use client";
import { useState } from "react";
import { Award, ExternalLink, Plus, Loader2, X } from "lucide-react";
import Link from "next/link";
import { mutate } from "swr";
import { useCertificates, useUsers } from "@/lib/api-hooks";

const LEVEL_STYLE: Record<string, string> = {
  Foundation: "bg-blue-50 text-blue-700",
  Certificate: "bg-teal-50 text-teal-700",
  Diploma: "bg-indigo-50 text-indigo-700",
};

export default function AdminCertificates() {
  const { data: certsData, isLoading: certsLoading } = useCertificates();
  const { data: usersData } = useUsers();

  const certificates = certsData?.certificates ?? [];
  const users = usersData?.users ?? [];

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ studentId: "", studentName: "", level: "Foundation", program: "" });
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setProcessing(true);

    const student = users.find((u) => u.id === form.studentId);
    if (!student) {
      setError("Select a student.");
      setProcessing(false);
      return;
    }

    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: form.studentId,
          studentName: form.studentName || student.name,
          level: form.level,
          program: form.program,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to issue certificate");
      mutate("/api/certificates");
      setShowForm(false);
      setForm({ studentId: "", studentName: "", level: "Foundation", program: "" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setProcessing(false);
    }
  }

  if (certsLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Certificate Management</h1>
          <p className="text-slate-500 text-sm mt-1">{certificates.length} issued certificates</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.53 0.12 183)" }}>
          <Plus className="w-4 h-4" /> Issue Certificate
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-700">Issue New Certificate</h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white" required>
              <option value="">Select student</option>
              {users.filter((u) => u.roles.includes("student")).map((u) => (
                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
              ))}
            </select>
            <input value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })}
              placeholder="Student name override (optional)" className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm" />
            <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}
              className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white">
              <option value="Foundation">Foundation</option>
              <option value="Certificate">Certificate</option>
              <option value="Diploma">Diploma</option>
            </select>
            <input value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}
              placeholder="Program (e.g. Web Development)" className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm" required />
            <button type="submit" disabled={processing}
              className="sm:col-span-2 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "oklch(0.28 0.09 255)" }}>
              {processing ? "Issuing…" : "Issue Certificate"}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
          <Award className="w-4 h-4 text-teal-500" />
          <h2 className="font-semibold text-slate-700">Issued Certificates ({certificates.length})</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
              <th className="text-left px-5 py-3 font-semibold">Student</th>
              <th className="text-center px-4 py-3 font-semibold">Level</th>
              <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Cert ID</th>
              <th className="text-center px-4 py-3 font-semibold hidden md:table-cell">Issued</th>
              <th className="text-center px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {certificates.map((c) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3.5 font-medium text-slate-800">{c.studentName}</td>
                <td className="px-4 py-3.5 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${LEVEL_STYLE[c.level] ?? "bg-slate-100 text-slate-700"}`}>{c.level}</span>
                </td>
                <td className="px-4 py-3.5 text-center font-mono text-xs text-slate-500 hidden sm:table-cell">{c.id}</td>
                <td className="px-4 py-3.5 text-center text-slate-400 hidden md:table-cell">{c.issuedAt}</td>
                <td className="px-4 py-3.5 text-center">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700">Active</span>
                </td>
                <td className="px-4 py-3.5">
                  <Link href={`/verify/${c.id}`} target="_blank"
                    className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 font-medium">
                    Verify <ExternalLink className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            ))}
            {certificates.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-400 text-sm">No certificates issued yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
