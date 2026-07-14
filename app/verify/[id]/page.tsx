"use client";

import { GraduationCap, CheckCircle2, ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function VerifyPage({ params }: { params: { id: string } }) {
  const certId = params?.id ?? "CERT-2025-0072";

  const details = [
    { label: "Student Name", value: "Alex Chen" },
    { label: "Level", value: "Foundation" },
    { label: "Program", value: "Web Development" },
    { label: "Issued", value: "March 15, 2025" },
    { label: "Certificate ID", value: certId },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-12">

      {/* Institution Header */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-[oklch(0.28_0.09_255)] flex items-center justify-center mb-3">
          <GraduationCap size={28} className="text-white" />
        </div>
        <h1 className="text-xl font-bold text-[oklch(0.28_0.09_255)]">EduTrack</h1>
        <p className="text-sm text-slate-500 mt-0.5">Certificate Verification</p>
      </div>

      {/* Verification Card */}
      <div className="w-full max-w-lg bg-white border-2 border-green-400 rounded-xl shadow-sm overflow-hidden">

        {/* Card Header */}
        <div className="bg-green-50 border-b border-green-200 px-6 py-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
            <CheckCircle2 size={22} className="text-green-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-green-800">Certificate Verified</h2>
            <p className="text-sm text-green-700">This certificate was issued by EduTrack IT Institute and is authentic.</p>
          </div>
        </div>

        {/* Details */}
        <div className="px-6 py-5">
          <table className="w-full text-sm">
            <tbody>
              {details.map(({ label, value }) => (
                <tr key={label} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 text-slate-500 font-medium w-2/5">{label}</td>
                  <td className="py-3 text-[oklch(0.28_0.09_255)] font-semibold">{value}</td>
                </tr>
              ))}
              <tr>
                <td className="py-3 pr-4 text-slate-500 font-medium">Status</td>
                <td className="py-3">
                  <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                    <ShieldCheck size={12} />Active
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer Note */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4">
          <p className="text-xs text-slate-500 text-center">
            This is a public verification page. The certificate holder may share this URL.
          </p>
        </div>
      </div>

      {/* Back Link */}
      <Link
        href="/"
        className="mt-6 flex items-center gap-2 text-sm text-slate-500 hover:text-[oklch(0.28_0.09_255)] transition-colors"
      >
        <ArrowLeft size={15} />Back to Home
      </Link>

    </div>
  );
}
