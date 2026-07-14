import { pgTable, text, timestamp, pgEnum, boolean } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "student",
  "teacher",
  "reviewer",
  "admin",
  "finance",
  "developer",
]);

export type UserRole =
  | "student"
  | "teacher"
  | "reviewer"
  | "admin"
  | "finance"
  | "developer";

export const userStatusEnum = pgEnum("user_status", ["active", "suspended"]);
export const levelEnum = pgEnum("level", [
  "Foundation",
  "Certificate",
  "Diploma",
  "Standalone",
]);
export const inviteStatusEnum = pgEnum("invite_status", [
  "pending",
  "used",
  "expired",
]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  roles: userRoleEnum("roles").array().notNull().default(["student"]),
  level: levelEnum("level"),
  status: userStatusEnum("status").notNull().default("active"),
  passwordHash: text("password_hash").notNull(),
  emailVerified: boolean("email_verified").notNull().default(false),
  emailOtpHash: text("email_otp_hash"),
  emailOtpExpiresAt: timestamp("email_otp_expires_at", { withTimezone: true }),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const invites = pgTable("invites", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  role: userRoleEnum("role").notNull(),
  classIds: text("class_ids").array().notNull().default([]),
  invitedBy: text("invited_by").notNull().references(() => users.id),
  status: inviteStatusEnum("status").notNull().default("pending"),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
