import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUserFromRequest } from "@/lib/server/auth";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";
import { evaluateCropsForFarmFromDB } from "@/lib/server/services/cropSuitabilityService";

const evaluationSchema = z.object({
  districtId: z.string().trim().min(1).max(80),
  dsDivision: z.string().trim().max(120).optional(),
  agroZone: z.string().trim().max(40).optional(),
  elevationM: z.number().min(0).max(3000).optional(),
  soilType: z.string().trim().max(120).optional(),
  soilPh: z.number().min(3).max(10).optional(),
  waterSource: z.string().trim().max(120).optional(),
  landSizeAcres: z.number().positive().max(10000),
  currentSeason: z.enum(["Maha", "Yala"]),
  landType: z.string().trim().max(120).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) {
      const ip = getClientIp(req);
      const limit = checkRateLimit(`crop-rec:public:${ip}`, 15, 10 * 60 * 1000);
      if (!limit.allowed) {
        return NextResponse.json(
          { success: false, code: "ERR_RATE_LIMITED", message: "Demo rate limit exceeded. Sign in for unlimited access.", error: "Demo rate limit exceeded. Sign in for unlimited access." },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
        );
      }
    }

    const body = await req.json();
    const validation = evaluationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid farm parameters.", error: "Invalid farm parameters." },
        { status: 400 }
      );
    }

    const recommendations = await evaluateCropsForFarmFromDB(validation.data);
    const evaluatedAt = new Date().toISOString();

    return NextResponse.json({
      success: true,
      data: {
        count: recommendations.length,
        evaluatedAt,
        recommendations,
      },
      count: recommendations.length,
      evaluatedAt,
      recommendations,
    });
  } catch (err) {
    console.error("POST /api/crop-recommendation error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to evaluate crop recommendations.", error: "Unable to evaluate crop recommendations." },
      { status: 500 }
    );
  }
}
