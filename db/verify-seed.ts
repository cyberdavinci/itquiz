import "dotenv/config";
import { getSeedDb } from "./db-seed";
import { users } from "./schemas";

async function main() {
  const db = getSeedDb();
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, roles: users.roles }).from(users).orderBy(users.id);
  console.log("Users in database:");
  console.table(rows);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
