"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  GraduationCap, BookOpen, LayoutDashboard, FileText, Award,
  Users, Settings, BarChart3, ClipboardList,
  LogOut, Bell, Terminal, Zap, DoorOpen, Building2, Package, School, CalendarDays
} from "lucide-react";
import { useAuthStore, buildAuthUser, getDashboardPath } from "@/lib/auth";
import { useDataStore } from "@/lib/data";

type NavItem = { href: string; label: string; icon: React.ElementType };

// ─── Nav definitions ──────────────────────────────────────────────────────────

const studentNav: NavItem[] = [
  { href: "/dashboard/student",               label: "Dashboard",    icon: LayoutDashboard },
  { href: "/dashboard/student/timetable",     label: "Timetable",    icon: CalendarDays },
  { href: "/dashboard/student/courses",       label: "My Courses",   icon: BookOpen },
  { href: "/dashboard/student/assignments",   label: "Assignments",  icon: FileText },
  { href: "/dashboard/student/grades",        label: "Grades",       icon: BarChart3 },
  { href: "/dashboard/student/transcript",    label: "Transcript",   icon: ClipboardList },
  { href: "/dashboard/student/certificates",  label: "Certificates", icon: Award },
];
const teacherNav: NavItem[] = [
  { href: "/dashboard/teacher",              label: "Dashboard",    icon: LayoutDashboard },
  { href: "/dashboard/teacher/timetable",    label: "Timetable",    icon: CalendarDays },
  { href: "/dashboard/teacher/classes",      label: "My Classes",   icon: Users },
  { href: "/dashboard/teacher/assignments",  label: "Assignments",  icon: FileText },
  { href: "/dashboard/teacher/grading",      label: "Grading Queue",icon: ClipboardList },
  { href: "/dashboard/teacher/questions",    label: "Question Bank",icon: BookOpen },
];
const reviewerNav: NavItem[] = [
  { href: "/dashboard/reviewer",       label: "Queue Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/reviewer/queue", label: "Review Queue",    icon: ClipboardList },
];
const adminNav: NavItem[] = [
  { href: "/dashboard/admin",              label: "Overview",    icon: LayoutDashboard },
  { href: "/dashboard/admin/users",        label: "Users",       icon: Users },
  { href: "/dashboard/admin/timetable",    label: "Timetable",   icon: CalendarDays },
  { href: "/dashboard/admin/classes",      label: "Classes",     icon: School },
  { href: "/dashboard/admin/courses",      label: "Courses",     icon: BookOpen },
  { href: "/dashboard/admin/modules",      label: "Modules",     icon: Package },
  { href: "/dashboard/admin/rooms",        label: "Rooms",       icon: Building2 },
  { href: "/dashboard/admin/enrollment",   label: "Enrollment",  icon: GraduationCap },
  { href: "/dashboard/admin/certificates", label: "Certificates",icon: Award },
  { href: "/dashboard/admin/settings",     label: "Settings",    icon: Settings },
];
const financeNav: NavItem[] = [
  { href: "/dashboard/finance",          label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/finance/payments", label: "Payments",  icon: BarChart3 },
];
const developerNav: NavItem[] = [
  { href: "/dashboard/developer",        label: "System Health",  icon: LayoutDashboard },
  { href: "/dashboard/developer/config", label: "Configuration",  icon: Settings },
  { href: "/dashboard/developer/logs",   label: "Logs",           icon: Terminal },
  { href: "/dashboard/developer/flags",  label: "Feature Flags",  icon: Zap },
];

const roleNavItems: Record<string, NavItem[]> = {
  student: studentNav, teacher: teacherNav, reviewer: reviewerNav,
  admin: adminNav, finance: financeNav, developer: developerNav,
};

// Admin and Developer share the same management menu
const superAdminNav: NavItem[] = [
  ...adminNav,
  { href: "/dashboard/developer",        label: "System Health",  icon: LayoutDashboard },
  { href: "/dashboard/developer/config", label: "Configuration",  icon: Settings },
  { href: "/dashboard/developer/logs",   label: "Logs",           icon: Terminal },
  { href: "/dashboard/developer/flags",  label: "Feature Flags",  icon: Zap },
];

const roleLabels: Record<string, string> = {
  student: "Student", teacher: "Teacher", reviewer: "Reviewer",
  admin: "Admin", finance: "Finance", developer: "Developer",
};
const roleColors: Record<string, string> = {
  student: "bg-blue-100 text-blue-700", teacher: "bg-teal-100 text-teal-700",
  reviewer: "bg-purple-100 text-purple-700", admin: "bg-indigo-100 text-indigo-700",
  finance: "bg-amber-100 text-amber-700", developer: "bg-slate-100 text-slate-700",
};

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = pathname === item.href || pathname.startsWith(item.href + "/");
  return (
    <Link href={item.href}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
        active ? "bg-teal-500/20 text-teal-300 border border-teal-500/30"
               : "text-slate-400 hover:text-white hover:bg-white/10"}`}>
      <item.icon className="w-4 h-4 shrink-0" />
      {item.label}
    </Link>
  );
}

// ─── Layout ───────────────────────────────────────────────────────────────────

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const user     = useAuthStore((s) => s.user);
  const login    = useAuthStore((s) => s.login);
  const logout   = useAuthStore((s) => s.logout);
  const syncFromApi = useDataStore((s) => s.syncFromApi);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          login(buildAuthUser({
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            roles: data.user.roles,
            status: "active",
          }));
          syncFromApi();
        } else {
          logout();
        }
      })
      .catch(() => logout())
      .finally(() => setAuthChecked(true));
  }, [login, logout, syncFromApi]);

  useEffect(() => {
    if (authChecked && !user) {
      router.replace("/login");
    }
  }, [authChecked, user, router]);

  // Determine role from authenticated user; restrict URL-based role override for security
  const role = user?.role;
  const allowedRoles = user?.roles ?? (role ? [role] : []);
  const isSuperRole = allowedRoles.includes("admin") || allowedRoles.includes("developer");

  const pathRole = pathname.split("/")[2] ?? "";
  const pathRoleValid = pathRole === "" || allowedRoles.includes(pathRole) || (isSuperRole && ["admin", "developer"].includes(pathRole));

  const navItems = isSuperRole
    ? superAdminNav
    : (role && roleNavItems[role]) ?? roleNavItems.student;

  useEffect(() => {
    if (authChecked && user && !pathRoleValid) {
      router.replace(getDashboardPath(role));
    }
  }, [authChecked, user, pathRoleValid, router, role]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    logout();
    router.replace("/login");
  }

  if (!authChecked || !user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-[oklch(0.53_0.12_183)] rounded-full animate-spin" />
      </div>
    );
  }

  const displayName = user.name;
  const displayInitials = user.initials;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 flex flex-col min-h-screen fixed left-0 top-0 bottom-0 z-40"
        style={{ background: "oklch(0.22 0.07 255)" }}>

        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/10">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-base tracking-tight">EduTrack</span>
          </Link>
        </div>

        {/* User badge */}
        <div className="px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-teal-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
              {displayInitials}
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-semibold truncate">{displayName}</div>
              <div className={`text-xs px-2 py-0.5 rounded-full font-medium inline-block mt-0.5 ${roleColors[role] ?? "bg-white/10 text-white/70"}`}>
                {roleLabels[role]}{isSuperRole && <span className="opacity-60"> · Full Access</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto scrollbar-thin">
          <div className="space-y-0.5">
            {navItems.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
          </div>
        </nav>

        {/* Sign Out */}
        <div className="px-3 py-4 border-t border-white/10">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
          <Link href="/" className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-slate-600 hover:text-slate-400 transition-all mt-0.5">
            <DoorOpen className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div>
            <h1 className="text-sm font-semibold text-slate-800">{roleLabels[role]} Dashboard</h1>
            <p className="text-xs text-slate-400">EduTrack IT Institute</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50">
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">3</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-[oklch(0.28_0.09_255)] flex items-center justify-center text-white text-sm font-bold">
              {displayInitials}
            </div>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
