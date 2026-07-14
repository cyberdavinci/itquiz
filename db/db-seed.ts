import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export function getSeedDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  const client = postgres(process.env.DATABASE_URL, {
    prepare: false,
    max: 1,
    idle_timeout: 20,
  });
  return drizzle(client);
}
