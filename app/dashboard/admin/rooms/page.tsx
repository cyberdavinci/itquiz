"use client";
import { useState } from "react";
import { Building2, Plus, Trash2, Users } from "lucide-react";
import { useDataStore } from "@/lib/data";

export default function AdminRooms() {
  const { rooms, addRoom, deleteRoom } = useDataStore();
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Room name is required."); return; }
    const cap = parseInt(capacity);
    if (!cap || cap < 1) { setError("Enter a valid capacity."); return; }
    addRoom({ name: name.trim(), capacity: cap });
    setName(""); setCapacity(""); setError("");
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Rooms</h1>
        <p className="text-slate-500 text-sm mt-1">{rooms.length} rooms · Finite list — add or remove as needed</p>
      </div>

      {/* Add form */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-500" /> Add New Room
        </h2>
        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
        {saved && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4">Room added successfully.</p>}
        <form onSubmit={handleAdd} className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Room Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CCNA LAB, Banjul LAB"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
          <div className="w-32">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Capacity</label>
            <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)}
              placeholder="30" min={1}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
              style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
          </div>
          <button type="submit"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2"
            style={{ background: "oklch(0.53 0.12 183)" }}>
            <Plus className="w-4 h-4" /> Add Room
          </button>
        </form>
      </div>

      {/* Room list */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-700">All Rooms</span>
        </div>
        {rooms.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">No rooms yet. Add one above.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {rooms.map((r) => (
              <div key={r.id} className="px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{r.name}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Users className="w-3 h-3" /> Capacity: {r.capacity}
                    </p>
                  </div>
                </div>
                <button onClick={() => deleteRoom(r.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
