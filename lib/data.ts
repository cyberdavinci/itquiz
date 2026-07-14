"use client";
import { create } from "zustand";
import type { UserRole } from "@/db/schemas";

// ─── Types ───────────────────────────────────────────────────────────────────

export type { UserRole };

export interface User {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  level?: "Foundation" | "Certificate" | "Diploma";
  status: "active" | "suspended";
  joinedAt: string;
}

export interface Invite {
  id: string;
  email: string;
  role: UserRole;
  classIds: string[];
  invitedBy: string;
  status: "pending" | "used" | "expired";
  createdAt: string;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  level: "Foundation" | "Certificate" | "Diploma" | "Standalone";
  durationMonths: number;
}

export interface Module {
  id: string;
  code: string;
  title: string;
  description: string;
}

export interface ClassGroup {
  id: string;
  code: string;
  year: string;
  courseId: string;
  roomId: string;
  teacherId: string;
  moduleIds: string[];
  studentCount: number;
  startDate: string;
  endDate: string;
  status: "active" | "completed" | "upcoming";
}

export type AssignmentCategory = "assignment" | "test1" | "test2" | "test3" | "exam";
export type AssignmentType = "practical" | "mcq" | "theory" | "mixed";
export type PracticalFormat = "web" | "word" | "excel" | "powerpoint" | "pdf" | "other";

export interface MCQOption { text: string; isCorrect: boolean }
export interface MCQQuestion { id: string; text: string; options: MCQOption[] }

export interface Assignment {
  id: string;
  title: string;
  classId: string;
  moduleId: string;
  category: AssignmentCategory;
  type: AssignmentType;
  practicalFormat?: PracticalFormat;
  instructionFile?: string;
  dueDate: string;
  passMark: number;
  maxScore: number;
  attemptLimit: number;
  questions?: MCQQuestion[];
  theoryPrompt?: string;
  status: "draft" | "published" | "closed";
  submittedCount: number;
  gradedCount: number;
}

export interface SubmittedFile {
  name: string;
  size: number;
  type: string;
  path: string;
  url?: string;
}

export interface MCQAnswer {
  questionId: string;
  selected: string;
}

export type SubmissionStatus = "submitted" | "graded" | "late";

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  files: SubmittedFile[];
  note: string;
  answers?: MCQAnswer[];
  mcqScore?: number;
  theoryAnswer?: string;
  previewUrl?: string;
  attemptNumber: number;
  submittedAt: string;
  status: SubmissionStatus;
}

export interface Grade {
  id: string;
  submissionId: string;
  rubric: { layout?: number; css?: number; quality?: number; mcq?: number; theory?: number };
  totalScore: number;
  feedback: string;
  gradedBy: string;
  gradedAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  classId: string;
  status: "active" | "completed" | "dropped";
}

export interface Certificate {
  id: string;
  studentId: string;
  studentName: string;
  level: string;
  program: string;
  issuedAt: string;
  status: "active" | "revoked";
}

export interface TimetableSession {
  id: string;
  classId: string;
  moduleId: string;
  teacherId: string;
  roomId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  recurring: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  status: "active" | "inactive";
  classCode?: string;
  classYear?: string;
  moduleCode?: string;
  moduleTitle?: string;
  teacherName?: string;
  roomName?: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

let _nextId = 100;
function uid(prefix = "gen") {
  return `${prefix}_${++_nextId}`;
}

function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let out = "";
  for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out.match(/.{1,5}/g)?.join("-") ?? out;
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

// ─── Initial state ─────────────────────────────────────────────────────────────
// No seed data here. All data comes from the live API via SWR hooks.

const EMPTY_USERS: User[] = [];
const EMPTY_INVITES: Invite[] = [];
const EMPTY_ROOMS: Room[] = [];
const EMPTY_COURSES: Course[] = [];
const EMPTY_MODULES: Module[] = [];
const EMPTY_CLASSES: ClassGroup[] = [];
const EMPTY_ASSIGNMENTS: Assignment[] = [];
const EMPTY_SUBMISSIONS: Submission[] = [];
const EMPTY_GRADES: Grade[] = [];
const EMPTY_ENROLLMENTS: Enrollment[] = [];
const EMPTY_CERTIFICATES: Certificate[] = [];
const EMPTY_TIMETABLE: TimetableSession[] = [];

// ─── Store ───────────────────────────────────────────────────────────────────

interface DataState {
  users: User[];
  invites: Invite[];
  rooms: Room[];
  courses: Course[];
  modules: Module[];
  classes: ClassGroup[];
  assignments: Assignment[];
  submissions: Submission[];
  grades: Grade[];
  enrollments: Enrollment[];
  certificates: Certificate[];
  timetable: TimetableSession[];

