import { NextRequest, NextResponse } from "next/server";
import { evaluateCropsForFarm, FarmEvaluationInput } from "@/lib/intelligence/cropSuitabilityEngine";
import { z } from "zod";

const evaluationSchema = z.object({
  districtId: z.string().min(1),
  dsDivision: z.string().optional(),
  agroZone: z.string().optional(),
  elevationM: z.number().optional(),
  soilType: z.string().optional(),
  soilPh: z.number().optional(),
  waterSource: z.enum([
    "Rainfed",
    "Irrigated (Major Tank)",
    "Irrigated (Minor Tank / Well)",
    "Drip / Sprinkler",
    "Tube Well",
  ]).optional(),
  landSizeAcres: z.number().positive(),
  currentSeason: z.enum(["Maha", "Yala"]),
  landType: z.enum([
    "Lowland (Paddy Field)",
    "Upland / Highlands",
    "Homegarden",
  ]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = evaluationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid farm parameters", details: validation.error.format() },
        { status: 400 }
      );
    }

    const recommendations = evaluateCropsForFarm(validation.data as FarmEvaluationInput);

    return NextResponse.json({
      success: true,
      count: recommendations.length,
      evaluatedAt: new Date().toISOString(),
      recommendations,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Internal Agronomic Engine Error", message: err.message },
      { status: 500 }
    );
  }
}
