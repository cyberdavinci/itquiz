"use client";
import { Users, BookOpen, Award, AlertCircle, Activity, TrendingUp, Loader2 } from "lucide-react";
import { useUsers, useCourses, useClasses, useEnrollments, useSubmissions, useCertificates } from "@/lib/api-hooks";

const statIcons = [Users, BookOpen, Award, AlertCircle];

const badgeColors: Record<string, string> = {
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
};

export default function AdminDashboard() {
  const { data: usersData, isLoading: usersLoading } = useUsers();
  const { data: coursesData, isLoading: coursesLoading } = useCourses();
  const { data: classesData, isLoading: classesLoading } = useClasses();
  const { data: enrollmentsData, isLoading: enrollmentsLoading } = useEnrollments();
  const { data: submissionsData, isLoading: submissionsLoading } = useSubmissions();
  const { data: certificatesData, isLoading: certificatesLoading } = useCertificates();

  const users = usersData?.users ?? [];
  const courses = coursesData?.courses ?? [];
  const classes = classesData?.classes ?? [];
  const enrollments = enrollmentsData?.enrollments ?? [];
  const submissions = submissionsData?.submissions ?? [];
  const certificates = certificatesData?.certificates ?? [];

  const loading = usersLoading || coursesLoading || classesLoading || enrollmentsLoading || submissionsLoading || certificatesLoading;

  const totalStudents = users.filter((u) => u.roles.includes("student")).length;
  const activeTeachers = users.filter((u) => u.roles.includes("teacher") && u.status === "active").length;
  const pendingCerts = certificates.filter((c) => c.status === "active").length;
  const ungradedSubs = submissions.filter((s) => s.status !== "graded").length;

  const foundationStudents = users.filter((u) => u.roles.includes("student") && u.level === "Foundation").length;
  const certificateStudents = users.filter((u) => u.roles.includes("student") && u.level === "Certificate").length;
  const diplomaStudents = users.filter((u) => u.roles.includes("student") && u.level === "Diploma").length;

  const levelBreakdown = [
    { level: "Foundation", students: foundationStudents, classes: classes.filter((c) => courses.find((co) => co.id === c.courseId)?.level === "Foundation").length, courses: courses.filter((c) => c.level === "Foundation").length, color: "border-blue-500" },
    { level: "Certificate", students: certificateStudents, classes: classes.filter((c) => courses.find((co) => co.id === c.courseId)?.level === "Certificate").length, courses: courses.filter((c) => c.level === "Certificate").length, color: "border-teal-500" },
    { level: "Diploma", students: diplomaStudents, classes: classes.filter((c) => courses.find((co) => co.id === c.courseId)?.level === "Diploma").length, courses: courses.filter((c) => c.level === "Diploma").length, color: "border-indigo-500" },
  ];

  const stats = [
    { label: "Total Students", value: totalStudents, sub: `Foundation ${foundationStudents} · Certificate ${certificateStudents} · Diploma ${diplomaStudents}` },
    { label: "Active Teachers", value: activeTeachers },
    { label: "Pending Certs", value: pendingCerts, badge: { text: "issued", color: "amber" } },
    { label: "Ungraded Subs", value: ungradedSubs, badge: { text: "needs grading", color: ungradedSubs > 0 ? "red" : "amber" } },
  ];

  const recentActivities = [
    ...(certificates.slice(-2).map((c) => ({ event: "Certificate issued", detail: `${c.studentName} — ${c.level}`, time: c.issuedAt }))),
    ...(enrollments.slice(-2).map((e) => ({ event: "New enrollment", detail: e.studentId, time: "recent" }))),
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "oklch(0.28 0.09 255)" }}>Institution Overview</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => {
          const Icon = statIcons[i];
          return (
            <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{s.label}</p>
                <Icon size={16} className="text-slate-400" />
              </div>
              <p className="text-3xl font-bold text-slate-800">{s.value}</p>
              {s.sub && <p className="text-xs text-slate-400 mt-1">{s.sub}</p>}
              {s.badge && (
                <span className={`mt-2 inline-block text-xs font-medium px-2 py-0.5 rounded-full ${badgeColors[s.badge.color]}`}>
                  {s.badge.text}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mb-6">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3 flex items-center gap-2">
          <TrendingUp size={15} className="text-slate-500" /> Enrollment by Level
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {levelBreakdown.map((lv) => (
            <div key={lv.level} className={`bg-white border border-slate-200 rounded-xl p-4 border-l-4 ${lv.color}`}>
              <p className="text-base font-semibold text-slate-800 mb-3">{lv.level}</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-2xl font-bold text-slate-700">{lv.students}</p>
                  <p className="text-xs text-slate-400">Students</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-700">{lv.classes}</p>
                  <p className="text-xs text-slate-400">Classes</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-700">{lv.courses}</p>
                  <p className="text-xs text-slate-400">Courses</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3 flex items-center gap-2">
          <Activity size={15} className="text-slate-500" /> Recent Activity
        </h2>
        <ul className="divide-y divide-slate-100">
          {recentActivities.length === 0 ? (
            <li className="py-4 text-sm text-slate-400 text-center">No recent activity yet.</li>
          ) : (
            recentActivities.map((a, i) => (
              <li key={i} className="flex items-center justify-between py-2.5 gap-4">
                <div className="min-w-0">
                  <span className="text-sm font-medium text-slate-700">{a.event}</span>
                  <span className="text-slate-400 mx-1">·</span>
                  <span className="text-sm text-slate-500">{a.detail}</span>
                </div>
                <span className="flex-shrink-0 text-xs text-slate-400">{a.time}</span>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
