import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";

export type AppRole = "farmer" | "government" | "buyer" | "admin";

export interface SessionClaims {
  sub: string;
  email: string;
  role: AppRole;
  ver?: number;
  iat?: number;
  exp?: number;
  iss?: string;
}

export const SESSION_COOKIE = "agrismart_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

export const ROLE_HOME: Record<AppRole, string> = {
  farmer: "/farmer",
  government: "/government",
  buyer: "/buyer",
  admin: "/admin",
};

const VALID_ROLES = new Set<AppRole>(["farmer", "government", "buyer", "admin"]);

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (
    !secret ||
    secret.length < 32 ||
    secret === "replace_with_a_random_secret_at_least_32_characters" ||
    secret === "agrismart_secure_jwt_token_sl_2026"
  ) {
    throw new Error("JWT_SECRET must be configured with at least 32 random characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: {
  id: string;
  email: string;
  role: AppRole;
  sessionVersion?: number;
}): Promise<string> {
  return new SignJWT({
    email: user.email,
    role: user.role,
    ver: user.sessionVersion ?? 0,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer("agrismart-sri-lanka")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: "agrismart-sri-lanka",
      algorithms: ["HS256"],
    });
    const sub = typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const role = typeof payload.role === "string" ? (payload.role as AppRole) : undefined;
    const ver = typeof payload.ver === "number" ? payload.ver : 0;
    if (!sub || !email || !role || !VALID_ROLES.has(role)) {
      return null;
    }
    return {
      sub,
      email,
      role,
      ver,
      iat: payload.iat,
      exp: payload.exp,
      iss: payload.iss,
    };
  } catch {
    return null;
  }
}

export function sanitizeNextUrl(nextUrl: string | null | undefined, fallback: string): string {
  if (!nextUrl) return fallback;
  const trimmed = nextUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}
