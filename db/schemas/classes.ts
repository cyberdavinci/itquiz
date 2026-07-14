import { pgTable, text, integer, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./users";
import { courses, modules } from "./courses";
import { rooms } from "./rooms";

export const classStatusEnum = pgEnum("class_status", [
  "active",
  "completed",
  "upcoming",
]);

export const enrollmentStatusEnum = pgEnum("enrollment_status", [
  "active",
  "completed",
  "dropped",
]);

export const classGroups = pgTable("class_groups", {
  id: text("id").primaryKey(),
  code: text("code").notNull(),
  year: text("year").notNull(),
  courseId: text("course_id")
    .notNull()
    .references(() => courses.id),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id),
  teacherId: text("teacher_id")
    .notNull()
    .references(() => users.id),
  studentCount: integer("student_count").notNull().default(0),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  status: classStatusEnum("status").notNull().default("active"),
});

export const classModules = pgTable("class_modules", {
  id: text("id").primaryKey(),
  classId: text("class_id")
    .notNull()
    .references(() => classGroups.id, { onDelete: "cascade" }),
  moduleId: text("module_id")
    .notNull()
    .references(() => modules.id, { onDelete: "cascade" }),
});

export const enrollments = pgTable("enrollments", {
  id: text("id").primaryKey(),
  studentId: text("student_id")
    .notNull()
    .references(() => users.id),
  classId: text("class_id")
    .notNull()
    .references(() => classGroups.id, { onDelete: "cascade" }),
  status: enrollmentStatusEnum("status").notNull().default("active"),
});
