"use client";
import { useState } from "react";
import { Search, Plus, MoreHorizontal, Shield, X, Copy, CheckCircle2, Mail, Loader2 } from "lucide-react";
import useSWR, { mutate } from "swr";
import { fetcher } from "@/lib/swr-config";
import { useUsers, useInvites, useClasses, useEnrollments, useCourses } from "@/lib/api-hooks";
import { useAuthStore } from "@/lib/auth";
import type { UserRole } from "@/lib/data";

const ROLE_STYLE: Record<UserRole, string> = {
  student: "bg-blue-50 text-blue-700",
  teacher: "bg-teal-50 text-teal-700",
  reviewer: "bg-purple-50 text-purple-700",
  admin: "bg-indigo-50 text-indigo-700",
  finance: "bg-amber-50 text-amber-700",
  developer: "bg-slate-100 text-slate-700",
};

export default function AdminUsers() {
  const authUser = useAuthStore((s) => s.user);

  const { data: usersData, isLoading: usersLoading } = useUsers();
  const { data: invitesData, isLoading: invitesLoading } = useInvites();
  const { data: classesData, isLoading: classesLoading } = useClasses();
  const { data: enrollmentsData } = useEnrollments();
  const { data: coursesData } = useCourses();

  const users = usersData?.users ?? [];
  const invites = invitesData?.invites ?? [];
  const classes = classesData?.classes ?? [];
  const enrollments = enrollmentsData?.enrollments ?? [];
  const courses = coursesData?.courses ?? [];

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [showInvite, setShowInvite] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("student");
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [inviteError, setInviteError] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState("");

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.roles.includes(roleFilter);
    return matchSearch && matchRole;
  });

  const roles: (UserRole | "all")[] = ["all", "student", "teacher", "reviewer", "admin", "finance", "developer"];

  function handleCopy(code: string) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  }

  function toggleClass(id: string) {
    setSelectedClasses((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]);
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviteError("");
    setInviteSuccess("");
    setProcessing(true);

    const email = inviteEmail.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError("Enter a valid email address.");
      setProcessing(false);
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === email)) {
      setInviteError("A user with this email already exists.");
      setProcessing(false);
      return;
    }

    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          role: inviteRole,
          classIds: inviteRole === "student" ? selectedClasses : [],
          invitedBy: authUser?.id ?? "admin",
          status: "pending",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create invite");

      setInviteSuccess(`Invite code created: ${data.invite.id}${data.emailSent ? " and emailed to " + email : ""}.`);
      setInviteEmail("");
      setSelectedClasses([]);
      mutate("/api/invites");
    } catch (err) {
      setInviteError((err as Error).message);
    } finally {
      setProcessing(false);
    }
  }

  async function toggleStatus(id: string) {
    const user = users.find((u) => u.id === id);
    if (!user) return;
    const nextStatus = user.status === "active" ? "suspended" : "active";

    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update user");
      mutate("/api/users");
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function enrollInAllClasses(studentId: string) {
    for (const cls of classes) {
      if (!enrollments.some((e) => e.studentId === studentId && e.classId === cls.id)) {
        try {
          const res = await fetch("/api/enrollments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ studentId, classId: cls.id, status: "active" }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            console.error("Enrollment failed:", data.error);
          }
        } catch (err) {
          console.error("Enrollment error:", err);
        }
      }
    }
    mutate("/api/enrollments");
  }

  const loading = usersLoading || invitesLoading || classesLoading;

  if (loading) {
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
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>User Management</h1>
          <p className="text-slate-500 text-sm mt-1">{users.length} users · {users.filter(u => u.status === "active").length} active · {invites.length} pending invites</p>
        </div>
        <button onClick={() => setShowInvite(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.53 0.12 183)" }}>
          <Plus className="w-4 h-4" /> Invite User
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2"
            style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
        </div>
        <div className="flex gap-1 flex-wrap">
          {roles.map((r) => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all ${roleFilter === r ? "text-white border-transparent" : "border-slate-200 text-slate-500 bg-white hover:bg-slate-50"}`}
              style={roleFilter === r ? { background: "oklch(0.28 0.09 255)" } : {}}>
              {r === "all" ? "All Roles" : r}
            </button>
          ))}
        </div>
      </div>

      {/* Pending invites */}
      {invites.filter((i) => i.status === "pending").length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Mail className="w-4 h-4" /> Pending Invites</h2>
          </div>
          <table className="w-full text-sm">
            <tbody>
              {invites.filter((i) => i.status === "pending").map((invite) => (
                <tr key={invite.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 font-mono text-xs text-slate-700">{invite.id}</td>
                  <td className="px-4 py-3 text-slate-600">{invite.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${ROLE_STYLE[invite.role]}`}>{invite.role}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleCopy(invite.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700">
                      {copiedCode === invite.id ? <><CheckCircle2 className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy code</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-200">
              <th className="text-left px-5 py-3 font-semibold">User</th>
              <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Email</th>
              <th className="text-center px-4 py-3 font-semibold">Roles</th>
              <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Level</th>
              <th className="text-center px-4 py-3 font-semibold">Status</th>
              <th className="text-center px-4 py-3 font-semibold hidden sm:table-cell">Joined</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ background: "oklch(0.28 0.09 255)" }}>
                      {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <span className="font-medium text-slate-800">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-slate-500 hidden md:table-cell font-mono text-xs">{u.email}</td>
                <td className="px-4 py-3.5 text-center">
                  <div className="flex flex-wrap gap-1 justify-center">
                    {u.roles.map((r) => (
                      <span key={r} className={`flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold ${ROLE_STYLE[r]}`}>
                        <Shield className="w-2.5 h-2.5" />{r}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-center text-slate-500 hidden sm:table-cell">{u.level ?? "—"}</td>
                <td className="px-4 py-3.5 text-center">
                  <button onClick={() => toggleStatus(u.id)}
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                    {u.status}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-center text-slate-400 hidden sm:table-cell">{u.joinedAt}</td>
                <td className="px-4 py-3.5 text-center">
                  {u.roles.includes("student") && (
                    <button onClick={() => enrollInAllClasses(u.id)} className="text-xs text-teal-600 hover:underline mr-2">Enroll all</button>
                  )}
                  <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-400 text-sm">No users match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Invite drawer */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setShowInvite(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">Invite User</h2>
              <button onClick={() => setShowInvite(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleInvite} className="space-y-4">
              {inviteError && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{inviteError}</div>}
              {inviteSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="font-mono font-semibold">{inviteSuccess}</span>
                  <button type="button" onClick={() => handleCopy(inviteSuccess.replace("Invite code created: ", ""))} className="text-teal-700 hover:underline text-xs">
                    {copiedCode ? "Copied" : "Copy"}
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Email</label>
                <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required
                  placeholder="newuser@edutrack.dev"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Role</label>
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="reviewer">Reviewer</option>
                  <option value="admin">Admin</option>
                  <option value="finance">Finance</option>
                  <option value="developer">Developer</option>
                </select>
              </div>

              {inviteRole === "student" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Enroll in Classes</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-200 rounded-xl p-3">
                    {classes.map((cls) => (
                      <label key={cls.id} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={selectedClasses.includes(cls.id)} onChange={() => toggleClass(cls.id)} className="rounded border-slate-300 text-[oklch(0.28_0.09_255)] focus:ring-[oklch(0.53_0.12_183)]" />
                        {cls.code} {cls.year} · {courses.find((c) => c.id === cls.courseId)?.code}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: "oklch(0.28 0.09 255)" }}>
                Send Invite
              </button>
            </form>

            <p className="text-xs text-slate-500 mt-4">The invitee will use this code on the signup page to create their account.</p>
          </div>
        </div>
      )}
    </div>
  );
}
