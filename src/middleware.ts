import { NextRequest, NextResponse } from "next/server";
import {
  AppRole,
  ROLE_HOME,
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/auth/session";

const PORTAL_ROLE_PREFIXES: Array<{ prefix: string; role: AppRole }> = [
  { prefix: "/farmer", role: "farmer" },
  { prefix: "/government", role: "government" },
  { prefix: "/buyer", role: "buyer" },
  { prefix: "/admin", role: "admin" },
];

const PUBLIC_API_PATHS = new Set([
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/register",
  "/api/auth/bootstrap",
  "/api/language",
  "/api/cron/pipeline",
  "/api/crop-recommendation",
  "/api/reference",
  "/api/public/overview",
]);

function isPublicApi(pathname: string): boolean {
  return PUBLIC_API_PATHS.has(pathname);
}

function getSessionToken(req: NextRequest): string | undefined {
  const cookieToken = req.cookies.get(SESSION_COOKIE)?.value;
  if (cookieToken) return cookieToken;

  const authorization = req.headers.get("authorization");
  if (!authorization) return undefined;
  const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
  return match?.[1];
}

function continueWithIdentity(req: NextRequest, userId?: string, role?: AppRole) {
  const requestHeaders = new Headers(req.headers);
  // Never let caller-supplied identity headers become trusted downstream values.
  requestHeaders.delete("x-user-id");
  requestHeaders.delete("x-user-role");
  if (userId && role) {
    requestHeaders.set("x-user-id", userId);
    requestHeaders.set("x-user-role", role);
  }
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const portal = PORTAL_ROLE_PREFIXES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  // Routes outside the protected portals and public API allowlist are public.
  if (!isApi && !portal) {
    const token = getSessionToken(req);
    const claims = token ? await verifySessionToken(token) : null;
    return continueWithIdentity(req, claims?.sub, claims?.role);
  }

  const token = getSessionToken(req);
  const claims = token ? await verifySessionToken(token) : null;

  if (isApi && isPublicApi(pathname)) {
    return continueWithIdentity(req, claims?.sub, claims?.role);
  }

  if (!claims) {
    if (isApi) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (portal && claims.role !== portal.role) {
    return NextResponse.redirect(new URL(ROLE_HOME[claims.role], req.url));
  }

  if (isApi && pathname.startsWith("/api/admin/") && claims.role !== "admin") {
    return NextResponse.json(
      { success: false, error: "Administrator access required." },
      { status: 403 }
    );
  }

  return continueWithIdentity(req, claims.sub, claims.role);
}

export const config = {
  // The first matcher covers every API route, including IDs containing dots.
  // The second covers application pages while skipping Next internals and
  // public/static files (which are served at the URL root by Next.js).
  matcher: [
    "/api/:path*",
    "/((?!_next/static|_next/image|favicon.ico|public/|.*\\.).*)",
  ],
};
