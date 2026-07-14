import { pgTable, text, integer, pgEnum, boolean } from "drizzle-orm/pg-core";
import { users } from "./users";
import { modules } from "./courses";
import { rooms } from "./rooms";
import { classGroups } from "./classes";

export const timetableStatusEnum = pgEnum("timetable_status", [
  "active",
  "inactive",
]);

export const timetable = pgTable("timetable", {
  id: text("id").primaryKey(),
  classId: text("class_id")
    .notNull()
    .references(() => classGroups.id, { onDelete: "cascade" }),
  moduleId: text("module_id")
    .notNull()
    .references(() => modules.id, { onDelete: "cascade" }),
  teacherId: text("teacher_id")
    .notNull()
    .references(() => users.id),
  roomId: text("room_id")
    .notNull()
    .references(() => rooms.id),
  dayOfWeek: integer("day_of_week").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  recurring: boolean("recurring").notNull().default(true),
  effectiveFrom: text("effective_from").notNull(),
  effectiveTo: text("effective_to"),
  status: timetableStatusEnum("status").notNull().default("active"),
});
