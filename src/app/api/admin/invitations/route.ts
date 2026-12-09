import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { RegistrationInvite } from "@/lib/server/models";
import { referenceRepo, userRepo } from "@/lib/server/repositories";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const invitationSchema = z.object({
  email: z.string().trim().email().max(160),
  role: z.enum(["government", "admin"]),
  expiresInHours: z.number().int().min(1).max(168).default(72),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  const limit = checkRateLimit(`invite:${auth.user.id}:${getClientIp(req)}`, 20, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, code: "ERR_RATE_LIMITED", message: "Too many invitation requests. Try again later.", error: "Too many invitation requests. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const parsed = invitationSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Provide a valid email address and role.", error: "Provide a valid email address and role." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    if (await userRepo.findByEmail(email)) {
      return NextResponse.json(
        { success: false, code: "ERR_CONFLICT", message: "An account with this email already exists.", error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const token = randomBytes(32).toString("base64url");
    const invite = await RegistrationInvite.create({
      email,
      tokenHash: createHash("sha256").update(token, "utf8").digest("hex"),
      role: parsed.data.role,
      createdBy: auth.user.id,
      expiresAt: new Date(Date.now() + parsed.data.expiresInHours * 60 * 60 * 1000),
    });
    await referenceRepo.logAudit({
      actorId: auth.user.id,
      action: "CREATE_REGISTRATION_INVITE",
      entity: "RegistrationInvite",
      entityId: String(invite._id),
      metadata: { email, role: parsed.data.role, expiresAt: invite.expiresAt },
    });

    return NextResponse.json({
      success: true,
      data: { email, role: parsed.data.role, invitationCode: token, expiresAt: invite.expiresAt },
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/invitations error:", error);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to create the invitation.", error: "Unable to create the invitation." },
      { status: 500 }
    );
  }
}
