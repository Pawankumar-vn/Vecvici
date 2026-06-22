import { db } from "../db";
import { focusSession, user } from "../db/schema";

async function main() {
  const users = await db.select().from(user);
  if (users.length === 0) {
    console.log("No users found to seed focus sessions.");
    return;
  }

  // Clear existing focus sessions to ensure clean seeding
  await db.delete(focusSession);

  console.log(`Seeding focus sessions for ${users.length} users...`);
  
  // Set dates in the current month
  const now = new Date();
  
  const sessionsToInsert = [];
  for (const u of users) {
    // Generate between 3 to 8 sessions for each user to populate the monthly leaderboard
    // Give some users higher focus hours to make a nice spread
    const modifier = u.name.includes("Tester") ? 1.5 : u.name.includes("deviant") ? 2.5 : 1.0;
    const numSessions = Math.floor(Math.random() * 6) + 4;
    for (let i = 0; i < numSessions; i++) {
      const day = Math.floor(Math.random() * Math.max(now.getDate(), 1)) + 1;
      const completedAt = new Date(now.getFullYear(), now.getMonth(), Math.min(day, 28), Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
      
      // Duration: 1 hour to 8 hours * modifier
      const durationSec = Math.round((Math.floor(Math.random() * 25200) + 3600) * modifier);
      
      sessionsToInsert.push({
        id: crypto.randomUUID(),
        userId: u.id,
        labelName: "General",
        durationSec,
        completedAt,
      });
    }
  }

  await db.insert(focusSession).values(sessionsToInsert);
  console.log(`Successfully seeded ${sessionsToInsert.length} focus sessions!`);
}

main().catch(console.error);
