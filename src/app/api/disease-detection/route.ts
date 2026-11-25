import { NextRequest, NextResponse } from "next/server";
import { analyzeCropDiseaseImage } from "@/lib/intelligence/geminiAgriculturalService";
import { z } from "zod";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth/session";

const diseaseSchema = z.object({
  cropName: z.string().trim().min(1).max(80),
  imageBase64OrUrl: z.string().max(4_000_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/).optional(),
  notes: z.string().trim().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? verifySessionToken(token) : null;
    if (!session || !["farmer", "government"].includes(session.role)) {
      return NextResponse.json({ error: "Sign in with an authorized account to submit a crop report." }, { status: 401 });
    }

    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 4_300_000) {
      return NextResponse.json({ error: "Image request exceeds the 3 MB upload limit." }, { status: 413 });
    }
    if (!req.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json({ error: "Send the report as application/json." }, { status: 415 });
    }

    const rawBody = await req.text();
    if (rawBody.length > 4_300_000) {
      return NextResponse.json({ error: "Image request exceeds the 3 MB upload limit." }, { status: 413 });
    }
    const body = JSON.parse(rawBody);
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
      { error: "Disease analysis is unavailable. No diagnosis was returned." },
      { status: 500 }
    );
  }
}
