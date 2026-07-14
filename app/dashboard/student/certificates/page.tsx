"use client";

import { Download, Share2, Lock, CheckCircle2, ExternalLink, Award, FileText } from "lucide-react";

interface CourseGrade {
  course: string;
  grade: string;
  gpa: string;
  status: string;
}

const courseGrades: CourseGrade[] = [
  { course: "Web Design Fundamentals", grade: "A-", gpa: "3.7", status: "Completed" },
  { course: "HTML & CSS", grade: "A", gpa: "4.0", status: "Completed" },
  { course: "JavaScript Fundamentals", grade: "B+", gpa: "3.3", status: "Completed" },
  { course: "Git & Version Control", grade: "A", gpa: "4.0", status: "Completed" },
  { course: "Command Line Basics", grade: "B", gpa: "3.0", status: "Completed" },
  { course: "Web Accessibility", grade: "A-", gpa: "3.7", status: "Completed" },
];

export default function StudentCertificates() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[oklch(0.28_0.09_255)]">Credentials</h1>
          <p className="text-slate-500 mt-1">Your academic certificates and transcripts</p>
        </div>

        {/* Certificates Section */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-[oklch(0.28_0.09_255)] mb-4 flex items-center gap-2">
            <Award size={18} className="text-[oklch(0.53_0.12_183)]" />Certificates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Certificate 1 — Active */}
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <span className="bg-[oklch(0.53_0.12_183)] text-white text-xs font-semibold px-3 py-1 rounded-full">Foundation</span>
                <CheckCircle2 size={20} className="text-green-500" />
              </div>
              <h3 className="font-bold text-[oklch(0.28_0.09_255)] text-lg mb-0.5">Alex Chen</h3>
              <p className="text-slate-500 text-sm mb-1">Web Development Program</p>
              <p className="text-slate-400 text-xs mb-3">Completed: March 2025 &nbsp;·&nbsp; ID: CERT-2025-0072</p>

              <div className="flex gap-2 mb-4">
                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[oklch(0.28_0.09_255)] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                  <Download size={14} />Download PDF
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
                  <Share2 size={14} />Share
                </button>
              </div>

              <div className="bg-slate-100 rounded-lg w-20 h-20 flex items-center justify-center text-xs text-slate-400 text-center leading-tight">
                QR<br />Code
              </div>
            </div>

            {/* Certificate 2 — Locked */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 opacity-60">
              <div className="flex items-start justify-between mb-3">
                <span className="bg-slate-300 text-slate-600 text-xs font-semibold px-3 py-1 rounded-full">Certificate</span>
                <Lock size={20} className="text-slate-400" />
              </div>
              <h3 className="font-bold text-slate-400 text-lg mb-0.5">Certificate Level</h3>
              <p className="text-slate-400 text-sm mb-4">Complete all Certificate courses to unlock</p>
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-lg p-4 text-center">
                <Lock size={24} className="text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-xs">Locked</p>
              </div>
            </div>
          </div>
        </section>

        {/* Transcripts Section */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-[oklch(0.28_0.09_255)] mb-4 flex items-center gap-2">
            <FileText size={18} className="text-[oklch(0.53_0.12_183)]" />Transcripts
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <h3 className="font-bold text-[oklch(0.28_0.09_255)]">Foundation Level Transcript</h3>
                <p className="text-slate-500 text-sm mt-0.5">Generated: April 2025 &nbsp;·&nbsp; 6 Courses &nbsp;·&nbsp; Overall GPA: 3.6</p>
              </div>
              <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full h-fit">Official</span>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[oklch(0.28_0.09_255)] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                <Download size={14} />Download PDF
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
                <ExternalLink size={14} />Verify Online
              </button>
            </div>
          </div>
        </section>

        {/* Course Grades Table */}
        <section>
          <h2 className="text-lg font-semibold text-[oklch(0.28_0.09_255)] mb-4">Course Grades — Foundation Level</h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-5 py-3 font-semibold text-slate-600">Course</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-600">Final Grade</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-600">GPA</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {courseGrades.map((row, i) => (
                  <tr key={i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 text-[oklch(0.28_0.09_255)] font-medium">{row.course}</td>
                    <td className="px-4 py-3 text-center font-bold text-slate-700">{row.grade}</td>
                    <td className="px-4 py-3 text-center text-slate-600">{row.gpa}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full">{row.status}</span>
                    </td>
                  </tr>
                ))}
                {/* Overall row */}
                <tr className="bg-slate-50 border-t-2 border-slate-200">
                  <td className="px-5 py-3 font-bold text-[oklch(0.28_0.09_255)]">Overall</td>
                  <td className="px-4 py-3 text-center text-slate-400">—</td>
                  <td className="px-4 py-3 text-center font-bold text-[oklch(0.28_0.09_255)]">3.6 GPA</td>
                  <td className="px-4 py-3 text-center">
                    <span className="bg-[oklch(0.53_0.12_183)] text-white text-xs font-semibold px-2 py-0.5 rounded-full">Passed</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}
