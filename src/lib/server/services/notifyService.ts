import "server-only";
import { Types } from "mongoose";
import { intelligenceRepo, userRepo } from "@/lib/server/repositories";
import { webhookDeliveryRepo } from "@/lib/server/repositories/webhookDeliveryRepo";
import type { UserRole } from "@/lib/shared/schemas";

export interface NotifyInput {
  audience: {
    userId?: string;
    role?: UserRole | "all";
    districtIds?: string[];
  };
  type: "weather" | "oversupply" | "disease" | "marketplace" | "directive" | "system";
  severity?: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  body: string;
  link?: string;
  source?: string;
  dispatchN8nWorkflow?: string;
  idempotencyKey?: string;
}

function getN8nDeliveryConfig(): { url: string; secret: string } | null {
  const rawUrl = process.env.N8N_WEBHOOK_URL?.trim();
  const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
  if (!rawUrl || !secret || secret.length < 32) return null;

  try {
    const url = new URL(rawUrl);
    const isLocalDevelopment =
      process.env.NODE_ENV !== "production" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1");
    if (
      (url.protocol !== "https:" && !isLocalDevelopment) ||
      url.username ||
      url.password ||
      url.hostname.endsWith(".example")
    ) {
      return null;
    }
    return { url: url.toString(), secret };
  } catch {
    return null;
  }
}

async function deliverOneN8nEvent(eventId?: string): Promise<boolean> {
  const now = new Date();
  const leaseUntil = new Date(now.getTime() + 30_000);
  const delivery = eventId
    ? await webhookDeliveryRepo.claimEvent(eventId, now, leaseUntil)
    : await webhookDeliveryRepo.claimDue(now, leaseUntil);
  if (!delivery) return false;

  const config = getN8nDeliveryConfig();
  if (!config) {
    await webhookDeliveryRepo.markNotConfigured(
      String(delivery._id),
      new Date(now.getTime() + 15 * 60_000)
    );
    return true;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-n8n-secret": config.secret,
        "Idempotency-Key": delivery.eventId,
      },
      body: JSON.stringify({
        ...delivery.payload,
        workflow: delivery.workflow,
        eventId: delivery.eventId,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      await webhookDeliveryRepo.markFailed({
        id: String(delivery._id),
        attempts: delivery.attempts,
        nextAttemptAt: new Date(now.getTime() + Math.min(60, 2 ** delivery.attempts) * 60_000),
        statusCode: response.status,
        error: `n8n returned HTTP ${response.status}.`,
      });
      return true;
    }

    await webhookDeliveryRepo.markDelivered(String(delivery._id), response.status, new Date());
    return true;
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    await webhookDeliveryRepo.markFailed({
      id: String(delivery._id),
      attempts: delivery.attempts,
      nextAttemptAt: new Date(now.getTime() + Math.min(60, 2 ** delivery.attempts) * 60_000),
      error: timedOut ? "n8n request timed out." : "n8n request failed.",
    });
    return true;
  } finally {
    clearTimeout(timer);
  }
}

export async function dispatchN8nOutbound(
  eventId: string,
  workflow: string,
  payload: Record<string, unknown>
): Promise<void> {
  const delivery = await webhookDeliveryRepo.enqueue({ eventId, workflow, payload });
  if (delivery.status === "delivered" || delivery.status === "failed") return;
  if (!getN8nDeliveryConfig()) {
    await webhookDeliveryRepo.markEventNotConfigured(
      eventId,
      new Date(Date.now() + 15 * 60_000)
    );
    return;
  }
  await deliverOneN8nEvent(eventId);
}

export async function retryPendingN8nDeliveries(limit = 10): Promise<number> {
  let processed = 0;
  while (processed < limit) {
    const didProcess = await deliverOneN8nEvent();
    if (!didProcess) break;
    processed++;
  }
  return processed;
}

/**
 * Central notification service: stores Notification records in MongoDB and returns estimated recipient count.
 */
export async function notify(input: NotifyInput): Promise<{ recipientCount: number }> {
  const audienceDoc: {
    userId?: Types.ObjectId;
    role?: UserRole | "all";
    districtIds: string[];
  } = {
    districtIds: input.audience.districtIds ?? [],
  };

  if (input.audience.userId && Types.ObjectId.isValid(input.audience.userId)) {
    audienceDoc.userId = new Types.ObjectId(input.audience.userId);
  }
  if (input.audience.role) {
    audienceDoc.role = input.audience.role;
  }

  const notification = await intelligenceRepo.createNotification({
    ...(input.idempotencyKey ? { seedKey: `n8n:${input.idempotencyKey}` } : {}),
    audience: audienceDoc,
    type: input.type,
    severity: input.severity ?? "INFO",
    title: input.title,
    body: input.body,
    link: input.link,
    readBy: [],
    deletedBy: [],
    source: input.source ?? "user",
  });

  if (input.dispatchN8nWorkflow) {
    await dispatchN8nOutbound(
      `notification:${String(notification._id)}:${input.dispatchN8nWorkflow}`,
      input.dispatchN8nWorkflow,
      {
        severity: input.severity ?? "INFO",
        title: input.title,
        message: input.body,
        districts: audienceDoc.districtIds,
        role: audienceDoc.role ?? "farmer",
      }
    );
  }

  if (audienceDoc.userId) {
    return { recipientCount: 1 };
  }

  const users = await userRepo.list({
    active: true,
    role:
      audienceDoc.role && audienceDoc.role !== "all"
        ? audienceDoc.role
        : undefined,
  });

  if (audienceDoc.districtIds.length === 0) {
    return { recipientCount: users.length };
  }

  const normalizedDistricts = new Set(
    audienceDoc.districtIds.map((d) => d.toLowerCase().trim())
  );
  const matched = users.filter((u) => {
    const ud = (u.district || "").toLowerCase().trim();
    const slug = ud.replace(/\s+/g, "-");
    return normalizedDistricts.has(ud) || normalizedDistricts.has(slug);
  });

  return { recipientCount: matched.length };
}
