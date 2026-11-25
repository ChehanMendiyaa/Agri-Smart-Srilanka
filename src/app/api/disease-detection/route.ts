import { NextRequest, NextResponse } from "next/server";
import { analyzeCropDiseaseImage } from "@/lib/intelligence/geminiAgriculturalService";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { checkRateLimit } from "@/lib/server/rateLimit";

const diseaseSchema = z.object({
  cropName: z.string().trim().min(1).max(80),
  imageBase64OrUrl: z
    .string()
    .max(4_000_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/)
    .optional(),
  notes: z.string().trim().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "government", "admin"]);
  if (auth.response) return auth.response;

  const limit = checkRateLimit(`disease:user:${auth.user.id}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many disease analysis requests. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 4_300_000) {
      return NextResponse.json(
        { success: false, error: "Image request exceeds the 3 MB upload limit." },
        { status: 413 }
      );
    }
    if (!req.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { success: false, error: "Send the report as application/json." },
        { status: 415 }
      );
    }

    const rawBody = await req.text();
    if (rawBody.length > 4_300_000) {
      return NextResponse.json(
        { success: false, error: "Image request exceeds the 3 MB upload limit." },
        { status: 413 }
      );
    }

    const body = JSON.parse(rawBody);
    const validation = diseaseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload" },
        { status: 400 }
      );
    }

    const { cropName, imageBase64OrUrl, notes } = validation.data;
    const diagnosis = await analyzeCropDiseaseImage(cropName, imageBase64OrUrl, notes);

    return NextResponse.json({
      success: true,
      data: { diagnosis },
      diagnosis,
    });
  } catch (err) {
    console.error("POST /api/disease-detection error:", err);
    return NextResponse.json(
      { success: false, error: "Disease analysis is unavailable. No diagnosis was returned." },
      { status: 500 }
    );
  }
}
