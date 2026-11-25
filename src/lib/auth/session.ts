import jwt, { JwtPayload } from "jsonwebtoken";

export type AppRole = "farmer" | "government" | "buyer" | "admin";

export interface SessionClaims extends JwtPayload {
  sub: string;
  email: string;
  role: AppRole;
}

const SESSION_COOKIE = "agrismart_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export function getSessionSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (
    !secret ||
    secret.length < 32 ||
    secret === "replace_with_a_random_secret_at_least_32_characters" ||
    secret === "agrismart_secure_jwt_token_sl_2026"
  ) {
    throw new Error("JWT_SECRET must be configured with at least 32 random characters.");
  }
  return secret;
}

export function createSessionToken(user: { id: string; email: string; role: AppRole }): string {
  return jwt.sign(
    { email: user.email, role: user.role },
    getSessionSecret(),
    { subject: user.id, expiresIn: SESSION_TTL_SECONDS, issuer: "agrismart-sri-lanka" }
  );
}

export function verifySessionToken(token: string): SessionClaims | null {
  try {
    const claims = jwt.verify(token, getSessionSecret(), {
      issuer: "agrismart-sri-lanka",
      algorithms: ["HS256"],
    }) as SessionClaims;
    if (!claims.sub || !claims.email || !["farmer", "government", "buyer", "admin"].includes(claims.role)) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export { SESSION_COOKIE, SESSION_TTL_SECONDS };
