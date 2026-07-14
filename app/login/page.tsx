"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GraduationCap, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAuthStore, buildAuthUser, getDashboardPath } from "@/lib/auth";

const ROLE_COLORS: Record<string, string> = {
  student:   "bg-blue-50 text-blue-700 border-blue-200",
  teacher:   "bg-teal-50 text-teal-700 border-teal-200",
  reviewer:  "bg-purple-50 text-purple-700 border-purple-200",
  admin:     "bg-indigo-50 text-indigo-700 border-indigo-200",
  finance:   "bg-amber-50 text-amber-700 border-amber-200",
  developer: "bg-slate-50 text-slate-600 border-slate-200",
};

const DEMO_ACCOUNTS = [
  { email: "student@edutrack.dev", password: "student123", role: "student" },
  { email: "teacher@edutrack.dev", password: "teacher123", role: "teacher" },
  { email: "reviewer@edutrack.dev", password: "admin123", role: "reviewer" },
  { email: "admin@edutrack.dev", password: "admin123", role: "admin" },
  { email: "finance@edutrack.dev", password: "admin123", role: "finance" },
  { email: "dev@edutrack.dev", password: "admin123", role: "developer" },
];

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const user = useAuthStore((s) => s.user);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, router]);

  function handleQuickLogin(cred: typeof DEMO_ACCOUNTS[0]) {
    setEmail(cred.email);
    setPassword(cred.password);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 && data.needsVerification) {
          router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
          return;
        }
        setError(data.error ?? "Invalid email or password.");
        setLoading(false);
        return;
      }

      const authUser = buildAuthUser({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        roles: data.user.roles,
        status: "active",
      });
      login(authUser);
      router.push(getDashboardPath(authUser.role));
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Left panel — branding */}
      <div
        className="hidden lg:flex w-[420px] shrink-0 flex-col justify-between p-12"
        style={{ background: "oklch(0.22 0.07 255)" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-500 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">EduTrack</span>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-white leading-tight mb-4">
            IT Institution<br />Learning Platform
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-10">
            Assignments, quizzes, grading, and academic credentials — all in one place.
          </p>

          {/* Level progression */}
          <div className="space-y-3">
            {["Foundation", "Certificate", "Diploma"].map((level, i) => (
              <div key={level} className="flex items-center gap-3">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ background: "oklch(0.53 0.12 183)" }}
                >
                  {i + 1}
                </div>
                <span className="text-slate-300 text-sm font-medium">{level} Level</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-slate-600 text-xs">EduTrack · IT Institute LMS · Demo Build</p>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "oklch(0.28 0.09 255)" }}>
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg" style={{ color: "oklch(0.28 0.09 255)" }}>EduTrack</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Sign in</h1>
            <p className="text-slate-500 text-sm mt-1">Use a demo account or your invite-based account.</p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@edutrack.dev"
                required
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:border-transparent placeholder:text-slate-400"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pr-11 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:border-transparent placeholder:text-slate-400"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-opacity disabled:opacity-60"
              style={{ background: "oklch(0.28 0.09 255)" }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link href="/signup" className="text-sm text-teal-600 hover:text-teal-700 font-medium">
              Have an invite code? Create an account →
            </Link>
          </div>

          {process.env.NODE_ENV === "development" && (
            <>
              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400 font-medium">Demo Accounts</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              {/* Quick-login cards */}
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((cred) => (
                  <button
                    key={cred.email}
                    type="button"
                    onClick={() => handleQuickLogin(cred)}
                    className={`flex flex-col items-start gap-1 px-3 py-2.5 rounded-xl border text-left transition-all hover:shadow-sm ${ROLE_COLORS[cred.role]}`}
                  >
                    <span className="text-xs font-bold capitalize">{cred.role}</span>
                    <span className="text-[11px] opacity-75 font-mono leading-tight break-all">{cred.email}</span>
                    <span className="text-[11px] opacity-60 font-mono">{cred.password}</span>
                  </button>
                ))}
              </div>

              <p className="text-center text-xs text-slate-400 mt-6">
                Click any card above to auto-fill credentials, then press Sign In.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
