import "server-only";
import { Types } from "mongoose";
import { connectDB } from "../db";
import {
  Market,
  MarketAlias,
  MarketPrice,
  District,
  Crop,
  DataSource,
  WeatherCache,
  AuditLog,
  type IMarketDoc,
  type IDistrictDoc,
  type ICropDoc,
  type IWeatherCacheDoc,
} from "../models";
import { computeFreshness } from "./pipelineRepo";

export interface MarketPriceDTO {
  marketId: string;
  cropId: string;
  date: Date;
  farmgate: number;
  wholesale: number;
  retail: number;
  priceChangeDailyPct: number;
  trend: "Up" | "Down" | "Stable";
  volumeTradedMT: number;
  priceType?: string;
  priceLKRPerKg?: number | null;
  unit?: string;
  source: string;
  sourceId?: string;
  sourceUrl?: string;
  asOf: Date;
  verified?: boolean;
  isEstimate?: boolean;
  stale?: boolean;
  marketName: string;
  marketCode: string;
  cropName: string;
}

export const referenceRepo = {
  async listDistricts(includeInactive = false): Promise<IDistrictDoc[]> {
    await connectDB();
    return District.find(includeInactive ? {} : { active: true }).sort({ name: 1 });
  },

  async getDistrictById(idOrName: string): Promise<IDistrictDoc | null> {
    await connectDB();
    const escaped = idOrName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return District.findOne({
      $or: [{ id: idOrName.toLowerCase().trim() }, { name: new RegExp(`^${escaped}$`, "i") }],
    });
  },

  async listCrops(includeInactive = false): Promise<ICropDoc[]> {
    await connectDB();
    return Crop.find(includeInactive ? {} : { active: true }).sort({ name: 1 });
  },

  async getCropById(id: string): Promise<ICropDoc | null> {
    await connectDB();
    return Crop.findOne({ id: id.toLowerCase().trim() });
  },

  async listMarkets(includeInactive = false): Promise<IMarketDoc[]> {
    await connectDB();
    return Market.find(includeInactive ? {} : { active: true }).sort({ name: 1 });
  },

  async resolveMarket(codeOrNameOrId: string): Promise<IMarketDoc | null> {
    await connectDB();
    const q = codeOrNameOrId.trim();
    if (!q || q.toUpperCase() === "ALL") return null;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const direct = await Market.findOne({
      $or: [
        { id: q.toLowerCase() },
        { code: q.toUpperCase() },
        { name: new RegExp(`^${escaped}`, "i") },
      ],
    });
    if (direct) return direct;

    const aliasDoc = await MarketAlias.findOne({ alias: q.toLowerCase() }).lean();
    if (!aliasDoc) return null;
    return Market.findOne({ id: aliasDoc.marketId });
  },

  async listMarketPrices(params?: {
    market?: string;
    cropId?: string;
    latestOnly?: boolean;
    includeEstimates?: boolean;
  }): Promise<{
    markets: IMarketDoc[];
    prices: MarketPriceDTO[];
  }> {
    await connectDB();
    const [markets, crops, sources] = await Promise.all([
      Market.find({ active: true }).sort({ name: 1 }),
      Crop.find({ active: true }),
      DataSource.find({ type: "price" }).lean(),
    ]);
    const marketMap = new Map(markets.map((m) => [m.id, m]));
    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const sourceMap = new Map(sources.map((s) => [s.id, s]));

    const query: Record<string, unknown> = {};
    if (!params?.includeEstimates) {
      query.isEstimate = { $ne: true };
    }
    if (params?.market && params.market.toUpperCase() !== "ALL") {
      const resolved = await this.resolveMarket(params.market);
      if (!resolved) {
        return { markets, prices: [] };
      }
      query.marketId = resolved.id;
    }
    if (params?.cropId) {
      query.cropId = params.cropId;
    }

    const rows = await MarketPrice.find(query)
      .sort({ date: -1, cropId: 1 })
      .limit(params?.latestOnly === false ? 5000 : 1200)
      .lean();

    let filtered = rows;
    if (params?.latestOnly) {
      const seen = new Set<string>();
      filtered = rows.filter((r) => {
        const key = `${r.marketId}:${r.cropId}:${Boolean(r.isEstimate)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    const enriched = filtered.map((r) => {
      const m = marketMap.get(r.marketId);
      const c = cropMap.get(r.cropId);
      const srcDoc = r.sourceId ? sourceMap.get(r.sourceId) : undefined;
      const fresh = srcDoc
        ? computeFreshness(srcDoc.lastSuccessAt ?? r.asOf, srcDoc.expectedMaxAgeDays ?? 7, srcDoc.ingestMode, srcDoc.lastStatus)
        : { stale: false };
      return {
        ...r,
        stale: fresh.stale,
        marketName: m?.name ?? r.marketId,
        marketCode: m?.code ?? r.marketId.toUpperCase(),
        cropName: c?.name ?? r.cropId,
      };
    });

    return { markets, prices: enriched };
  },

  async getWeatherCache(districtId: string): Promise<IWeatherCacheDoc | null> {
    await connectDB();
    return WeatherCache.findOne({ districtId: districtId.toLowerCase().trim() });
  },

  async upsertWeatherCache(
    districtId: string,
    payload: Record<string, unknown>
  ): Promise<IWeatherCacheDoc> {
    await connectDB();
    return WeatherCache.findOneAndUpdate(
      { districtId: districtId.toLowerCase().trim() },
      { $set: { payload, fetchedAt: new Date() } },
      { upsert: true, new: true }
    );
  },

  async listWeatherCaches(): Promise<IWeatherCacheDoc[]> {
    await connectDB();
    return WeatherCache.find().sort({ fetchedAt: -1 });
  },

  async upsertCrop(id: string, data: Partial<ICropDoc>): Promise<ICropDoc> {
    await connectDB();
    const normId = id.toLowerCase().trim();
    return Crop.findOneAndUpdate(
      { id: normId },
      { $set: { ...data, id: normId } },
      { upsert: true, new: true }
    );
  },

  async upsertDistrict(id: string, data: Partial<IDistrictDoc>): Promise<IDistrictDoc> {
    await connectDB();
    const normId = id.toLowerCase().trim();
    return District.findOneAndUpdate(
      { id: normId },
      { $set: { ...data, id: normId } },
      { upsert: true, new: true }
    );
  },

  async upsertMarket(id: string, data: Partial<IMarketDoc>): Promise<IMarketDoc> {
    await connectDB();
    const normId = id.toLowerCase().trim();
    return Market.findOneAndUpdate(
      { id: normId },
      { $set: { ...data, id: normId } },
      { upsert: true, new: true }
    );
  },

  async upsertMarketPricesBulk(
    rows: Array<{
      marketId: string;
      cropId: string;
      date: Date;
      farmgate: number;
      wholesale: number;
      retail: number;
      priceChangeDailyPct?: number;
      trend?: "Up" | "Down" | "Stable";
      volumeTradedMT?: number;
      source: string;
      asOf: Date;
    }>
  ): Promise<number> {
    await connectDB();
    if (rows.length === 0) return 0;
    const ops = rows.map((r) => ({
      updateOne: {
        filter: { cropId: r.cropId, marketId: r.marketId, date: r.date, isEstimate: false },
        update: {
          $set: {
            ...r,
            priceType: "wholesale" as const,
            priceLKRPerKg: r.wholesale,
            unit: "Rs/kg",
            sourceId: r.source,
            retrievedAt: new Date(),
            verified: true,
            isEstimate: false,
          },
        },
        upsert: true,
      },
    }));
    await MarketPrice.bulkWrite(ops as Parameters<typeof MarketPrice.bulkWrite>[0]);
    return rows.length;
  },

  async listAuditLogs(limit = 50) {
    await connectDB();
    return AuditLog.find().sort({ at: -1 }).limit(limit);
  },

  async logAudit(params: {
    actorId: string;
    action: string;
    entity: string;
    entityId: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    await connectDB();
    if (!Types.ObjectId.isValid(params.actorId)) return;
    await AuditLog.create({
      actorId: new Types.ObjectId(params.actorId),
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      metadata: params.metadata,
      at: new Date(),
    });
  },
};
