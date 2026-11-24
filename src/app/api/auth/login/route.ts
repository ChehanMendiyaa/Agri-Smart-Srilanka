import { NextRequest, NextResponse } from "next/server";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["farmer", "government", "buyer", "admin"]).optional(),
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

    // Check demo user match
    const matched = Object.values(DEMO_USERS).find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!matched) {
      return NextResponse.json(
        { error: "Invalid user credentials. Please use demo credentials provided." },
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

    return NextResponse.json({
      success: true,
      user: matched,
      redirectUrl: redirectUrls[matched.role] || "/farmer",
      token: `demo-jwt-token-${matched.id}-${Date.now()}`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Authentication failed", message: err.message },
      { status: 500 }
    );
  }
}
