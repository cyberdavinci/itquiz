"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Award, CheckCircle2, XCircle, Search, GraduationCap } from "lucide-react";
import { useDataStore } from "@/lib/data";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function VerifyForm() {
  const params = useSearchParams();
  const initialId = params?.get("id") ?? "";
  const [certId, setCertId] = useState(initialId);
  const [queryId, setQueryId] = useState(initialId);
  const { certificates, users } = useDataStore();

  const certificate = queryId ? certificates.find((c) => c.id === queryId) : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-[oklch(0.28_0.09_255)] flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Verify Certificate</h1>
            <p className="text-sm text-slate-500">Enter a certificate ID to confirm authenticity</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setQueryId(certId.trim());
          }}
          className="flex gap-2 mb-6"
        >
          <input
            type="text"
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
            placeholder="e.g. cert_102"
            className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[oklch(0.53_0.12_183)]"
          />
          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[oklch(0.28_0.09_255)] hover:opacity-90 transition-opacity"
          >
            <Search className="w-4 h-4" /> Verify
          </button>
        </form>

        {queryId && certificate ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-bold text-green-800">Certificate Verified</h2>
                <div className="mt-3 space-y-2 text-sm">
                  <p className="text-slate-700">
                    <span className="font-semibold text-slate-900">Recipient:</span> {certificate.studentName}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold text-slate-900">Program:</span> {certificate.program}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold text-slate-900">Level:</span> {certificate.level}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold text-slate-900">Issued:</span> {formatDate(certificate.issuedAt)}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold text-slate-900">Status:</span>{" "}
                    <span className={certificate.status === "active" ? "text-green-700" : "text-red-600"}>
                      {certificate.status === "active" ? "Active" : "Revoked"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : queryId ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 flex items-start gap-3">
            <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-red-800">Certificate Not Found</h2>
              <p className="text-sm text-red-700 mt-1">
                We could not find a certificate with ID <span className="font-mono font-semibold">{queryId}</span>. Please check the ID and try again.
              </p>
            </div>
          </div>
        ) : null}

        <div className="mt-6 pt-6 border-t border-slate-100 text-center">
          <a href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700">
            <GraduationCap className="w-4 h-4" /> Back to EduTrack
          </a>
        </div>
      </div>
    </div>
  );
}

export default function VerifyCertificate() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[oklch(0.53_0.12_183)] rounded-full animate-spin" />
      </div>
    }>
      <VerifyForm />
    </Suspense>
  );
}
