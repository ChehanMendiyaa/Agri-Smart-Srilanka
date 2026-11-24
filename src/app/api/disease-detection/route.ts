import { NextRequest, NextResponse } from "next/server";
import { analyzeCropDiseaseImage } from "@/lib/intelligence/geminiAgriculturalService";
import { z } from "zod";

const diseaseSchema = z.object({
  cropName: z.string().min(1),
  imageBase64OrUrl: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = diseaseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: validation.error.format() },
        { status: 400 }
      );
    }

    const { cropName, imageBase64OrUrl, notes } = validation.data;
    const diagnosis = await analyzeCropDiseaseImage(cropName, imageBase64OrUrl, notes);

    return NextResponse.json({
      success: true,
      diagnosis,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Disease Analysis Error", message: err.message },
      { status: 500 }
    );
  }
}
