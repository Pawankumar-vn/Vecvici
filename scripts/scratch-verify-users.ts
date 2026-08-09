import { db } from "../db";
import { user } from "../db/schema";

async function main() {
  console.log("Verifying all users...");
  await db.update(user).set({ emailVerified: true });
  console.log("All users set to emailVerified = true!");
}

main().catch(console.error);
