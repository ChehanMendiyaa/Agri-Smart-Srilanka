import { NextRequest, NextResponse } from "next/server";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { z } from "zod";
import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth/session";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
  role: z.enum(["farmer", "government", "buyer", "admin"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid login credentials", details: validation.error.format() },
        { status: 400 }
      );
    }

    const { email, password, role } = validation.data;

    // Demo account only. Replace with a password-hash check against MongoDB before production use.
    const matched = Object.values(DEMO_USERS).find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!matched || matched.role !== role || password !== "demo123") {
      return NextResponse.json(
        { error: "Invalid email, password, or selected role." },
        { status: 401 }
      );
    }

    // Role-based redirect target
    const redirectUrls: Record<string, string> = {
      farmer: "/farmer",
      government: "/government",
      buyer: "/buyer",
      admin: "/admin",
    };

    const response = NextResponse.json({
      success: true,
      user: {
        id: matched.id,
        email: matched.email,
        name: matched.name,
        role: matched.role,
        district: "district" in matched ? matched.district : undefined,
        organization: "organization" in matched ? matched.organization : undefined,
      },
      redirectUrl: redirectUrls[matched.role] || "/farmer",
    });
    const token = createSessionToken({ id: matched.id, email: matched.email, role: matched.role });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: "Authentication is unavailable. Check server configuration." },
      { status: err?.message?.includes("JWT_SECRET") ? 503 : 500 }
    );
  }
}
