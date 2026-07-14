import { pgTable, text, integer, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { assignments } from "./assignments";
import { users } from "./users";
import { assignmentQuestions } from "./assignments";

export const submissionStatusEnum = pgEnum("submission_status", [
  "submitted",
  "graded",
  "late",
]);

export const submissions = pgTable("submissions", {
  id: text("id").primaryKey(),
  assignmentId: text("assignment_id")
    .notNull()
    .references(() => assignments.id, { onDelete: "cascade" }),
  studentId: text("student_id")
    .notNull()
    .references(() => users.id),
  note: text("note").notNull().default(""),
  attemptNumber: integer("attempt_number").notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  status: submissionStatusEnum("status").notNull().default("submitted"),
  mcqScore: integer("mcq_score"),
  theoryAnswer: text("theory_answer"),
  previewUrl: text("preview_url"),
});

export const submissionFiles = pgTable("submission_files", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id")
    .notNull()
    .references(() => submissions.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  size: integer("size").notNull(),
  type: text("type").notNull(),
  path: text("path").notNull(),
  url: text("url"),
});

export const submissionAnswers = pgTable("submission_answers", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id")
    .notNull()
    .references(() => submissions.id, { onDelete: "cascade" }),
  questionId: text("question_id")
    .notNull()
    .references(() => assignmentQuestions.id, { onDelete: "cascade" }),
  selected: text("selected").notNull(),
});

export const grades = pgTable("grades", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id")
    .notNull()
    .references(() => submissions.id, { onDelete: "cascade" })
    .unique(),
  rubric: text("rubric").notNull(), // JSON string
  totalScore: integer("total_score").notNull(),
  feedback: text("feedback").notNull().default(""),
  gradedBy: text("graded_by")
    .notNull()
    .references(() => users.id),
  gradedAt: timestamp("graded_at", { withTimezone: true }).notNull().defaultNow(),
});
