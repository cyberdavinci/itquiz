"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { GraduationCap, Mail, AlertCircle } from "lucide-react";
import { useAuthStore, buildAuthUser, getDashboardPath } from "@/lib/auth";

function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params?.get("email") ?? "";
  const login = useAuthStore((s) => s.login);

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!email) {
      router.replace("/login");
    }
  }, [email, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Verification failed.");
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
      router.replace(getDashboardPath(authUser.role));
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <div className="hidden lg:flex w-[420px] shrink-0 flex-col justify-between p-12" style={{ background: "oklch(0.22 0.07 255)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-500 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">EduTrack</span>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white leading-tight mb-4">Verify your email</h2>
          <p className="text-slate-400 text-sm leading-relaxed">Enter the 6-digit code we sent to your inbox to continue.</p>
        </div>
        <p className="text-slate-600 text-xs">EduTrack · IT Institute LMS</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Email verification</h1>
            <p className="text-slate-500 text-sm mt-1 flex items-center gap-1.5">
              <Mail className="w-4 h-4" /> Code sent to <span className="font-medium text-slate-700">{email}</span>
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Verification Code</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                inputMode="numeric"
                required
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 tracking-[0.2em] text-center font-mono"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-opacity disabled:opacity-60"
              style={{ background: "oklch(0.28 0.09 255)" }}
            >
              {loading ? "Verifying…" : "Verify & Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Wrong email? <Link href="/login" className="text-teal-600 hover:text-teal-700 font-medium">Back to login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[oklch(0.53_0.12_183)] rounded-full animate-spin" />
      </div>
    }>
      <VerifyForm />
    </Suspense>
  );
}
