import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireApiRole, toSafeUser } from "@/lib/server/auth";
import { referenceRepo, userRepo } from "@/lib/server/repositories";
import { roleSchema, userCreateSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

const adminPatchSchema = z.object({
  userId: z.string().trim().min(1),
  role: roleSchema.optional(),
  active: z.boolean().optional(),
  district: z.string().trim().max(80).optional(),
  newPassword: z.string().min(8).max(128).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 UTF-8 bytes."
  ).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const users = await userRepo.list({});
    return NextResponse.json({
      success: true,
      data: { users: users.map(toSafeUser) },
    });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load users.", error: "Unable to load users." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = userCreateSchema.safeParse(body);
    if (!parsed.success || !parsed.data.password) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Provide valid user details and a password (min 8 chars).", error: "Provide valid user details and a password (min 8 chars)." },
        { status: 400 }
      );
    }
    if (parsed.data.role !== "farmer" && parsed.data.role !== "buyer") {
      return NextResponse.json(
        { success: false, code: "ERR_FORBIDDEN", message: "Government and administrator accounts must use an invitation.", error: "Government and administrator accounts must use an invitation." },
        { status: 403 }
      );
    }

    const existing = await userRepo.findByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { success: false, code: "ERR_CONFLICT", message: "A user with this email already exists.", error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await userRepo.create({
      email: parsed.data.email,
      passwordHash,
      role: parsed.data.role,
      name: parsed.data.name,
      phone: parsed.data.phone,
      district: parsed.data.district,
      organization: parsed.data.organization,
      language: parsed.data.language,
      active: parsed.data.active,
      source: "admin",
    });

    await referenceRepo.logAudit({
      actorId: auth.user.id,
      action: "CREATE_USER",
      entity: "User",
      entityId: String(created._id),
      metadata: { email: created.email, role: created.role },
    });

    return NextResponse.json(
      { success: true, data: { user: toSafeUser(created) } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/users error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to create user.", error: "Unable to create user." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = adminPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid user update payload.", error: "Invalid user update payload." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {};
    if (parsed.data.role) updates.role = parsed.data.role;
    if (typeof parsed.data.active === "boolean") updates.active = parsed.data.active;
    if (parsed.data.district !== undefined) updates.district = parsed.data.district;
    if (parsed.data.newPassword) {
      updates.passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    }

    const target = await userRepo.findById(parsed.data.userId);
    if (!target) {
      return NextResponse.json({ success: false, code: "ERR_NOT_FOUND", message: "User not found.", error: "User not found." }, { status: 404 });
    }

    if (parsed.data.userId === auth.user.id && parsed.data.active === false) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "You cannot deactivate your own account.", error: "You cannot deactivate your own account." },
        { status: 400 }
      );
    }

    const removesActiveAdmin =
      target.role === "admin" &&
      target.active &&
      (parsed.data.active === false || (parsed.data.role && parsed.data.role !== "admin"));
    if (removesActiveAdmin && (await userRepo.countActiveAdmins()) <= 1) {
      return NextResponse.json(
        { success: false, code: "ERR_CONFLICT", message: "The last active administrator cannot be removed.", error: "The last active administrator cannot be removed." },
        { status: 409 }
      );
    }

    const updated = await userRepo.updateUserAdmin(parsed.data.userId, updates);
    if (!updated) {
      return NextResponse.json({ success: false, code: "ERR_NOT_FOUND", message: "User not found.", error: "User not found." }, { status: 404 });
    }

    await referenceRepo.logAudit({
      actorId: auth.user.id,
      action: parsed.data.newPassword
        ? "RESET_PASSWORD"
        : typeof parsed.data.active === "boolean"
          ? parsed.data.active
            ? "ACTIVATE_USER"
            : "DEACTIVATE_USER"
          : "UPDATE_USER",
      entity: "User",
      entityId: parsed.data.userId,
      metadata: { role: parsed.data.role, active: parsed.data.active },
    });

    return NextResponse.json({
      success: true,
      data: { user: toSafeUser(updated) },
    });
  } catch (err) {
    console.error("PATCH /api/admin/users error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update user.", error: "Unable to update user." },
      { status: 500 }
    );
  }
}
