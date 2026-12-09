import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { marketplaceRepo } from "@/lib/server/repositories";
import { orderStatusSchema } from "@/lib/shared/schemas";
import { notify } from "@/lib/server/services/notifyService";

export const dynamic = "force-dynamic";

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  Confirmed: ["In Transit", "Delivered", "Cancelled"],
  "In Transit": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

const patchSchema = z.object({
  status: orderStatusSchema,
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["farmer", "buyer"]);
  if (auth.response) return auth.response;

  try {
    const order = await marketplaceRepo.getOrderById(id);
    if (!order) {
      return NextResponse.json({ success: false, code: "ERR_NOT_FOUND", message: "Order not found.", error: "Order not found." }, { status: 404 });
    }

    const isBuyer = String(order.buyerId) === auth.user.id;
    const isFarmer = String(order.farmerId) === auth.user.id;
    if (!isBuyer && !isFarmer) {
      return NextResponse.json({ success: false, code: "ERR_FORBIDDEN", message: "Forbidden.", error: "Forbidden." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid order status.", error: "Invalid order status." },
        { status: 400 }
      );
    }

    const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
    if (!allowed.includes(parsed.data.status)) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: `Cannot transition order from ${order.status} to ${parsed.data.status}.`, error: `Cannot transition order from ${order.status} to ${parsed.data.status}.` },
        { status: 400 }
      );
    }

    const updated = await marketplaceRepo.updateOrder(id, { status: parsed.data.status });
    const counterpartyId = isBuyer ? String(order.farmerId) : String(order.buyerId);

    await notify({
      audience: { userId: counterpartyId },
      type: "marketplace",
      title: `Order Marked ${parsed.data.status}`,
      body: `${auth.user.name} updated order #${String(order._id).slice(-6)} to ${parsed.data.status}.`,
    });

    return NextResponse.json({ success: true, data: { order: updated } });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update order.", error: "Unable to update order." },
      { status: 500 }
    );
  }
}
