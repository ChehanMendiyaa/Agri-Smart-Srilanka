import { beforeEach, describe, expect, it, vi } from "vitest";

const mockDelivery = {
  eventId: "notification:test:HARVEST_NOTIFICATION",
  workflow: "HARVEST_NOTIFICATION",
  payload: { message: "A harvest is available." },
  attempts: 1,
  _id: "delivery-id",
  status: "processing",
};

const repo = vi.hoisted(() => ({
  enqueue: vi.fn(),
  claimDue: vi.fn(),
  claimEvent: vi.fn(),
  markNotConfigured: vi.fn(),
  markEventNotConfigured: vi.fn(),
  markDelivered: vi.fn(),
  markFailed: vi.fn(),
}));

vi.mock("@/lib/server/repositories/webhookDeliveryRepo", () => ({
  webhookDeliveryRepo: repo,
}));

import { dispatchN8nOutbound } from "@/lib/server/services/notifyService";

describe("persistent n8n delivery adapter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("N8N_WEBHOOK_URL", "");
    vi.stubEnv("N8N_WEBHOOK_SECRET", "");
    repo.enqueue.mockResolvedValue({ ...mockDelivery, status: "pending" });
    repo.claimDue.mockResolvedValue(mockDelivery);
    repo.claimEvent.mockResolvedValue(mockDelivery);
    repo.markNotConfigured.mockResolvedValue(undefined);
    repo.markEventNotConfigured.mockResolvedValue(undefined);
    repo.markDelivered.mockResolvedValue(undefined);
    repo.markFailed.mockResolvedValue(undefined);
  });

  it("persists a not-configured state without making a network request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await dispatchN8nOutbound(mockDelivery.eventId, mockDelivery.workflow, mockDelivery.payload);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(repo.markEventNotConfigured).toHaveBeenCalledWith(
      mockDelivery.eventId,
      expect.any(Date)
    );
    expect(repo.claimEvent).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("sends the idempotency key and records successful delivery", async () => {
    vi.stubEnv("N8N_WEBHOOK_URL", "https://automation.example.org/webhook/agri");
    vi.stubEnv("N8N_WEBHOOK_SECRET", "n8n_delivery_test_secret_at_least_32_chars");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 202 })
    );

    await dispatchN8nOutbound(mockDelivery.eventId, mockDelivery.workflow, mockDelivery.payload);

    expect(repo.claimEvent).toHaveBeenCalledWith(
      mockDelivery.eventId,
      expect.any(Date),
      expect.any(Date)
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://automation.example.org/webhook/agri",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Idempotency-Key": mockDelivery.eventId,
          "x-n8n-secret": "n8n_delivery_test_secret_at_least_32_chars",
        }),
      })
    );
    expect(repo.markDelivered).toHaveBeenCalledWith("delivery-id", 202, expect.any(Date));
    fetchSpy.mockRestore();
  });

  it("records non-success responses for retry and does not treat them as delivered", async () => {
    vi.stubEnv("N8N_WEBHOOK_URL", "https://automation.example.org/webhook/agri");
    vi.stubEnv("N8N_WEBHOOK_SECRET", "n8n_delivery_test_secret_at_least_32_chars");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 503 })
    );

    await dispatchN8nOutbound(mockDelivery.eventId, mockDelivery.workflow, mockDelivery.payload);

    expect(repo.markFailed).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "delivery-id",
        attempts: 1,
        statusCode: 503,
        error: "n8n returned HTTP 503.",
      })
    );
    expect(repo.markDelivered).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
