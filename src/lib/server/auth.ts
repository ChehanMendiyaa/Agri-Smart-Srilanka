import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import {
  AppRole,
  ROLE_HOME,
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/auth/session";
import { userRepo } from "@/lib/server/repositories";
import type { IUserDoc } from "@/lib/server/models";
import type { AppLanguage } from "@/lib/shared/schemas";

export interface SafeUser {
  id: string;
  email: string;
  role: AppRole;
  name: string;
  phone: string;
  title?: string;
  district?: string;
  organization?: string;
  language: AppLanguage;
  active: boolean;
}

export function toSafeUser(doc: IUserDoc): SafeUser {
  return {
    id: String(doc._id),
    email: doc.email,
    role: doc.role,
    name: doc.name,
    phone: doc.phone,
    title: doc.title,
    district: doc.district,
    organization: doc.organization,
    language: doc.language ?? "en",
    active: Boolean(doc.active),
  };
}

async function resolveActiveUser(token: string | undefined): Promise<SafeUser | null> {
  if (!token) return null;
  const claims = await verifySessionToken(token);
  if (!claims) return null;

  const doc = await userRepo.findById(claims.sub);
  if (
    !doc ||
    !doc.active ||
    (claims.ver ?? 0) !== (doc.sessionVersion ?? 0)
  ) {
    return null;
  }
  return toSafeUser(doc);
}

export async function getSessionUserFromRequest(req: NextRequest): Promise<SafeUser | null> {
  const cookieToken = req.cookies.get(SESSION_COOKIE)?.value;
  const authorization = req.headers.get("authorization");
  const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const token = cookieToken || bearerToken;
  return resolveActiveUser(token);
}

export async function getSessionUserFromCookies(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return resolveActiveUser(token);
}

export async function requireApiRole(
  req: NextRequest,
  allowedRoles?: AppRole[]
): Promise<{ user: SafeUser; response?: never } | { user?: never; response: NextResponse }> {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) {
      return {
        response: NextResponse.json(
          { success: false, code: "ERR_UNAUTHORIZED", message: "Authentication required.", error: "Authentication required." },
          { status: 401 }
        ),
      };
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return {
        response: NextResponse.json(
          { success: false, code: "ERR_FORBIDDEN", message: "You do not have permission to access this resource.", error: "You do not have permission to access this resource." },
          { status: 403 }
        ),
      };
    }

    return { user };
  } catch (err) {
    console.error("Auth check error:", err);
    return {
      response: NextResponse.json(
        { success: false, code: "ERR_SERVICE_UNAVAILABLE", message: "Authentication service unavailable.", error: "Authentication service unavailable." },
        { status: 503 }
      ),
    };
  }
}

export async function requirePageRole(
  allowedRoles: AppRole[],
  nextPath?: string
): Promise<SafeUser> {
  const user = await getSessionUserFromCookies();
  if (!user) {
    const target = nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login";
    redirect(target);
  }
  if (!allowedRoles.includes(user.role)) {
    redirect(ROLE_HOME[user.role]);
  }
  return user;
}
