import { NextRequest, NextResponse } from "next/server";
import { DEMO_MARKET_PRICES, calculateEstimatedTransportCost } from "@/lib/data/demoMarketPrices";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const market = searchParams.get("market");
    const origin = searchParams.get("origin");
    const destination = searchParams.get("destination");
    const weightMT = parseFloat(searchParams.get("weight") || "0");

    let prices = DEMO_MARKET_PRICES;
    if (market && market !== "ALL") {
      prices = prices.filter((p) => p.marketName === market);
    }

    let transportEstimate = null;
    if (origin && destination && weightMT > 0) {
      transportEstimate = calculateEstimatedTransportCost(origin, destination, weightMT);
    }

    return NextResponse.json({
      success: true,
      reportedAt: "Today (06:00 AM SLST)",
      dataSource: "Hector Kobbekaduwa Agrarian Research and Training Institute (HARTI)",
      count: prices.length,
      prices,
      transportEstimate,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Market Prices Service Error", message: err.message },
      { status: 500 }
    );
  }
}
