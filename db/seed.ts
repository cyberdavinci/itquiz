import "dotenv/config";
import { sql } from "drizzle-orm";
import { getSeedDb } from "./db-seed";
import {
  users,
  invites,
  rooms,
  courses,
  modules,
  classGroups,
  classModules,
  assignments,
  assignmentQuestions,
  submissions,
  submissionFiles,
  submissionAnswers,
  grades,
  enrollments,
  certificates,
  timetable,
} from "./schemas";
import { hashPassword } from "@/lib/auth-session";
import { generateId } from "@/lib/ids";

async function seed() {
  const db = getSeedDb();

  // Wipe existing seedable data so re-running the seed starts clean
  await db.execute(sql`
    TRUNCATE TABLE
      ${submissionAnswers},
      ${submissionFiles},
      ${grades},
      ${submissions},
      ${enrollments},
      ${certificates},
      ${timetable},
      ${assignmentQuestions},
      ${assignments},
      ${classModules},
      ${classGroups},
      ${modules},
      ${courses},
      ${rooms},
      ${invites},
      ${users}
    RESTART IDENTITY CASCADE;
  `);

  const adminPasswordHash = await hashPassword("cyber@123");

  await db.insert(users).values({
    id: generateId("u"),
    name: "System Admin",
    email: "ebrimaa2ray@gmail.com",
    roles: ["admin"],
    status: "active",
    passwordHash: adminPasswordHash,
    emailVerified: true,
  });

  console.log("Seeding complete: initial admin created.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
