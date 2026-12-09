import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import { marketplaceRepo, referenceRepo, userRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "buyer", "government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const [orders, crops, users] = await Promise.all([
      marketplaceRepo.listOrdersForUser(auth.user.id, auth.user.role),
      referenceRepo.listCrops(true),
      userRepo.list({}),
    ]);

    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const userMap = new Map(users.map((u) => [String(u._id), u]));

    const enriched = orders.map((o) => {
      const buyer = userMap.get(String(o.buyerId));
      const farmer = userMap.get(String(o.farmerId));
      return {
        _id: String(o._id),
        buyerId: String(o.buyerId),
        buyerName: buyer?.name ?? "Buyer",
        companyName: buyer?.organization ?? buyer?.name ?? "Buyer",
        farmerId: String(o.farmerId),
        farmerName: farmer?.name ?? "Grower",
        district: farmer?.district ?? "Sri Lanka",
        cropId: o.cropId,
        cropName: cropMap.get(o.cropId)?.name ?? o.cropId,
        quantityKg: o.quantityKg,
        pricePerKg: o.pricePerKg,
        totalValueLKR: Math.round(o.quantityKg * o.pricePerKg),
        deliveryDate: o.deliveryDate,
        grade: o.grade || "Standard Grade",
        status: o.status,
        createdAt: o.createdAt,
      };
    });

    return NextResponse.json({ success: true, data: { orders: enriched } });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load orders.", error: "Unable to load orders." },
      { status: 500 }
    );
  }
}
