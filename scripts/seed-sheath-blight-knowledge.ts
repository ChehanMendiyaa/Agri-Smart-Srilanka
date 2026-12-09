import { loadEnvConfig } from "@next/env";
import { DiseaseKnowledge } from "../src/lib/server/models";
import { connectDB, disconnectDB } from "../src/lib/server/db";
import { DISEASE_KNOWLEDGE_SEED } from "../src/lib/data/demoDiseaseKnowledge";

async function main() {
  loadEnvConfig(process.cwd());
  const entry = DISEASE_KNOWLEDGE_SEED.find((record) => record.id === "rice-sheath-blight");
  if (!entry?.verified || !entry.sourceUrl || !entry.retrievedAt || !entry.asOfDate) {
    throw new Error("Source-verified rice sheath blight entry is missing required provenance.");
  }

  await connectDB();
  await DiseaseKnowledge.updateOne(
    { id: entry.id },
    {
      $set: {
        ...entry,
        source: entry.source,
        sourceUrl: entry.sourceUrl,
        retrievedAt: new Date(entry.retrievedAt),
        asOfDate: new Date(entry.asOfDate),
        verified: entry.verified === true,
      },
    },
    { upsert: true, runValidators: true }
  );
  console.log("Updated verified rice sheath blight guidance from Sri Lanka DOA RRDI.");
}

main()
  .catch((error) => {
    console.error("Could not update rice sheath blight guidance:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB().catch(() => undefined);
  });
