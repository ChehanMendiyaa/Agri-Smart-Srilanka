import { NextRequest, NextResponse } from "next/server";
import { AppRole, ROLE_HOME, SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";

const PORTAL_ROLE_PREFIXES: Array<{ prefix: string; role: AppRole }> = [
  { prefix: "/farmer", role: "farmer" },
  { prefix: "/government", role: "government" },
  { prefix: "/buyer", role: "buyer" },
  { prefix: "/admin", role: "admin" },
];

const PUBLIC_API_PREFIXES = [
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/register",
  "/api/language",
  "/api/webhooks/n8n",
  "/api/cron/pipeline",
  "/api/crop-recommendation",
  "/api/reference",
  "/api/public/overview",
];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    if (PUBLIC_API_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
      return NextResponse.next();
    }

    const token = req.cookies.get(SESSION_COOKIE)?.value;
    const claims = token ? await verifySessionToken(token) : null;
    if (!claims) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    if (pathname.startsWith("/api/admin/") && claims.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Administrator access required." },
        { status: 403 }
      );
    }

    return NextResponse.next();
  }

  const matchedPortal = PORTAL_ROLE_PREFIXES.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  if (matchedPortal) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    const claims = token ? await verifySessionToken(token) : null;

    if (!claims) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    if (claims.role !== matchedPortal.role) {
      const homeUrl = new URL(ROLE_HOME[claims.role], req.url);
      return NextResponse.redirect(homeUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/farmer/:path*",
    "/government/:path*",
    "/buyer/:path*",
    "/admin/:path*",
    "/api/:path*",
  ],
};
