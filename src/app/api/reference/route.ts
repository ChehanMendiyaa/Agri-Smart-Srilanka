import { NextRequest, NextResponse } from "next/server";
import { referenceRepo } from "@/lib/server/repositories";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`ref:ip:${ip}`, 60, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Rate limit exceeded." },
      { status: 429 }
    );
  }

  try {
    const [districts, crops, markets] = await Promise.all([
      referenceRepo.listDistricts(),
      referenceRepo.listCrops(),
      referenceRepo.listMarkets(),
    ]);

    return NextResponse.json({
      success: true,
      data: { districts, crops, markets },
    });
  } catch (err) {
    console.error("GET /api/reference error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to load reference datasets." },
      { status: 500 }
    );
  }
}
