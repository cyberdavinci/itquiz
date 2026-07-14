"use client";

import useSWR from "swr";
import { fetcher, swrOptions } from "./swr-config";
import type {
  User,
  Invite,
  Room,
  Course,
  Module,
  ClassGroup,
  Assignment,
  Submission,
  Grade,
  Enrollment,
  Certificate,
  TimetableSession,
} from "./data";

function useApi<T>(key: string | null) {
  return useSWR<T>(key, fetcher, swrOptions);
}

export function useUsers() {
  return useApi<{ users: User[] }>("/api/users");
}

export function useInvites() {
  return useApi<{ invites: Invite[] }>("/api/invites");
}

export function useRooms() {
  return useApi<{ rooms: Room[] }>("/api/rooms");
}

export function useCourses() {
  return useApi<{ courses: Course[] }>("/api/courses");
}

export function useModules() {
  return useApi<{ modules: Module[] }>("/api/modules");
}

export function useClasses() {
  return useApi<{ classes: ClassGroup[] }>("/api/classes");
}

export function useAssignments() {
  return useApi<{ assignments: Assignment[] }>("/api/assignments");
}

export function useSubmissions() {
  return useApi<{ submissions: Submission[] }>("/api/submissions");
}

export function useGrades() {
  return useApi<{ grades: Grade[] }>("/api/grades");
}

export function useEnrollments() {
  return useApi<{ enrollments: Enrollment[] }>("/api/enrollments");
}

export function useCertificates() {
  return useApi<{ certificates: Certificate[] }>("/api/certificates");
}

export function useTimetable() {
  return useApi<{ timetable: TimetableSession[] }>("/api/timetable");
}
