import { loadEnvConfig } from "@next/env";
import { connectDB, disconnectDB } from "../src/lib/server/db";
import { runSeed } from "../src/lib/server/seed/seedService";

async function main() {
  loadEnvConfig(process.cwd());

  const includeDemoUsers = process.env.SEED_DEMO === "true";
  console.log(`AgriSmart Sri Lanka database seed starting (SEED_DEMO=${includeDemoUsers})...`);

  await connectDB();
  const result = await runSeed({ includeDemoUsers });

  console.log("Seed completed successfully. Collection counts:");
  for (const [collection, count] of Object.entries(result.counts)) {
    console.log(`  - ${collection}: ${count}`);
  }

  await disconnectDB();
  process.exit(0);
}

main().catch(async (err) => {
  console.error("Database seed failed:", err instanceof Error ? err.message : err);
  await disconnectDB().catch(() => undefined);
  process.exit(1);
});
