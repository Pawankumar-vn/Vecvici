import { db } from "../db";
import { verification } from "../db/schema";
import { eq, desc } from "drizzle-orm";

async function run() {
  const email = process.argv[2];
  if (!email) {
    console.error("Please supply an email address.");
    process.exit(1);
  }
  
  try {
    const result = await db
      .select()
      .from(verification)
      .where(eq(verification.identifier, email))
      .orderBy(desc(verification.expiresAt))
      .limit(1);

    if (result.length > 0) {
      console.log("TOKEN_FOUND:", result[0].value);
      process.exit(0);
    } else {
      console.error("No token found for email:", email);
      process.exit(1);
    }
  } catch (err: any) {
    console.error("Database query failed:", err.message || err);
    process.exit(1);
  }
}

run();
