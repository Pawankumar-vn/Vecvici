import { db } from "../db";
import { user, focusSession } from "../db/schema";

async function main() {
  console.log("Fetching users...");
  const users = await db.select().from(user);
  console.log(`Found ${users.length} users:`);
  for (const u of users) {
    console.log(`- ${u.name} (${u.email}) [ID: ${u.id}]`);
  }

  console.log("\nFetching focus sessions...");
  const sessions = await db.select().from(focusSession).limit(10);
  console.log(`Found ${sessions.length} sessions (showing max 10):`);
  for (const s of sessions) {
    console.log(`- User ID: ${s.userId}, Duration: ${s.durationSec}s, Date: ${s.completedAt}`);
  }
}

main().catch(console.error);