  // Users
  addUser: (u: Omit<User, "id">) => User;
  updateUser: (id: string, patch: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Invites
  addInvite: (invite: Omit<Invite, "id" | "createdAt">) => Promise<{ invite: Invite; emailSent: boolean }>;
  consumeInvite: (code: string, name: string, password: string) => User | null;

  // Rooms / Courses / Modules / Classes / Assignments
  addRoom: (r: Omit<Room, "id">) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  addCourse: (c: Omit<Course, "id">) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  addModule: (m: Omit<Module, "id">) => Promise<void>;
  deleteModule: (id: string) => Promise<void>;
  addClass: (c: Omit<ClassGroup, "id">) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  addAssignment: (a: Omit<Assignment, "id">) => Promise<Assignment>;
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;

  // Submissions
  addSubmission: (s: Omit<Submission, "id" | "submittedAt">) => Promise<Submission>;
  updateSubmission: (id: string, patch: Partial<Submission>) => void;

  // Grades
  addGrade: (g: Omit<Grade, "id" | "gradedAt">) => Promise<Grade>;
  updateGrade: (id: string, patch: Partial<Grade>) => void;

  // Enrollments / Certificates
  addEnrollment: (e: Omit<Enrollment, "id">) => void;
  deleteEnrollment: (id: string) => void;
  addCertificate: (c: Omit<Certificate, "id">) => void;

  // Timetable
  addTimetable: (t: Omit<TimetableSession, "id">) => Promise<TimetableSession>;
  deleteTimetable: (id: string) => Promise<void>;

  // Sync with backend API
  syncFromApi: () => Promise<void>;
}

type EntityMap = {
  users: User;
  invites: Invite;
  rooms: Room;
  courses: Course;
  modules: Module;
  classes: ClassGroup;
  assignments: Assignment;
  submissions: Submission;
  grades: Grade;
  enrollments: Enrollment;
  certificates: Certificate;
  timetable: TimetableSession;
};

type ArrayKeys = keyof EntityMap;

function makeStore(set: (fn: (state: DataState) => Partial<DataState>) => void, get: () => DataState): DataState {
  const updateOne = <K extends ArrayKeys>(key: K, id: string, patch: Partial<EntityMap[K]>) => {
    set((s) => ({
      [key]: (s[key] as unknown as { id: string }[]).map((item) => (item.id === id ? { ...item, ...patch } : item)),
    } as Partial<DataState>));
  };

  return {
    users: EMPTY_USERS,
    invites: EMPTY_INVITES,
    rooms: EMPTY_ROOMS,
    courses: EMPTY_COURSES,
    modules: EMPTY_MODULES,
    classes: EMPTY_CLASSES,
    assignments: EMPTY_ASSIGNMENTS,
    submissions: EMPTY_SUBMISSIONS,
    grades: EMPTY_GRADES,
    enrollments: EMPTY_ENROLLMENTS,
    certificates: EMPTY_CERTIFICATES,
    timetable: EMPTY_TIMETABLE,

    addUser: (u) => {
      const user = { ...u, id: uid("u") };
      set((s) => ({ users: [...s.users, user] }));
      return user;
    },
    updateUser: (id, patch) => updateOne("users", id, patch),
    deleteUser: (id) => set((s) => ({ users: s.users.filter((u) => u.id !== id) })),

    addInvite: async (invite) => {
      try {
        const res = await fetch("/api/invites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(invite),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create invite");
        const full = data.invite as Invite;
        set((s) => ({ invites: [...s.invites, full] }));
        return { invite: full, emailSent: (data.emailSent as boolean) ?? false };
      } catch (err) {
        console.error("addInvite API error:", err);
        const full: Invite = { ...invite, id: generateInviteCode(), createdAt: new Date().toISOString() };
        set((s) => ({ invites: [...s.invites, full] }));
        return { invite: full, emailSent: false };
      }
    },

    consumeInvite: (code, name, password) => {
      const s = get();
      const invite = s.invites.find((i) => i.id === code.toUpperCase().replace(/\s/g, "") && i.status === "pending");
      if (!invite) return null;
      if (s.users.some((u) => u.email.toLowerCase() === invite.email.toLowerCase())) return null;

      const user: User = {
        id: uid("u"),
        name,
        email: invite.email,
        roles: [invite.role],
        status: "active",
        joinedAt: todayStr(),
        level: invite.role === "student" ? "Foundation" : undefined,
      };

      set((state) => {
        const newEnrollments: Enrollment[] = [];
        invite.classIds.forEach((classId) => {
          if (!state.enrollments.some((e) => e.studentId === user.id && e.classId === classId)) {
            newEnrollments.push({ id: uid("e"), studentId: user.id, classId, status: "active" });
          }
        });
        return {
          users: [...state.users, user],
          invites: state.invites.map((i) => (i.id === invite.id ? { ...i, status: "used" as const } : i)),
          enrollments: [...state.enrollments, ...newEnrollments],
        };
      });

      return user;
    },

    addRoom: async (r) => {
      try {
        const res = await fetch("/api/rooms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create room");
        const room = data.room as Room;
        set((s) => ({ rooms: [...s.rooms, room] }));
      } catch (err) {
        console.error("addRoom API error:", err);
        set((s) => ({ rooms: [...s.rooms, { ...r, id: uid() }] }));
      }
    },
    deleteRoom: async (id) => {
      try {
        await fetch(`/api/rooms?id=${id}`, { method: "DELETE" });
      } catch (err) {
        console.error("deleteRoom API error:", err);
      }
      set((s) => ({ rooms: s.rooms.filter((r) => r.id !== id) }));
    },

    addCourse: async (c) => {
      try {
        const res = await fetch("/api/courses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create course");
        const course = data.course as Course;
        set((s) => ({ courses: [...s.courses, course] }));
      } catch (err) {
        console.error("addCourse API error:", err);
        set((s) => ({ courses: [...s.courses, { ...c, id: uid() }] }));
      }
    },
    deleteCourse: async (id) => {
      try {
        await fetch(`/api/courses?id=${id}`, { method: "DELETE" });
      } catch (err) {
        console.error("deleteCourse API error:", err);
      }
      set((s) => ({ courses: s.courses.filter((c) => c.id !== id) }));
    },

    addModule: async (m) => {
      try {
        const res = await fetch("/api/modules", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(m) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create module");
        const module = data.module as Module;
        set((s) => ({ modules: [...s.modules, module] }));
      } catch (err) {
        console.error("addModule API error:", err);
        set((s) => ({ modules: [...s.modules, { ...m, id: uid() }] }));
      }
    },
    deleteModule: async (id) => {
      try {
        await fetch(`/api/modules?id=${id}`, { method: "DELETE" });
      } catch (err) {
        console.error("deleteModule API error:", err);
      }
      set((s) => ({ modules: s.modules.filter((m) => m.id !== id) }));
    },

    addClass: async (c) => {
      try {
        const res = await fetch("/api/classes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create class");
        const cls = data.class as ClassGroup;
        set((s) => ({ classes: [...s.classes, cls] }));
      } catch (err) {
        console.error("addClass API error:", err);
        set((s) => ({ classes: [...s.classes, { ...c, id: uid() }] }));
      }
    },
    deleteClass: async (id) => {
      try {
        await fetch(`/api/classes?id=${id}`, { method: "DELETE" });
      } catch (err) {
        console.error("deleteClass API error:", err);
      }
      set((s) => ({ classes: s.classes.filter((c) => c.id !== id) }));
    },

    addAssignment: async (a) => {
      const payload: any = { ...a };
      if (a.questions?.length) {
        payload.questions = a.questions.map((q: any) => ({
          text: q.text,
          options: q.options.map((o: any) => o.text),
          correctOption: q.options.find((o: any) => o.isCorrect)?.text ?? q.options[0]?.text ?? "",
        }));
      }

      try {
        const res = await fetch("/api/assignments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create assignment");
        const assignment = { ...a, ...data.assignment, questions: a.questions } as Assignment;
        set((s) => ({ assignments: [...s.assignments, assignment] }));
        return assignment;
      } catch (err) {
        console.error("addAssignment API error:", err);
        const assignment = { ...a, id: uid("a") };
        set((s) => ({ assignments: [...s.assignments, assignment] }));
        return assignment;
      }
    },
    updateAssignment: (id, patch) => updateOne("assignments", id, patch),

    addSubmission: async (sub) => {
      try {
        const res = await fetch("/api/submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sub),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to submit");
        const submission = data.submission as Submission;
        set((s) => {
          const assignment = s.assignments.find((a) => a.id === submission.assignmentId);
          return {
            submissions: [...s.submissions, submission],
            assignments: assignment
              ? s.assignments.map((a) => (a.id === assignment.id ? { ...a, submittedCount: a.submittedCount + 1 } : a))
              : s.assignments,
          };
        });
        return submission;
      } catch (err) {
        console.error("addSubmission API error:", err);
        const submission: Submission = { ...sub, id: uid("s"), submittedAt: new Date().toISOString() };
        set((s) => {
          const assignment = s.assignments.find((a) => a.id === submission.assignmentId);
          return {
            submissions: [...s.submissions, submission],
            assignments: assignment
              ? s.assignments.map((a) => (a.id === assignment.id ? { ...a, submittedCount: a.submittedCount + 1 } : a))
              : s.assignments,
          };
        });
        return submission;
      }
    },
    updateSubmission: (id, patch) => updateOne("submissions", id, patch),

    addGrade: async (g) => {
      try {
        const res = await fetch("/api/grades", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(g),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to grade");
        const grade = data.grade as Grade;
        set((s) => {
          const submission = s.submissions.find((sub) => sub.id === grade.submissionId);
          const assignment = submission ? s.assignments.find((a) => a.id === submission.assignmentId) : undefined;
          return {
            grades: [...s.grades, grade],
            submissions: submission
              ? s.submissions.map((sub) => (sub.id === submission.id ? { ...sub, status: "graded" as const } : sub))
              : s.submissions,
            assignments: assignment
              ? s.assignments.map((a) => (a.id === assignment.id ? { ...a, gradedCount: a.gradedCount + 1 } : a))
              : s.assignments,
          };
        });
        return grade;
      } catch (err) {
        console.error("addGrade API error:", err);
        const grade: Grade = { ...g, id: uid("g"), gradedAt: new Date().toISOString() };
        set((s) => {
          const submission = s.submissions.find((sub) => sub.id === grade.submissionId);
          const assignment = submission ? s.assignments.find((a) => a.id === submission.assignmentId) : undefined;
          return {
            grades: [...s.grades, grade],
            submissions: submission
              ? s.submissions.map((sub) => (sub.id === submission.id ? { ...sub, status: "graded" as const } : sub))
              : s.submissions,
            assignments: assignment
              ? s.assignments.map((a) => (a.id === assignment.id ? { ...a, gradedCount: a.gradedCount + 1 } : a))
              : s.assignments,
          };
        });
        return grade;
      }
    },
    updateGrade: (id, patch) => updateOne("grades", id, patch),

    addEnrollment: async (e) => {
      try {
        const res = await fetch("/api/enrollments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create enrollment");
        const enrollment = data.enrollment as Enrollment;
        set((s) => ({ enrollments: [...s.enrollments, enrollment] }));
      } catch (err) {
        console.error("addEnrollment API error:", err);
        set((s) => ({ enrollments: [...s.enrollments, { ...e, id: uid("e") }] }));
      }
    },
    deleteEnrollment: async (id) => {
      try {
        await fetch(`/api/enrollments?id=${id}`, { method: "DELETE" });
      } catch (err) {
        console.error("deleteEnrollment API error:", err);
      }
      set((s) => ({ enrollments: s.enrollments.filter((e) => e.id !== id) }));
    },

    addCertificate: async (c) => {
      try {
        const res = await fetch("/api/certificates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create certificate");
        const certificate = data.certificate as Certificate;
        set((s) => ({ certificates: [...s.certificates, certificate] }));
      } catch (err) {
        console.error("addCertificate API error:", err);
        set((s) => ({ certificates: [...s.certificates, { ...c, id: uid("cert") }] }));
      }
    },

    addTimetable: async (t) => {
      try {
        const res = await fetch("/api/timetable", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(t),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create timetable session");
        const session = data.session as TimetableSession;
        set((s) => ({ timetable: [...s.timetable, { ...t, ...session }] }));
        return session;
      } catch (err) {
        console.error("addTimetable API error:", err);
        const session = { ...t, id: uid("tt") } as TimetableSession;
        set((s) => ({ timetable: [...s.timetable, session] }));
        return session;
      }
    },
    deleteTimetable: async (id) => {
      try {
        await fetch(`/api/timetable?id=${id}`, { method: "DELETE" });
      } catch (err) {
        console.error("deleteTimetable API error:", err);
      }
      set((s) => ({ timetable: s.timetable.filter((t) => t.id !== id) }));
    },

    syncFromApi: async () => {
      const safeJson = async (res: Response, key: string) => {
        try {
          if (!res.ok) {
            console.warn(`API sync skipped for ${key}: HTTP ${res.status}`);
            return {};
          }
          return await res.json();
        } catch {
          return {};
        }
      };

      try {
        const [
          usersRes,
          invitesRes,
          roomsRes,
          coursesRes,
          modulesRes,
          classesRes,
          assignmentsRes,
          submissionsRes,
          gradesRes,
          enrollmentsRes,
          certificatesRes,
          timetableRes,
        ] = await Promise.all([
          fetch("/api/users"),
          fetch("/api/invites"),
          fetch("/api/rooms"),
          fetch("/api/courses"),
          fetch("/api/modules"),
          fetch("/api/classes"),
          fetch("/api/assignments"),
          fetch("/api/submissions"),
          fetch("/api/grades"),
          fetch("/api/enrollments"),
          fetch("/api/certificates"),
          fetch("/api/timetable"),
        ]);

        const results = await Promise.all([
          safeJson(usersRes, "users"),
          safeJson(invitesRes, "invites"),
          safeJson(roomsRes, "rooms"),
          safeJson(coursesRes, "courses"),
          safeJson(modulesRes, "modules"),
          safeJson(classesRes, "classes"),
          safeJson(assignmentsRes, "assignments"),
          safeJson(submissionsRes, "submissions"),
          safeJson(gradesRes, "grades"),
          safeJson(enrollmentsRes, "enrollments"),
          safeJson(certificatesRes, "certificates"),
          safeJson(timetableRes, "timetable"),
        ]);

        set(() => ({
          users: results[0].users ?? [],
          invites: results[1].invites ?? [],
          rooms: results[2].rooms ?? [],
          courses: results[3].courses ?? [],
          modules: results[4].modules ?? [],
          classes: results[5].classes ?? [],
          assignments: results[6].assignments ?? [],
          submissions: results[7].submissions ?? [],
          grades: results[8].grades ?? [],
          enrollments: results[9].enrollments ?? [],
          certificates: results[10].certificates ?? [],
          timetable: results[11].timetable ?? [],
        }));
      } catch (err) {
        console.error("Failed to sync store from API:", err);
      }
    },
  };
}

export const useDataStore = create<DataState>()((set, get) =>
  makeStore(set as unknown as (fn: (state: DataState) => Partial<DataState>) => void, get)
);
