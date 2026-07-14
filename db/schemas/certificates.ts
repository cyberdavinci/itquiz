import { pgTable, text, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";

export const certificateStatusEnum = pgEnum("certificate_status", [
  "active",
  "revoked",
]);

export const certificates = pgTable("certificates", {
  id: text("id").primaryKey(),
  studentId: text("student_id")
    .notNull()
    .references(() => users.id),
  studentName: text("student_name").notNull(),
  level: text("level").notNull(),
  program: text("program").notNull(),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  status: certificateStatusEnum("status").notNull().default("active"),
});
