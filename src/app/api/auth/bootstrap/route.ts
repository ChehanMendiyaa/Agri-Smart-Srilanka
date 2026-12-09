import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import {
  createSessionToken,
  ROLE_HOME,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
} from "@/lib/auth/session";
import { toSafeUser } from "@/lib/server/auth";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";
import { referenceRepo, userRepo } from "@/lib/server/repositories";
import { languageSchema } from "@/lib/shared/schemas";

export const runtime = "nodejs";

const bootstrapSchema = z.object({
  bootstrapSecret: z.string().min(1).max(256),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(12).max(128).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 UTF-8 bytes."
  ),
  phone: z.string().trim().min(7).max(24),
  district: z.string().trim().min(2).max(80),
  language: languageSchema.default("en"),
});

function constantTimeSecretMatch(provided: string, configured: string): boolean {
  const providedHash = createHash("sha256").update(provided).digest();
  const configuredHash = createHash("sha256").update(configured).digest();
  return timingSafeEqual(providedHash, configuredHash);
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`bootstrap:ip:${ip}`, 3, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, code: "ERR_RATE_LIMITED", message: "Too many setup attempts. Try again later.", error: "Too many setup attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const configuredSecret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim();
  if (!configuredSecret || Buffer.byteLength(configuredSecret, "utf8") < 32) {
    return NextResponse.json(
      { success: false, code: "ERR_SERVICE_UNAVAILABLE", message: "Initial administrator setup is not configured.", error: "Initial administrator setup is not configured." },
      { status: 503 }
    );
  }

  try {
    const parsed = bootstrapSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Please check all required setup fields.", error: "Please check all required setup fields." },
        { status: 400 }
      );
    }

    if (!constantTimeSecretMatch(parsed.data.bootstrapSecret, configuredSecret)) {
      return NextResponse.json({ success: false, code: "ERR_UNAUTHORIZED", message: "Invalid setup credentials.", error: "Invalid setup credentials." }, { status: 401 });
    }
    if (await userRepo.countAdmins() > 0) {
      return NextResponse.json(
        { success: false, code: "ERR_CONFLICT", message: "Administrator setup has already been completed.", error: "Administrator setup has already been completed." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const created = await userRepo.create({
      email: parsed.data.email,
      passwordHash,
      role: "admin",
      name: parsed.data.name,
      phone: parsed.data.phone,
      district: parsed.data.district,
      language: parsed.data.language,
      active: true,
      source: "bootstrap",
      isInitialAdmin: true,
    });
    await referenceRepo.logAudit({
      actorId: String(created._id),
      action: "BOOTSTRAP_ADMIN",
      entity: "User",
      entityId: String(created._id),
      metadata: { email: created.email },
    });

    const safeUser = toSafeUser(created);
    const token = await createSessionToken({
      id: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
      sessionVersion: created.sessionVersion,
    });
    const response = NextResponse.json(
      {
        success: true,
        data: { user: safeUser, redirectUrl: ROLE_HOME.admin },
        user: safeUser,
        redirectUrl: ROLE_HOME.admin,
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
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, code: "ERR_CONFLICT", message: "Administrator setup has already been completed.", error: "Administrator setup has already been completed." },
        { status: 409 }
      );
    }
    console.error("POST /api/auth/bootstrap error:", error);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to complete administrator setup.", error: "Unable to complete administrator setup." },
      { status: 500 }
    );
  }
}
