import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole, toSafeUser } from "@/lib/server/auth";
import { userRepo } from "@/lib/server/repositories";
import { languageSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  return NextResponse.json({
    success: true,
    data: { user: auth.user },
  });
}

const patchSchema = z.object({
  language: languageSchema,
});

export async function PATCH(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid language preference.", error: "Invalid language preference." },
        { status: 400 }
      );
    }

    const updated = await userRepo.updateLanguage(auth.user.id, parsed.data.language);
    if (!updated) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "User not found.", error: "User not found." },
        { status: 404 }
      );
    }

    const res = NextResponse.json({
      success: true,
      data: { user: toSafeUser(updated) },
    });
    res.cookies.set("agrismart_lang", parsed.data.language, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch (err) {
    console.error("PATCH /api/auth/me error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update profile preferences.", error: "Unable to update profile preferences." },
      { status: 500 }
    );
  }
}
