import { beforeEach, describe, expect, it, vi } from "vitest";

const createdNotifications: Array<Record<string, unknown>> = [];

vi.mock("@/lib/server/repositories", () => ({
  intelligenceRepo: {
    createNotification: vi.fn(async (notification: Record<string, unknown>) => {
      createdNotifications.push(notification);
      return notification;
    }),
  },
  userRepo: {
    list: vi.fn(async () => [
      { role: "farmer", district: "Nuwara Eliya", active: true },
      { role: "farmer", district: "Anuradhapura", active: true },
    ]),
  },
}));

import { notify } from "@/lib/server/services/notifyService";

describe("in-app notifications", () => {
  beforeEach(() => {
    createdNotifications.length = 0;
  });

  it("persists a targeted notification and counts matching farmers", async () => {
    const result = await notify({
      audience: { role: "farmer", districtIds: ["nuwara-eliya"] },
      type: "weather",
      severity: "WARNING",
      title: "Weather advisory",
      body: "Check the forecast before field work.",
      source: "weather",
    });

    expect(result.recipientCount).toBe(1);
    expect(createdNotifications).toHaveLength(1);
    expect(createdNotifications[0]).toMatchObject({
      audience: { role: "farmer", districtIds: ["nuwara-eliya"] },
      type: "weather",
      severity: "WARNING",
      title: "Weather advisory",
    });
  });
});
