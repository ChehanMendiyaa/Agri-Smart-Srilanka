import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo, referenceRepo } from "@/lib/server/repositories";
import { diseaseReportInputSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["government", "admin", "farmer"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const days = Math.min(90, Math.max(1, Number(searchParams.get("days")) || 14));
    const threshold = Math.min(50, Math.max(1, Number(searchParams.get("threshold")) || 3));
    const districtId = searchParams.get("districtId") || undefined;

    const since = new Date(Date.now() - days * 86400_000);
    const [reports, districts, crops] = await Promise.all([
      intelligenceRepo.listDiseaseReports({ districtId, since, confirmedOnly: true }),
      referenceRepo.listDistricts(true),
      referenceRepo.listCrops(true),
    ]);

    const districtMap = new Map(districts.map((d) => [d.id, d]));
    const cropMap = new Map(crops.map((c) => [c.id, c]));

    const groupMap = new Map<
      string,
      {
        districtId: string;
        districtName: string;
        cropId: string;
        cropName: string;
        diseaseName: string;
        pathogenType: string;
        count: number;
        latestReportAt: Date;
        avgScreeningScore: number;
      }
    >();

    for (const r of reports) {
      const key = `${r.districtId}:${r.cropId}:${r.diseaseName.toLowerCase()}`;
      const existing = groupMap.get(key);
      if (!existing) {
        groupMap.set(key, {
          districtId: r.districtId,
          districtName: districtMap.get(r.districtId)?.name ?? r.districtId,
          cropId: r.cropId,
          cropName: cropMap.get(r.cropId)?.name ?? r.cropId,
          diseaseName: r.diseaseName,
          pathogenType: r.pathogenType,
          count: 1,
          latestReportAt: r.createdAt,
          avgScreeningScore: r.screeningScore ?? r.confidence ?? 0,
        });
      } else {
        existing.avgScreeningScore = Math.round(
          (existing.avgScreeningScore * existing.count + (r.screeningScore ?? r.confidence ?? 0)) / (existing.count + 1)
        );
        existing.count += 1;
        if (r.createdAt > existing.latestReportAt) {
          existing.latestReportAt = r.createdAt;
        }
      }
    }

    const clusters = Array.from(groupMap.values())
      .map((g) => ({
        ...g,
        isCluster: g.count >= threshold,
        severity:
          g.count >= threshold * 2 ? "Critical" : g.count >= threshold ? "Alert" : "Watch",
      }))
      .sort((a, b) => b.count - a.count);

    // Weekly buckets
    const weeklyMap = new Map<string, number>();
    for (const r of reports) {
      const d = new Date(r.createdAt);
      const weekStart = new Date(d);
      weekStart.setUTCDate(d.getUTCDate() - d.getUTCDay());
      const key = weekStart.toISOString().slice(0, 10);
      weeklyMap.set(key, (weeklyMap.get(key) ?? 0) + 1);
    }
    const weeklyCounts = Array.from(weeklyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, count]) => ({ week, count }));

    return NextResponse.json({
      success: true,
      data: {
        windowDays: days,
        clusterThreshold: threshold,
        totalReports: reports.length,
        note: "Based on reports submitted by AgriSmart users; not a national statistical census.",
        clusters,
        weeklyCounts,
        reports: reports.slice(0, 50).map((r) => ({
          _id: String(r._id),
          districtId: r.districtId,
          districtName: districtMap.get(r.districtId)?.name ?? r.districtId,
          cropId: r.cropId,
          cropName: cropMap.get(r.cropId)?.name ?? r.cropId,
          diseaseName: r.diseaseName,
          pathogenType: r.pathogenType,
          screeningScore: r.screeningScore ?? r.confidence ?? 0,
          /** @deprecated Use screeningScore. */
          confidence: r.screeningScore ?? r.confidence ?? 0,
          source: r.source,
          createdAt: r.createdAt,
        })),
      },
    });
  } catch (err) {
    console.error("GET /api/disease-reports error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to aggregate disease reports.", error: "Unable to aggregate disease reports." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "government"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = diseaseReportInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid disease report payload.", error: "Invalid disease report payload." },
        { status: 400 }
      );
    }

    const created = await intelligenceRepo.createDiseaseReport({
      userId: new Types.ObjectId(auth.user.id),
      farmId:
        parsed.data.farmId && Types.ObjectId.isValid(parsed.data.farmId)
          ? new Types.ObjectId(parsed.data.farmId)
          : undefined,
      districtId: parsed.data.districtId.toLowerCase().trim(),
      cropId: parsed.data.cropId.toLowerCase().trim(),
      diseaseName: parsed.data.diseaseName,
      pathogenType: parsed.data.pathogenType,
      screeningScore: parsed.data.screeningScore ?? parsed.data.confidence,
      confidence: parsed.data.screeningScore ?? parsed.data.confidence,
      source: parsed.data.source,
      farmerConfirmed: false,
    });

    return NextResponse.json(
      { success: true, data: { report: created } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/disease-reports error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to save disease report.", error: "Unable to save disease report." },
      { status: 500 }
    );
  }
}
