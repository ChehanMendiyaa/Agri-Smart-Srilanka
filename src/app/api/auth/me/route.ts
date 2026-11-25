import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  return NextResponse.json({
    success: true,
    data: { user: auth.user },
  });
}
