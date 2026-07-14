"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Award, Users, BarChart3, Shield, ChevronRight, GraduationCap, LayoutDashboard } from "lucide-react";
import { useAuthStore, getDashboardPath } from "@/lib/auth";

export default function Home() {
  const user = useAuthStore((s) => s.user);
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const isLoggedIn = Boolean(user);

  const roles = [
    { id: "student", label: "Student", href: "/dashboard/student", color: "bg-blue-50 border-blue-200 text-blue-700", icon: GraduationCap, desc: "View courses, submit assignments, track grades" },
    { id: "teacher", label: "Teacher", href: "/dashboard/teacher", color: "bg-teal-50 border-teal-200 text-teal-700", icon: BookOpen, desc: "Manage classes, grade submissions, create quizzes" },
    { id: "reviewer", label: "Reviewer", href: "/dashboard/reviewer", color: "bg-purple-50 border-purple-200 text-purple-700", icon: Shield, desc: "Review flagged submissions and disputed grades" },
    { id: "admin", label: "Admin", href: "/dashboard/admin", color: "bg-indigo-50 border-indigo-200 text-indigo-700", icon: Users, desc: "Manage users, enrollment, institution settings" },
    { id: "finance", label: "Finance", href: "/dashboard/finance", color: "bg-amber-50 border-amber-200 text-amber-700", icon: BarChart3, desc: "Track fees, payment status, enrollment gates" },
    { id: "developer", label: "Developer", href: "/dashboard/developer", color: "bg-slate-50 border-slate-200 text-slate-700", icon: Shield, desc: "System health, config, feature flags, logs" },
  ];

  const features = [
    { icon: BookOpen, title: "Practical Assignments", desc: "Upload HTML/CSS/JS projects with sandboxed live preview and side-by-side code review" },
    { icon: GraduationCap, title: "Theory Quizzes", desc: "MCQ auto-graded instantly; short-answer routed to manual review queue" },
    { icon: Award, title: "Certificates & Transcripts", desc: "Auto-generated PDFs with QR verification codes, tamper-evident records" },
    { icon: BarChart3, title: "Progress Tracking", desc: "Real-time grade dashboards, submission status, and academic progression" },
    { icon: Users, title: "Multi-Role Workflows", desc: "RBAC for 6 roles: students, teachers, reviewers, admins, finance, developers" },
    { icon: Shield, title: "Secure & Offline-Ready", desc: "PWA with offline grades/certs; sandboxed submissions, no data leaks" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[oklch(0.28_0.09_255)] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-[oklch(0.28_0.09_255)] text-lg tracking-tight">EduTrack</span>
              <span className="ml-2 text-xs text-slate-400 font-medium">IT Institute LMS</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#roles" className="hover:text-slate-900 transition-colors">Roles</a>
            {isLoggedIn ? (
              <Link href={user ? getDashboardPath(user.role) : "/login"} className="px-4 py-2 rounded-lg bg-[oklch(0.28_0.09_255)] text-white font-medium hover:opacity-90 transition-opacity">
                Dashboard
              </Link>
            ) : (
              <Link href="/login" className="px-4 py-2 rounded-lg bg-[oklch(0.28_0.09_255)] text-white font-medium hover:opacity-90 transition-opacity">
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold mb-6">
            <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
            Progressive Web App · Offline-Ready
          </div>
          <h1 className="text-5xl font-bold text-[oklch(0.2_0.03_248)] tracking-tight leading-tight mb-6">
            Learning Management<br />
            <span className="text-[oklch(0.53_0.12_183)]">Built for IT Institutions</span>
          </h1>
          <p className="text-xl text-slate-500 leading-relaxed mb-10 max-w-2xl">
            Replace manual Google Classroom workflows with an integrated system covering practical code submissions, quiz assessments, grading pipelines, and official academic credentials.
          </p>
          <div className="flex flex-wrap gap-4">
            {isLoggedIn ? (
              <Link href={user ? getDashboardPath(user.role) : "/login"} className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[oklch(0.28_0.09_255)] text-white font-semibold hover:opacity-90 transition-opacity">
                <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
              </Link>
            ) : (
              <Link href="/login" className="flex items-center gap-2 px-6 py-3 rounded-lg bg-[oklch(0.28_0.09_255)] text-white font-semibold hover:opacity-90 transition-opacity">
                Sign In <ChevronRight className="w-4 h-4" />
              </Link>
            )}
            <Link href={isLoggedIn && user ? getDashboardPath(user.role) : "/dashboard/student"} className="flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-[oklch(0.28_0.09_255)] text-[oklch(0.28_0.09_255)] font-semibold hover:bg-indigo-50 transition-colors">
              {isLoggedIn ? "My Dashboard" : "Browse Demo"}
            </Link>
          </div>
        </div>

        {/* Stats strip */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Students", value: "148" },
            { label: "Courses Running", value: "12" },
            { label: "Certs Issued", value: "63" },
            { label: "Avg. Grade", value: "76%" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-3xl font-bold text-[oklch(0.28_0.09_255)]">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-[oklch(0.2_0.03_248)] tracking-tight mb-3">Everything you need to run an IT school</h2>
            <p className="text-slate-500 text-lg">From assignment submission to certificate issuance — one integrated platform.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="p-6 rounded-xl border border-slate-200 hover:border-teal-300 hover:shadow-sm transition-all group">
                <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center mb-4 group-hover:bg-teal-100 transition-colors">
                  <f.icon className="w-5 h-5 text-teal-600" />
                </div>
                <h3 className="font-semibold text-[oklch(0.2_0.03_248)] mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role selector */}
      <section id="roles" className="max-w-6xl mx-auto px-6 py-20">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-[oklch(0.2_0.03_248)] tracking-tight mb-3">Enter by role</h2>
          <p className="text-slate-500 text-lg">Each role has a tailored dashboard. Select yours to preview the interface.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roles.map((role) => (
            <Link
              key={role.id}
              href={role.href}
              onMouseEnter={() => setActiveRole(role.id)}
              onMouseLeave={() => setActiveRole(null)}
              className={`group flex items-start gap-4 p-5 rounded-xl border-2 transition-all hover:shadow-md ${
                activeRole === role.id ? role.color : "bg-white border-slate-200 hover:" + role.color
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${role.color}`}>
                <role.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{role.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{role.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Levels Banner */}
      <section className="bg-[oklch(0.22_0.07_255)] py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-teal-300 text-sm font-semibold uppercase tracking-widest mb-4">Academic Progression</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-0">
            {["Foundation", "Certificate", "Diploma"].map((level, i) => (
              <div key={level} className="flex items-center gap-4">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full border-2 border-teal-400 flex items-center justify-center mx-auto mb-2 bg-white/5">
                    <span className="text-white font-bold text-lg">{i + 1}</span>
                  </div>
                  <span className="text-white font-semibold">{level}</span>
                </div>
                {i < 2 && <div className="hidden sm:block w-16 h-0.5 bg-teal-600 mx-2" />}
              </div>
            ))}
          </div>
          <p className="text-slate-400 text-sm mt-8 max-w-lg mx-auto">Configurable progression gates — require Foundation before Certificate, Certificate before Diploma, or set custom rules per institution.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[oklch(0.28_0.09_255)] flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-700">EduTrack</span>
          </div>
          <p className="text-xs text-slate-400">IT Institution Learning & Assessment Platform</p>
          <Link href="/verify/demo" className="text-xs text-teal-600 hover:text-teal-700 transition-colors">Verify a Certificate →</Link>
        </div>
      </footer>
    </div>
  );
}
