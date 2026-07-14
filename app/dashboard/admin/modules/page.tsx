"use client";
import { useState } from "react";
import { Package, Plus, Trash2, Search } from "lucide-react";
import { useDataStore } from "@/lib/data";

export default function AdminModules() {
  const { modules, addModule, deleteModule } = useDataStore();
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || !title.trim()) { setError("Code and title are required."); return; }
    if (modules.some((m) => m.code.toLowerCase() === code.trim().toLowerCase())) {
      setError("A module with that code already exists."); return;
    }
    addModule({ code: code.trim().toUpperCase(), title: title.trim(), description: desc.trim() });
    setCode(""); setTitle(""); setDesc(""); setError("");
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  const filtered = modules.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    m.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Modules</h1>
        <p className="text-slate-500 text-sm mt-1">{modules.length} modules · Subjects assigned flexibly to classes (e.g. Intro to Web Dev, MS Word)</p>
      </div>

      {/* Add form */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-500" /> Add New Module
        </h2>
        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
        {saved && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4">Module added.</p>}
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Module Code</label>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. WEB101"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Module Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Intro to Web Development"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Description <span className="normal-case font-normal text-slate-400">(optional)</span></label>
            <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Brief description of what this module covers"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
          <button type="submit"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2"
            style={{ background: "oklch(0.53 0.12 183)" }}>
            <Plus className="w-4 h-4" /> Add Module
          </button>
        </form>
      </div>

      {/* Search + List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-slate-400" />
            <span className="font-semibold text-slate-700">All Modules ({filtered.length})</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…"
              className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none w-40" />
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {filtered.map((m) => (
            <div key={m.id} className="px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg font-mono"
                  style={{ background: "oklch(0.96 0.02 255)", color: "oklch(0.28 0.09 255)" }}>{m.code}</span>
                <div>
                  <p className="font-medium text-slate-800 text-sm">{m.title}</p>
                  {m.description && <p className="text-xs text-slate-400 mt-0.5">{m.description}</p>}
                </div>
              </div>
              <button onClick={() => deleteModule(m.id)}
                className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-10 text-center text-slate-400 text-sm">No modules match your search.</div>
          )}
        </div>
      </div>
    </div>
  );
}
