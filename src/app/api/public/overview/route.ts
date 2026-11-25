import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";
import { generateNationalForecastFromDB } from "@/lib/server/services/demandForecastingService";
import { intelligenceRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`public:overview:${ip}`, 60, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Rate limit exceeded. Please wait before retrying." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const [forecast, diseases] = await Promise.all([
      generateNationalForecastFromDB(),
      intelligenceRepo.listDiseaseKnowledge(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        asOfDate: new Date().toISOString(),
        dataStatus: forecast.dataStatus,
        dataCoverage: forecast.dataCoverage,
        summary: forecast.summary,
        cropForecasts: forecast.cropForecasts.slice(0, 8),
        diseases: diseases.slice(0, 6).map((d) => ({
          id: d.id,
          cropId: d.cropId,
          cropName: d.cropName,
          diseaseName: d.diseaseName,
          sinhalaName: d.sinhalaName,
          tamilName: d.tamilName,
          severity: d.urgencyLevel,
          sampleImage: d.sampleImage ?? null,
          symptoms: d.symptoms,
          source: d.source,
          asOfDate: null,
        })),
      },
    });
  } catch (err) {
    console.error("GET /api/public/overview error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to load public agricultural overview." },
      { status: 500 }
    );
  }
}
