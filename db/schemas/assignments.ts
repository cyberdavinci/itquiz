import { pgTable, text, integer, pgEnum } from "drizzle-orm/pg-core";
import { classGroups } from "./classes";
import { modules } from "./courses";

export const assignmentCategoryEnum = pgEnum("assignment_category", [
  "assignment",
  "test1",
  "test2",
  "test3",
  "exam",
]);

export const assignmentTypeEnum = pgEnum("assignment_type", [
  "practical",
  "mcq",
  "theory",
  "mixed",
]);

export const practicalFormatEnum = pgEnum("practical_format", [
  "web",
  "word",
  "excel",
  "powerpoint",
  "pdf",
  "other",
]);

export const assignmentStatusEnum = pgEnum("assignment_status", [
  "draft",
  "published",
  "closed",
]);

export const assignments = pgTable("assignments", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  classId: text("class_id")
    .notNull()
    .references(() => classGroups.id, { onDelete: "cascade" }),
  moduleId: text("module_id")
    .notNull()
    .references(() => modules.id),
  category: assignmentCategoryEnum("category").notNull(),
  type: assignmentTypeEnum("type").notNull(),
  practicalFormat: practicalFormatEnum("practical_format"),
  instructionFile: text("instruction_file"),
  dueDate: text("due_date").notNull(),
  passMark: integer("pass_mark").notNull(),
  maxScore: integer("max_score").notNull(),
  attemptLimit: integer("attempt_limit").notNull(),
  theoryPrompt: text("theory_prompt"),
  status: assignmentStatusEnum("status").notNull().default("draft"),
  submittedCount: integer("submitted_count").notNull().default(0),
  gradedCount: integer("graded_count").notNull().default(0),
});

export const assignmentQuestions = pgTable("assignment_questions", {
  id: text("id").primaryKey(),
  assignmentId: text("assignment_id")
    .notNull()
    .references(() => assignments.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  options: text("options").array().notNull(),
  correctOption: text("correct_option").notNull(),
});
