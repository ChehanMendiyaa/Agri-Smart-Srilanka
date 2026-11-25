import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { getSessionUserFromRequest } from "@/lib/server/auth";
import { userRepo } from "@/lib/server/repositories";

export async function POST(req: NextRequest) {
  let status = 200;
  try {
    const user = await getSessionUserFromRequest(req);
    if (user && !(await userRepo.revokeSessions(user.id))) status = 500;
  } catch (error) {
    console.error("POST /api/auth/logout session invalidation error:", error);
    status = 503;
  }

  const response = NextResponse.json(
    {
      success: status === 200,
      data: { loggedOut: status === 200 },
      ...(status !== 200 ? { error: "Unable to invalidate the session." } : {}),
    },
    { status }
  );
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
