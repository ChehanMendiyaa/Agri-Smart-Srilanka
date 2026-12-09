import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { Types } from "mongoose";

const farmerId = new Types.ObjectId("65f000000000000000000011");
const buyerId = new Types.ObjectId("65f000000000000000000022");
const listingId = new Types.ObjectId("65f000000000000000000033");
const cultId = new Types.ObjectId("65f000000000000000000044");
const offerId = new Types.ObjectId("65f000000000000000000055");

const state = {
  listing: {
    _id: listingId,
    cultivationId: cultId,
    ownerId: farmerId,
    cropId: "carrot-nuwaraeliya",
    districtId: "nuwara-eliya",
    quantityKg: 2000,
    remainingKg: 2000,
    expectedDate: new Date("2026-12-20"),
    askingPricePerKg: 180,
    grade: "Grade A (Export / Supermarket)",
    status: "Available" as string,
  },
  cultivation: {
    _id: cultId,
    ownerId: farmerId,
    cropId: "carrot-nuwaraeliya",
    expectedYieldKg: 2500,
    contractedKg: 0,
    status: "Maturity" as string,
  },
  offer: {
    _id: offerId,
    listingId,
    requirementId: undefined,
    fromUserId: buyerId,
    toUserId: farmerId,
    cropId: "carrot-nuwaraeliya",
    quantityKg: 2000,
    pricePerKg: 175,
    status: "pending" as string,
  },
  orders: [] as Record<string, unknown>[],
  notifications: [] as Record<string, unknown>[],
};

vi.mock("@/lib/server/auth", () => ({
  requireApiRole: vi.fn(async (req: NextRequest) => {
    const asRole = req.headers.get("x-test-role") || "farmer";
    return {
      user: {
        id: asRole === "buyer" ? String(buyerId) : String(farmerId),
        email: `${asRole}@agrismart.lk`,
        role: asRole as "farmer" | "buyer",
        name: asRole === "buyer" ? "Buyer" : "Farmer",
        phone: "0770000000",
        language: "en" as const,
        active: true,
      },
    };
  }),
}));

vi.mock("@/lib/server/repositories", () => ({
  marketplaceRepo: {
    getOfferById: vi.fn(async () => state.offer),
    updateOffer: vi.fn(async (_id: string, upd: Record<string, unknown>) => {
      Object.assign(state.offer, upd);
      return state.offer;
    }),
    getHarvestListingById: vi.fn(async () => state.listing),
    updateHarvestListing: vi.fn(async (_id: string, upd: Record<string, unknown>) => {
      Object.assign(state.listing, upd);
      return state.listing;
    }),
    createOrder: vi.fn(async (data: Record<string, unknown>) => {
      const ord = { _id: new Types.ObjectId(), ...data };
      state.orders.push(ord);
      return ord;
    }),
  },
  cultivationRepo: {
    getById: vi.fn(async () => state.cultivation),
    updateOwned: vi.fn(async (_id: string, _owner: string, upd: Record<string, unknown>) => {
      Object.assign(state.cultivation, upd);
      return state.cultivation;
    }),
  },
  intelligenceRepo: {
    createNotification: vi.fn(async (n: Record<string, unknown>) => {
      state.notifications.push(n);
      return n;
    }),
  },
  userRepo: {
    list: vi.fn(async () => []),
  },
  referenceRepo: {},
  farmRepo: {},
}));

import { PATCH as offerPatch } from "@/app/api/offers/[id]/route";

describe("Phase 5 marketplace offer -> order -> contracted loop", () => {
  beforeEach(() => {
    state.listing.remainingKg = 2000;
    state.listing.status = "Available";
    state.cultivation.contractedKg = 0;
    state.cultivation.status = "Maturity";
    state.offer.status = "pending";
    state.orders = [];
    state.notifications = [];
  });

  it("prevents buyer (sender) from accepting their own offer (403)", async () => {
    const res = await offerPatch(
      new NextRequest(`http://localhost:3000/api/offers/${offerId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-test-role": "buyer" },
        body: JSON.stringify({ action: "accept" }),
      }),
      { params: Promise.resolve({ id: String(offerId) }) }
    );
    expect(res.status).toBe(403);
  });

  it("farmer accepting offer reduces listing to 0, marks cultivation Partly Contracted, creates Order and Notification", async () => {
    const res = await offerPatch(
      new NextRequest(`http://localhost:3000/api/offers/${offerId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-test-role": "farmer" },
        body: JSON.stringify({ action: "accept" }),
      }),
      { params: Promise.resolve({ id: String(offerId) }) }
    );
    expect(res.status).toBe(200);
    expect(state.offer.status).toBe("accepted");
    expect(state.listing.remainingKg).toBe(0);
    expect(state.listing.status).toBe("Sold Out");
    expect(state.cultivation.contractedKg).toBe(2000);
    expect(state.cultivation.status).toBe("Partly Contracted");
    expect(state.orders.length).toBe(1);
    expect(state.notifications.length).toBe(1);
  });
});
