"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserRole, User } from "@/lib/data";
export type { UserRole } from "@/lib/data";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roles: UserRole[];
  level?: string;
  initials: string;
}

interface AuthState {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: "edutrack-auth" }
  )
);

export function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

export function buildAuthUser(
  user: Pick<User, "id" | "name" | "email" | "roles" | "level" | "status">,
  primaryRole?: UserRole
): AuthUser {
  const role = primaryRole ?? user.roles[0];
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    roles: user.roles,
    level: user.level,
    initials: getInitials(user.name),
  };
}

export function getDashboardPath(role: UserRole): string {
  return `/dashboard/${role}`;
}
