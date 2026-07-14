"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { GraduationCap, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuthStore, getDashboardPath } from "@/lib/auth";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, router]);

  const [code, setCode] = useState(params?.get("code") ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [invitePreview, setInvitePreview] = useState<{
    email: string;
    role: string;
    classNames: string[];
  } | null>(null);

  useEffect(() => {
    const clean = code.toUpperCase().replace(/\s/g, "");
    if (!clean) {
      setInvitePreview(null);
      return;
    }

    fetch(`/api/invites/${clean}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.invite) {
          setEmail(data.invite.email);
          setInvitePreview(data.invite);
          setError("");
        } else {
          setInvitePreview(null);
          if (params?.get("code")) setError("This invite code is invalid or has already been used.");
        }
      })
      .catch(() => setInvitePreview(null));
  }, [code, params]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) { setError("Full name is required."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, name: name.trim(), email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Registration failed.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex w-[420px] shrink-0 flex-col justify-between p-12" style={{ background: "oklch(0.22 0.07 255)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-500 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">EduTrack</span>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white leading-tight mb-4">Join your<br />institution</h2>
          <p className="text-slate-400 text-sm leading-relaxed">Enter the invite code sent to your email to create your account.</p>
        </div>
        <p className="text-slate-600 text-xs">EduTrack · IT Institute LMS</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Create account</h1>
            <p className="text-slate-500 text-sm mt-1">Invite-only sign up, just like Google Classroom.</p>
          </div>

          {success ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
              <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-green-800">Account created!</h2>
              <p className="text-sm text-green-700 mt-1">Redirecting you to your dashboard…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              {invitePreview && (
                <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-3 text-sm">
                  <p className="text-teal-800"><strong>Invite found</strong></p>
                  <p className="text-teal-700 mt-0.5">Role: <span className="font-semibold capitalize">{invitePreview.role}</span></p>
                  <p className="text-teal-700">Email: <span className="font-semibold">{invitePreview.email}</span></p>
                  {invitePreview.classNames.length > 0 && (
                    <p className="text-teal-700">Classes: <span className="font-semibold">{invitePreview.classNames.join(", ")}</span></p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Invite Code</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="XXXXX-XXXXX"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono tracking-widest uppercase text-slate-800 bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Chen"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@edutrack.dev"
                  required
                  disabled={Boolean(invitePreview)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 disabled:opacity-60"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pr-11 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2"
                    style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
                  />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-opacity disabled:opacity-60"
                style={{ background: "oklch(0.28 0.09 255)" }}
              >
                {loading ? "Creating account…" : "Create Account"}
              </button>

              <p className="text-center text-sm text-slate-500">
                Already have an account? <Link href="/login" className="text-teal-600 hover:text-teal-700 font-medium">Sign in</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[oklch(0.53_0.12_183)] rounded-full animate-spin" />
      </div>
    }>
      <SignupForm />
    </Suspense>
  );
}
