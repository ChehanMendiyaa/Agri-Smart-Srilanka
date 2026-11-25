import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  createSessionToken,
  ROLE_HOME,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
} from "@/lib/auth/session";
import { userRepo } from "@/lib/server/repositories";
import { toSafeUser } from "@/lib/server/auth";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";
import { languageSchema } from "@/lib/shared/schemas";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  phone: z.string().trim().min(7).max(24),
  district: z.string().trim().min(2).max(80),
  language: languageSchema.default("en"),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`register:ip:${ip}`, 10, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many registration attempts. Try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Please check all required registration fields." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await userRepo.findByEmail(email);
    if (existing) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await userRepo.upsertByEmail({
      email,
      passwordHash,
      role: "farmer",
      name: parsed.data.name,
      phone: parsed.data.phone,
      district: parsed.data.district,
      language: parsed.data.language,
      active: true,
      source: "user",
    });

    const safeUser = toSafeUser(created);
    const redirectUrl = ROLE_HOME[safeUser.role];
    const token = await createSessionToken({
      id: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
    });

    const response = NextResponse.json(
      {
        success: true,
        data: { user: safeUser, redirectUrl },
        user: safeUser,
        redirectUrl,
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });

    return response;
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
