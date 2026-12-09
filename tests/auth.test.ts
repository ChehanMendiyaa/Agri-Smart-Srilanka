import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

process.env.JWT_SECRET = "test_secret_key_for_agrismart_phase_3_min_32_chars";

const mockUsers: Record<
  string,
  {
    _id: string;
    email: string;
    passwordHash: string;
    role: "farmer" | "government" | "buyer" | "admin";
    name: string;
    phone: string;
    district: string;
    language: "en" | "si" | "ta";
    active: boolean;
  }
> = {};

vi.mock("@/lib/server/repositories", () => ({
  userRepo: {
    findByEmail: vi.fn(async (email: string) => {
      return mockUsers[email.toLowerCase().trim()] ?? null;
    }),
    findById: vi.fn(async (id: string) => {
      return Object.values(mockUsers).find((u) => u._id === id) ?? null;
    }),
  },
  referenceRepo: {},
}));

vi.mock("@/lib/server/db", () => ({
  connectDB: vi.fn(async () => ({})),
}));

import { createSessionToken, verifySessionToken, SESSION_COOKIE } from "@/lib/auth/session";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { GET as adminHealthGet } from "@/app/api/admin/health/route";
import { GET as weatherGet } from "@/app/api/weather/route";
import { GET as meGet } from "@/app/api/auth/me/route";
import { middleware } from "@/middleware";
import { passwordSchema } from "@/lib/shared/schemas";

