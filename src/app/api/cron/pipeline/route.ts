import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/server/db";
import { DataSource, IngestRun } from "@/lib/server/models";
import { getDistrictWeatherCached } from "@/lib/server/services/weatherService";
import { referenceRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

function verifySecret(provided: string | null, expected: string): boolean {
  if (!provided || expected.length < 16) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Scheduled pipeline trigger (called by a protected external scheduler).
 * Refreshes Open-Meteo WeatherCache for active districts and logs a Pipeline IngestRun.
 */
export async function POST(req: NextRequest) {
  const expected = process.env.CRON_SECRET || "";
  const headerSecret = req.headers.get("x-cron-secret");

  if (!verifySecret(headerSecret, expected)) {
    return NextResponse.json(
      { success: false, code: "ERR_UNAUTHORIZED", message: "Invalid or missing cron secret.", error: "Invalid or missing cron secret." },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const run = await IngestRun.create({
      pipeline: "scheduled-weather-sync",
      sourceId: "open_meteo_forecast",
      startedAt: new Date(),
      status: "running",
    });

    const districts = await referenceRepo.listDistricts(false);
    let refreshed = 0;
    const errorMessages: string[] = [];

    for (const d of districts.slice(0, 25)) {
      try {
        await getDistrictWeatherCached(d.id);
        refreshed++;
      } catch (e) {
        errorMessages.push(`${d.id}: ${e instanceof Error ? e.message : "error"}`);
      }
    }

    const finishedAt = new Date();
    await DataSource.updateOne(
      { id: "open_meteo_forecast" },
      {
        $set: {
          lastSuccessAt: finishedAt,
          lastStatus: errorMessages.length > 0 ? "partial" : "success",
        },
      }
    );

    run.finishedAt = finishedAt;
    run.status = errorMessages.length > 0 ? "partial" : "success";
    run.rowsRead = districts.length;
    run.rowsUpdated = refreshed;
    run.errorMessages = errorMessages.slice(0, 10);
    await run.save();

    return NextResponse.json({
      success: true,
      data: { refreshedDistricts: refreshed, errors: errorMessages.length, runId: String(run._id) },
    });
  } catch (err) {
    console.error("POST /api/cron/pipeline error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Scheduled pipeline trigger failed.", error: "Scheduled pipeline trigger failed." },
      { status: 500 }
    );
  }
}
