import { NextRequest, NextResponse } from "next/server";
import { languageSchema } from "@/lib/shared/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = languageSchema.safeParse(body?.language);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Unsupported language code.", error: "Unsupported language code." },
        { status: 400 }
      );
    }

    const res = NextResponse.json({
      success: true,
      data: { language: parsed.data },
    });
    res.cookies.set("agrismart_lang", parsed.data, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch {
    return NextResponse.json(
      { success: false, code: "ERR_INVALID_INPUT", message: "Invalid request.", error: "Invalid request." },
      { status: 400 }
    );
  }
}
