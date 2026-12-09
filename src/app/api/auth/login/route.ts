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

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 UTF-8 bytes."
  ),
  // Accepted for backwards-compatibility with older callers, always ignored on the server.
  role: z.enum(["farmer", "government", "buyer", "admin"]).optional(),
});

const INVALID_CREDENTIALS_MSG = "Invalid email or password.";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`login:ip:${ip}`, 25, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { success: false, code: "ERR_RATE_LIMITED", message: "Too many login attempts. Please try again later.", error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: INVALID_CREDENTIALS_MSG, error: INVALID_CREDENTIALS_MSG },
        { status: 400 }
      );
    }

    const email = validation.data.email.toLowerCase().trim();
    const { password } = validation.data;

    const emailLimit = checkRateLimit(`login:email:${email}`, 10, 15 * 60 * 1000);
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { success: false, code: "ERR_RATE_LIMITED", message: "Too many login attempts. Please try again later.", error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(emailLimit.retryAfterSeconds) },
        }
      );
    }

    const user = await userRepo.findByEmail(email);
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;

    if (!user || !user.active || !passwordMatches) {
      return NextResponse.json(
        { success: false, code: "ERR_UNAUTHORIZED", message: INVALID_CREDENTIALS_MSG, error: INVALID_CREDENTIALS_MSG },
        { status: 401 }
      );
    }

    const safeUser = toSafeUser(user);
    const redirectUrl = ROLE_HOME[safeUser.role];
    const token = await createSessionToken({
      id: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
      sessionVersion: user.sessionVersion,
    });

    const response = NextResponse.json({
      success: true,
      data: {
        user: safeUser,
        redirectUrl,
      },
      user: safeUser,
      redirectUrl,
    });

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });

    return response;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    const isJwtConfigError = err instanceof Error && err.message.includes("JWT_SECRET");
    return NextResponse.json(
      {
        success: false, code: "ERR_SERVER_ERROR", message: isJwtConfigError
          ? "Authentication is unavailable. Check server configuration."
          : "Unable to complete sign in.",
        error: isJwtConfigError
          ? "Authentication is unavailable. Check server configuration."
          : "Unable to complete sign in.",
      },
      { status: isJwtConfigError ? 503 : 500 }
    );
  }
}
