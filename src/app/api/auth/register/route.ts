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
import { RegistrationInvite } from "@/lib/server/models";
import { createHash, randomUUID } from "node:crypto";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 UTF-8 bytes."
  ),
  phone: z.string().trim().min(7).max(24),
  district: z.string().trim().min(2).max(80),
  language: languageSchema.default("en"),
  role: z.enum(["farmer", "buyer", "government", "admin"]).default("farmer"),
  invitationCode: z.string().trim().min(20).max(256).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`register:ip:${ip}`, 10, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, code: "ERR_RATE_LIMITED", message: "Too many registration attempts. Try again later.", error: "Too many registration attempts. Try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Please check all required registration fields.", error: "Please check all required registration fields." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await userRepo.findByEmail(email);
    if (existing) {
      return NextResponse.json(
        { success: false, code: "ERR_CONFLICT", message: "An account with this email already exists.", error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const role = parsed.data.role;
    if ((role === "government" || role === "admin") && !parsed.data.invitationCode) {
      return NextResponse.json(
        { success: false, code: "ERR_FORBIDDEN", message: "An administrator-issued invitation is required.", error: "An administrator-issued invitation is required." },
        { status: 403 }
      );
    }
    if ((role === "farmer" || role === "buyer") && parsed.data.invitationCode) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invitation codes are only valid for privileged roles.", error: "Invitation codes are only valid for privileged roles." },
        { status: 400 }
      );
    }

    let claimedInviteId: string | undefined;
    let claimId: string | undefined;
    if (role === "government" || role === "admin") {
      claimId = randomUUID();
      const tokenHash = createHash("sha256")
        .update(parsed.data.invitationCode!, "utf8")
        .digest("hex");
      const invite = await RegistrationInvite.findOneAndUpdate(
        {
          email,
          tokenHash,
          role,
          expiresAt: { $gt: new Date() },
          consumedAt: { $exists: false },
          claimId: { $exists: false },
        },
        { $set: { claimId } },
        { new: true }
      );
      if (!invite) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "The invitation is invalid, expired, or already used.", error: "The invitation is invalid, expired, or already used." },
          { status: 400 }
        );
      }
      claimedInviteId = String(invite._id);
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    let created;
    try {
      created = await userRepo.create({
      email,
      passwordHash,
      role,
      name: parsed.data.name,
      phone: parsed.data.phone,
      district: parsed.data.district,
      language: parsed.data.language,
      active: true,
      source: "user",
      });
    } catch (error) {
      if (claimedInviteId && claimId) {
        await RegistrationInvite.updateOne(
          { _id: claimedInviteId, claimId },
          { $unset: { claimId: 1 } }
        );
      }
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
      ) {
        return NextResponse.json(
          { success: false, code: "ERR_CONFLICT", message: "An account with this email already exists.", error: "An account with this email already exists." },
          { status: 409 }
        );
      }
      throw error;
    }

    if (claimedInviteId && claimId) {
      await RegistrationInvite.updateOne(
        { _id: claimedInviteId, claimId },
        { $set: { consumedAt: new Date() }, $unset: { claimId: 1 } }
      );
    }

    const safeUser = toSafeUser(created);
    const redirectUrl = ROLE_HOME[safeUser.role];
    const token = await createSessionToken({
      id: safeUser.id,
      email: safeUser.email,
      role: safeUser.role,
      sessionVersion: created.sessionVersion,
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
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to complete registration.", error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
