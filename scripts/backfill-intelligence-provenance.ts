import { loadEnvConfig } from "@next/env";
import { DiseaseKnowledge } from "../src/lib/server/models";
import { connectDB, disconnectDB } from "../src/lib/server/db";

const missingProvenanceQuery = {
  $or: [
    { sourceUrl: { $exists: false } },
    { sourceUrl: null },
    { sourceUrl: "" },
    { retrievedAt: { $exists: false } },
    { retrievedAt: null },
    { asOfDate: { $exists: false } },
    { asOfDate: null },
    { verified: { $exists: false } },
    { verified: null },
  ],
};

async function main() {
  loadEnvConfig(process.cwd());
  await connectDB();

  const records = await DiseaseKnowledge.collection
    .find(missingProvenanceQuery, {
      projection: { id: 1, cropId: 1, diseaseName: 1, sourceUrl: 1, retrievedAt: 1, asOfDate: 1 },
    })
    .toArray();

  if (records.length === 0) {
    console.log("No disease knowledge records are missing required provenance.");
    return;
  }

  const result = await DiseaseKnowledge.collection.updateMany(
    missingProvenanceQuery,
    { $set: { verified: false } }
  );

  const manualReview = records.map((record) => {
    const missing: string[] = [];
    if (typeof record.sourceUrl !== "string" || !record.sourceUrl.trim()) missing.push("sourceUrl");
    if (!(record.retrievedAt instanceof Date)) missing.push("retrievedAt");
    if (!(record.asOfDate instanceof Date)) missing.push("asOfDate");
    if (typeof record.verified !== "boolean") missing.push("verified");
    return {
      id: record.id ?? String(record._id),
      cropId: record.cropId ?? null,
      diseaseName: record.diseaseName ?? null,
      missingProvenance: missing,
      verified: false,
    };
  });

  console.log(
    JSON.stringify(
      {
        message: "Incomplete records were marked unverified; no records were deleted or assigned invented provenance.",
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
        manualReview,
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(
      "Could not backfill disease provenance:",
      error instanceof Error ? error.message : "Unknown error"
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB().catch(() => undefined);
  });
