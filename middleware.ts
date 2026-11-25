import { NextRequest, NextResponse } from "next/server";

const roleForPath: Record<string, string> = {
  farmer: "farmer",
  government: "government",
  buyer: "buyer",
  admin: "admin",
};

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}

async function hasValidSession(token: string, secret: string): Promise<{ role: string } | null> {
  const [headerPart, payloadPart, signaturePart] = token.split(".");
  if (!headerPart || !payloadPart || !signaturePart) return null;

  try {
    const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(headerPart)));
    const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(payloadPart)));
    if (header.alg !== "HS256" || claims.iss !== "agrismart-sri-lanka") return null;
    if (typeof claims.exp !== "number" || claims.exp <= Math.floor(Date.now() / 1000)) return null;
    if (!claims.sub || !claims.email || !Object.values(roleForPath).includes(claims.role)) return null;

    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const signedData = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
    const signatureBytes = decodeBase64Url(signaturePart);
    const signatureBuffer = new ArrayBuffer(signatureBytes.byteLength);
    new Uint8Array(signatureBuffer).set(signatureBytes);
    const valid = await crypto.subtle.verify("HMAC", key, signatureBuffer, signedData);
    return valid ? { role: claims.role } : null;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const area = request.nextUrl.pathname.split("/")[1];
  const requiredRole = roleForPath[area];
  if (!requiredRole) return NextResponse.next();

  const secret = process.env.JWT_SECRET;
  const token = request.cookies.get("agrismart_session")?.value;
  const claims = secret && secret.length >= 32 && secret !== "agrismart_secure_jwt_token_sl_2026" && token
    ? await hasValidSession(token, secret)
    : null;

  if (!claims) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (claims.role !== requiredRole) {
    return NextResponse.redirect(new URL(`/${claims.role}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/farmer/:path*", "/government/:path*", "/buyer/:path*", "/admin/:path*"],
};