describe("Phase 3 authentication and authorization", () => {
  beforeEach(async () => {
    const farmerHash = await bcrypt.hash("farmerPass123!", 4);
    const adminHash = await bcrypt.hash("adminPass123!", 4);
    mockUsers["farmer@agrismart.lk"] = {
      _id: "65f000000000000000000001",
      email: "farmer@agrismart.lk",
      passwordHash: farmerHash,
      role: "farmer",
      name: "Kumara Bandara",
      phone: "0771112233",
      district: "Nuwara Eliya",
      language: "en",
      active: true,
    };
    mockUsers["inactive@agrismart.lk"] = {
      _id: "65f000000000000000000002",
      email: "inactive@agrismart.lk",
      passwordHash: farmerHash,
      role: "farmer",
      name: "Inactive User",
      phone: "0771112234",
      district: "Kandy",
      language: "en",
      active: false,
    };
    mockUsers["admin@agrismart.lk"] = {
      _id: "65f000000000000000000003",
      email: "admin@agrismart.lk",
      passwordHash: adminHash,
      role: "admin",
      name: "System Admin",
      phone: "0771112235",
      district: "Colombo",
      language: "en",
      active: true,
    };
  });

  it("signs and verifies session tokens with jose and rejects tampered tokens", async () => {
    const token = await createSessionToken({
      id: "65f000000000000000000001",
      email: "farmer@agrismart.lk",
      role: "farmer",
    });

    const claims = await verifySessionToken(token);
    expect(claims?.sub).toBe("65f000000000000000000001");
    expect(claims?.role).toBe("farmer");

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("enforces bcrypt's UTF-8 byte limit while allowing multibyte passwords within the limit", () => {
    expect(passwordSchema.safeParse("pässword123").success).toBe(true);
    expect(passwordSchema.safeParse("😀".repeat(18)).success).toBe(true);
    expect(passwordSchema.safeParse("😀".repeat(19)).success).toBe(false);
  });

  it("ignores client-supplied role on login and returns same 401 message for unknown/wrong/inactive", async () => {
    const loginAttempt = (body: Record<string, unknown>) =>
      loginPost(
        new NextRequest("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.1" },
          body: JSON.stringify(body),
        })
      );

    // Valid farmer tries to claim role="admin" -> ignored, logged in as farmer
    const okRes = await loginAttempt({
      email: "farmer@agrismart.lk",
      password: "farmerPass123!",
      role: "admin",
    });
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.user.role).toBe("farmer");
    expect(okJson.redirectUrl).toBe("/farmer");

    const wrongPwRes = await loginAttempt({
      email: "farmer@agrismart.lk",
      password: "WRONG",
    });
    const unknownRes = await loginAttempt({
      email: "nobody@agrismart.lk",
      password: "WRONG",
    });
    const inactiveRes = await loginAttempt({
      email: "inactive@agrismart.lk",
      password: "farmerPass123!",
    });

    expect(wrongPwRes.status).toBe(401);
    expect(unknownRes.status).toBe(401);
    expect(inactiveRes.status).toBe(401);

    const wrongJson = await wrongPwRes.json();
    const unknownJson = await unknownRes.json();
    const inactiveJson = await inactiveRes.json();
    expect(wrongJson.error).toBe(unknownJson.error);
    expect(wrongJson.error).toBe(inactiveJson.error);
  });

  it("returns 401 without cookie and 403 when farmer calls admin API even with x-middleware-subrequest", async () => {
    const unauthWeather = await weatherGet(
      new NextRequest("http://localhost:3000/api/weather?district=kandy", {
        headers: { "x-middleware-subrequest": "middleware" },
      })
    );
    expect(unauthWeather.status).toBe(401);

    const unauthMe = await meGet(
      new NextRequest("http://localhost:3000/api/auth/me", {
        headers: { "x-middleware-subrequest": "middleware" },
      })
    );
    expect(unauthMe.status).toBe(401);

    const farmerToken = await createSessionToken({
      id: "65f000000000000000000001",
      email: "farmer@agrismart.lk",
      role: "farmer",
    });

    const farmerAdminCall = await adminHealthGet(
      new NextRequest("http://localhost:3000/api/admin/health", {
        headers: {
          cookie: `${SESSION_COOKIE}=${farmerToken}`,
          "x-middleware-subrequest": "middleware",
        },
      })
    );
    expect(farmerAdminCall.status).toBe(403);
  });

  it("middleware redirects unauthenticated portal visitors and wrong-role cookies", async () => {
    const unauthPortal = await middleware(new NextRequest("http://localhost:3000/admin/users"));
    expect(unauthPortal.status).toBe(307);
    expect(unauthPortal.headers.get("location")).toContain("/login?next=%2Fadmin%2Fusers");

    const farmerToken = await createSessionToken({
      id: "65f000000000000000000001",
      email: "farmer@agrismart.lk",
      role: "farmer",
    });

    const wrongRolePortal = await middleware(
      new NextRequest("http://localhost:3000/admin/users", {
        headers: { cookie: `${SESSION_COOKIE}=${farmerToken}` },
      })
    );
    expect(wrongRolePortal.status).toBe(307);
    expect(wrongRolePortal.headers.get("location")).toMatch(/\/farmer$/);

    const unauthApi = await middleware(new NextRequest("http://localhost:3000/api/weather"));
    expect(unauthApi.status).toBe(401);
  });

  it("middleware forwards verified identity headers and rejects caller-supplied identity", async () => {
    const farmerToken = await createSessionToken({
      id: "65f000000000000000000001",
      email: "farmer@agrismart.lk",
      role: "farmer",
    });
    const response = await middleware(
      new NextRequest("http://localhost:3000/api/weather", {
        headers: {
          authorization: `Bearer ${farmerToken}`,
          "x-user-id": "attacker-id",
          "x-user-role": "admin",
        },
      })
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-request-x-user-id")).toBe("65f000000000000000000001");
    expect(response.headers.get("x-middleware-request-x-user-role")).toBe("farmer");
    expect(response.headers.get("x-middleware-override-headers")).toContain("x-user-id");
  });

  it("middleware preserves unauthenticated secret-protected public endpoints", async () => {
    const response = await middleware(
      new NextRequest("http://localhost:3000/api/cron/pipeline", { method: "POST" })
    );

    expect(response.status).toBe(200);

    const nestedRoute = await middleware(
      new NextRequest("http://localhost:3000/api/reference/import")
    );
    expect(nestedRoute.status).toBe(401);
  });
});
