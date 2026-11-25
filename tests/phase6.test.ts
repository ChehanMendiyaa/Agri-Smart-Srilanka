import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { Types } from "mongoose";

process.env.N8N_WEBHOOK_SECRET = "n8n_test_secret_with_at_least_32_characters_long";

const notifications: Array<Record<string, unknown>> = [];
const mockUsers = [
  { _id: new Types.ObjectId("65f000000000000000000001"), role: "farmer", district: "Nuwara Eliya", active: true },
  { _id: new Types.ObjectId("65f000000000000000000002"), role: "farmer", district: "Anuradhapura", active: true },
];

vi.mock("@/lib/server/auth", () => ({
  requireApiRole: vi.fn(async () => ({
    user: {
      id: String(mockUsers[0]._id),
      email: "farmer@agrismart.lk",
      role: "farmer" as const,
      name: "Kumara",
      phone: "0771111111",
      district: "Nuwara Eliya",
      language: "en" as const,
      active: true,
    },
  })),
}));

vi.mock("@/lib/server/repositories", () => ({
  intelligenceRepo: {
    createNotification: vi.fn(async (doc: Record<string, unknown>) => {
      const seedKey = doc.seedKey;
      if (seedKey) {
        const previous = notifications.find((notification) => notification.seedKey === seedKey);
        if (previous) return previous;
      }
      const created = { _id: new Types.ObjectId(), createdAt: new Date(), ...doc };
      notifications.push(created);
      return created;
    }),
    listNotificationsForUser: vi.fn(async () => notifications),
    markNotificationRead: vi.fn(async () => true),
    markAllNotificationsRead: vi.fn(async () => notifications.length),
    softDeleteNotification: vi.fn(async () => true),
  },
  userRepo: {
    list: vi.fn(async () => mockUsers),
  },
}));

import { POST as webhookPost } from "@/app/api/webhooks/n8n/route";
import { PATCH as readPatch } from "@/app/api/notifications/read/route";

describe("Phase 6 n8n webhook security and notification persistence", () => {
  beforeEach(() => {
    notifications.length = 0;
  });

  it("rejects POST /api/webhooks/n8n with 401 when secret header is missing or wrong", async () => {
    const noSecret = await webhookPost(
      new NextRequest("http://localhost:3000/api/webhooks/n8n", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workflow: "WEATHER_ALERT", message: "Rain" }),
      })
    );
    expect(noSecret.status).toBe(401);

    const wrongSecret = await webhookPost(
      new NextRequest("http://localhost:3000/api/webhooks/n8n", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-n8n-secret": "wrong_secret_value_not_matching",
        },
        body: JSON.stringify({ workflow: "WEATHER_ALERT", message: "Rain" }),
      })
    );
    expect(wrongSecret.status).toBe(401);
  });

  it("accepts valid x-n8n-secret, creates Notification, and reports matching recipientCount", async () => {
    const res = await webhookPost(
      new NextRequest("http://localhost:3000/api/webhooks/n8n", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-n8n-secret": process.env.N8N_WEBHOOK_SECRET!,
        },
        body: JSON.stringify({
          eventId: "weather-event-run-001",
          workflow: "WEATHER_ALERT",
          district: "Nuwara Eliya",
          message: "Heavy afternoon rainfall warning.",
          severity: "WARNING",
          targetUserRole: "FARMER",
        }),
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.recipientCount).toBe(1);
    expect(notifications.length).toBe(1);

    const repeated = await webhookPost(
      new NextRequest("http://localhost:3000/api/webhooks/n8n", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-n8n-secret": process.env.N8N_WEBHOOK_SECRET!,
          "idempotency-key": "weather-event-run-001",
        },
        body: JSON.stringify({
          eventId: "weather-event-run-001",
          workflow: "WEATHER_ALERT",
          district: "Nuwara Eliya",
          message: "Heavy afternoon rainfall warning.",
        }),
      })
    );
    expect(repeated.status).toBe(200);
    expect(notifications.length).toBe(1);

    const readRes = await readPatch(
      new NextRequest("http://localhost:3000/api/notifications/read", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: String(notifications[0]._id), read: true }),
      })
    );
    expect(readRes.status).toBe(200);
  });

  it("requires an idempotency key for accepted inbound webhook events", async () => {
    const res = await webhookPost(
      new NextRequest("http://localhost:3000/api/webhooks/n8n", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-n8n-secret": process.env.N8N_WEBHOOK_SECRET!,
        },
        body: JSON.stringify({ workflow: "WEATHER_ALERT", message: "Rain expected." }),
      })
    );
    expect(res.status).toBe(400);
    expect(notifications.length).toBe(0);
  });
});
