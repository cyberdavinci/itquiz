import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { levelEnum } from "./users";

export const courses = pgTable("courses", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  level: levelEnum("level").notNull(),
  durationMonths: integer("duration_months").notNull(),
});

export const modules = pgTable("modules", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
});
