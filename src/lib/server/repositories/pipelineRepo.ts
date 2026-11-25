import "server-only";
import { Types } from "mongoose";
import { connectDB } from "../db";
import {
  Climatology,
  Crop,
  CropAlias,
  DataSource,
  DemandBaseline,
  DiseaseRiskIndex,
  DiseaseRule,
  District,
  Forecast,
  IngestRun,
  Market,
  MarketAlias,
  MarketPrice,
  ProductionStat,
  QuarantineRow,
} from "../models";

export type FreshnessLevel = "green" | "amber" | "red";

export interface SourceFreshnessDTO {
  id: string;
  name: string;
  publisher: string;
  url: string;
  type: string;
  licenseNote: string;
  automationAllowed: boolean;
  ingestMode: "auto" | "manual_import";
  updateFrequency: string;
  expectedMaxAgeDays: number;
  lastSuccessAt: string | null;
  lastStatus: string;
  ageDays: number | null;
  freshness: FreshnessLevel;
  stale: boolean;
}

export function computeFreshness(
  lastSuccessAt: Date | string | null | undefined,
  expectedMaxAgeDays: number,
  ingestMode: string,
  lastStatus?: string
): { ageDays: number | null; freshness: FreshnessLevel; stale: boolean } {
  if (!lastSuccessAt) {
    return {
      ageDays: null,
      freshness: ingestMode === "manual_import" ? "amber" : "red",
      stale: true,
    };
  }
  const dt = lastSuccessAt instanceof Date ? lastSuccessAt : new Date(lastSuccessAt);
  if (Number.isNaN(dt.getTime())) {
    return { ageDays: null, freshness: "red", stale: true };
  }
  const ageDays = Math.max(0, Math.round(((Date.now() - dt.getTime()) / (1000 * 60 * 60 * 24)) * 10) / 10);
  if (lastStatus === "failed") {
    return { ageDays, freshness: "red", stale: ageDays > expectedMaxAgeDays };
  }
  if (ageDays <= expectedMaxAgeDays) {
    return { ageDays, freshness: "green", stale: false };
  }
  if (ageDays <= expectedMaxAgeDays * 2 || ingestMode === "manual_import") {
    return { ageDays, freshness: "amber", stale: true };
  }
  return { ageDays, freshness: "red", stale: true };
}

export const pipelineRepo = {
  async resolveCropAliasId(rawCrop: string): Promise<string | null> {
    await connectDB();
    const cleaned = rawCrop.trim().toLowerCase();
    const direct = await Crop.findOne({ id: cleaned }).lean();
    if (direct) return direct.id;
    const alias = await CropAlias.findOne({ alias: cleaned }).lean();
    return alias?.cropId ?? null;
  },

  async resolveMarketAliasId(rawMarket: string): Promise<string | null> {
    await connectDB();
    const cleaned = rawMarket.trim().toLowerCase();
    const direct = await Market.findOne({
      $or: [{ id: cleaned }, { code: rawMarket.trim().toUpperCase() }],
    }).lean();
    if (direct) return direct.id;
    const alias = await MarketAlias.findOne({ alias: cleaned }).lean();
    return alias?.marketId ?? null;
  },

  async listSourcesWithFreshness(): Promise<SourceFreshnessDTO[]> {
    await connectDB();
    const rows = await DataSource.find().sort({ type: 1, id: 1 }).lean();
    return rows.map((s) => {
      const f = computeFreshness(
        s.lastSuccessAt ?? null,
        s.expectedMaxAgeDays ?? 7,
        s.ingestMode ?? "auto",
        s.lastStatus
      );
      return {
        id: s.id,
        name: s.name,
        publisher: s.publisher,
        url: s.url,
        type: s.type,
        licenseNote: s.licenseNote,
        automationAllowed: Boolean(s.automationAllowed),
        ingestMode: s.ingestMode,
        updateFrequency: s.updateFrequency,
        expectedMaxAgeDays: s.expectedMaxAgeDays,
        lastSuccessAt: s.lastSuccessAt ? new Date(s.lastSuccessAt).toISOString() : null,
        lastStatus: s.lastStatus ?? "registered",
        ...f,
      };
    });
  },

  async getPriceForecastBundle(params?: {
    cropId?: string;
    marketId?: string;
    priceType?: "wholesale" | "retail" | "farmgate";
    includeEstimates?: boolean;
  }) {
    await connectDB();
    const [allForecasts, crops, markets, sources] = await Promise.all([
      Forecast.find().sort({ cropId: 1, marketId: 1, priceType: 1, horizonStep: 1 }).lean(),
      Crop.find({ active: true }).sort({ name: 1 }).lean(),
      Market.find({ active: true }).sort({ name: 1 }).lean(),
      this.listSourcesWithFreshness(),
    ]);

    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const marketMap = new Map(markets.map((m) => [m.id, m]));
    const sourceMap = new Map(sources.map((s) => [s.id, s]));

    // Build summary catalog of evaluated series
    const seriesIndexMap = new Map<
      string,
      {
        cropId: string;
        cropName: string;
        marketId: string;
        marketName: string;
        priceType: string;
        status: string;
        method: string;
        nObservations: number;
        modelSmape: number | null;
        baselineSmape: number | null;
      }
    >();

    for (const f of allForecasts) {
      const k = `${f.cropId}::${f.marketId}::${f.priceType}`;
      if (!seriesIndexMap.has(k)) {
        seriesIndexMap.set(k, {
          cropId: f.cropId,
          cropName: cropMap.get(f.cropId)?.name ?? f.cropId,
          marketId: f.marketId,
          marketName: marketMap.get(f.marketId)?.name ?? f.marketId,
          priceType: f.priceType,
          status: f.status,
          method: f.method,
          nObservations: f.nObservations,
          modelSmape: f.modelSmape,
          baselineSmape: f.baselineSmape,
        });
      }
    }

    const availableSeries = Array.from(seriesIndexMap.values());
    let selectedCropId = params?.cropId?.toLowerCase().trim() || "";
    let selectedMarketId = params?.marketId?.toLowerCase().trim() || "";
    let selectedPriceType = params?.priceType || "retail";

    if (selectedMarketId) {
      const resolved = await this.resolveMarketAliasId(selectedMarketId);
      if (resolved) selectedMarketId = resolved;
    }

    if (!selectedCropId && availableSeries.length > 0) {
      const preferred =
        availableSeries.find((s) => s.status === "ok") ||
        availableSeries.find((s) => s.nObservations >= 24) ||
        availableSeries[0];
      selectedCropId = preferred.cropId;
      selectedMarketId = selectedMarketId || preferred.marketId;
      selectedPriceType = (preferred.priceType as "wholesale" | "retail" | "farmgate") || "retail";
    } else if (selectedCropId && !selectedMarketId) {
      const forCrop = availableSeries.filter((s) => s.cropId === selectedCropId);
      const preferred = forCrop.find((s) => s.status === "ok") || forCrop[0];
      if (preferred) {
        selectedMarketId = preferred.marketId;
        selectedPriceType =
          (params?.priceType as "wholesale" | "retail" | "farmgate") ||
          (preferred.priceType as "wholesale" | "retail" | "farmgate");
      }
    }

    const matchingForecasts = allForecasts.filter(
      (f) =>
        f.cropId === selectedCropId &&
        (!selectedMarketId || f.marketId === selectedMarketId) &&
        (!params?.priceType || f.priceType === selectedPriceType)
    );

    const effectiveMarketId = matchingForecasts[0]?.marketId || selectedMarketId;
    const effectivePriceType = matchingForecasts[0]?.priceType || selectedPriceType;

    // Aggregate observed monthly series from MarketPrice (strictly excluding estimates)
    const obsDocs = effectiveMarketId
      ? await MarketPrice.find({
          cropId: selectedCropId,
          marketId: effectiveMarketId,
          isEstimate: { $ne: true },
          priceLKRPerKg: { $gt: 0 },
        })
          .sort({ date: 1 })
          .lean()
      : [];

    const monthlyBuckets = new Map<string, number[]>();
    let lastObsAsOf: Date | null = null;
    let obsSourceId = "wfp_hdx";
    let obsSourceName = "WFP Sri Lanka - Food Prices (HDX)";
    for (const row of obsDocs) {
      const dt = new Date(row.date);
      const ym = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
      const val = Number(row.priceLKRPerKg ?? (effectivePriceType === "wholesale" ? row.wholesale : row.retail));
      if (val > 0) {
        const arr = monthlyBuckets.get(ym) ?? [];
        arr.push(val);
        monthlyBuckets.set(ym, arr);
        if (!lastObsAsOf || dt > lastObsAsOf) lastObsAsOf = dt;
        if (row.sourceId) obsSourceId = row.sourceId;
        if (row.source) obsSourceName = row.source;
      }
    }

    const history = Array.from(monthlyBuckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, vals]) => {
        const sorted = [...vals].sort((a, b) => a - b);
        const mid = sorted[Math.floor(sorted.length / 2)];
        return { month, observedLKRPerKg: Math.round(mid * 100) / 100 };
      });

    // Optional separate World Bank RTFP model estimates (never mixed into training/observed series)
    let modelEstimates: Array<{ month: string; estimateLKRPerKg: number; source: string }> = [];
    if (params?.includeEstimates && selectedCropId) {
      const estDocs = await MarketPrice.find({
        cropId: selectedCropId,
        isEstimate: true,
        priceLKRPerKg: { $gt: 0 },
      })
        .sort({ date: -1 })
        .limit(36)
        .lean();
      const estMap = new Map<string, number[]>();
      for (const e of estDocs) {
        const dt = new Date(e.date);
        const ym = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
        const arr = estMap.get(ym) ?? [];
        arr.push(Number(e.priceLKRPerKg));
        estMap.set(ym, arr);
      }
      modelEstimates = Array.from(estMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-24)
        .map(([month, vals]) => ({
          month,
          estimateLKRPerKg: Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 100) / 100,
          source: "World Bank RTFP (Model Estimate)",
        }));
    }

    const firstFc = matchingForecasts[0];
    const srcMeta = sourceMap.get(firstFc?.sourceId || obsSourceId);

    return {
      cropId: selectedCropId,
      cropName: cropMap.get(selectedCropId)?.name ?? selectedCropId,
      marketId: effectiveMarketId,
      marketName: marketMap.get(effectiveMarketId)?.name ?? effectiveMarketId,
      priceType: effectivePriceType,
      status: firstFc?.status ?? (history.length >= 24 ? "not_enough_data" : "not_enough_data"),
      method: firstFc?.method ?? "insufficient_data",
      trainStart: firstFc?.trainStart ?? (history[0]?.month || "N/A"),
      trainEnd: firstFc?.trainEnd ?? (history[history.length - 1]?.month || "N/A"),
      nObservations: firstFc?.nObservations ?? history.length,
      modelSmape: firstFc?.modelSmape ?? null,
      baselineSmape: firstFc?.baselineSmape ?? null,
      beatsBaseline: firstFc?.beatsBaseline ?? false,
      source: srcMeta?.name ?? obsSourceName,
      sourceId: firstFc?.sourceId ?? obsSourceId,
      asOfDate: firstFc?.asOfDate ?? lastObsAsOf ?? null,
      stale: srcMeta?.stale ?? false,
      history: history.slice(-36),
      forecasts: matchingForecasts
        .filter((f) => f.status !== "not_enough_data" && f.pointForecastLKR !== null)
        .map((f) => ({
          horizonStep: f.horizonStep,
          targetDate: f.targetDate,
          pointForecastLKR: f.pointForecastLKR,
          lower80: f.lower80,
          upper80: f.upper80,
          lower95: f.lower95,
          upper95: f.upper95,
        })),
      modelEstimates,
      availableSeries,
    };
  },

  async listDiseaseRisk(params?: {
    districtId?: string;
    cropId?: string;
    includeUnverifiedOptIn?: boolean;
  }) {
    await connectDB();
    const [indices, rules, districts] = await Promise.all([
      DiseaseRiskIndex.find({
        ...(params?.districtId ? { districtId: params.districtId.toLowerCase().trim() } : {}),
        ...(params?.cropId ? { cropId: params.cropId.toLowerCase().trim() } : {}),
        ...(params?.includeUnverifiedOptIn ? {} : { verified: true }),
      })
        .sort({ riskScore: -1, districtId: 1 })
        .lean(),
      DiseaseRule.find().lean(),
      District.find({ active: true }).lean(),
    ]);

    const ruleMap = new Map(rules.map((r) => [r.id, r]));
    const distMap = new Map(districts.map((d) => [d.id, d]));

    const items = indices.map((idx) => {
      const r = ruleMap.get(idx.diseaseRuleId);
      const d = distMap.get(idx.districtId);
      return {
        districtId: idx.districtId,
        districtName: d?.name ?? idx.districtId,
        cropId: idx.cropId,
        cropName: r?.cropName ?? idx.cropId,
        diseaseRuleId: idx.diseaseRuleId,
        diseaseName: idx.diseaseName,
        pathogenType: r?.pathogenType ?? "Unknown",
        growthStages: r?.growthStages ?? [],
        seasons: r?.seasons ?? [],
        riskScore: idx.riskScore,
        riskLevel: idx.riskLevel,
        drivers: idx.drivers,
        verified: idx.verified,
        validationStatus: idx.validationStatus || "rule-based, not statistically validated",
        citationTitle: r?.citationTitle ?? "Sri Lanka Department of Agriculture",
        citationUrl: r?.citationUrl ?? "https://doa.gov.lk/",
        citationPageOrSection: r?.citationPageOrSection ?? "",
        computedAt: idx.computedAt,
        asOfDate: idx.asOfDate,
      };
    });

    return {
      items,
      rules: rules.map((r) => ({
        id: r.id,
        cropId: r.cropId,
        cropName: r.cropName,
        diseaseName: r.diseaseName,
        pathogenType: r.pathogenType,
        growthStages: r.growthStages,
        seasons: r.seasons,
        citationTitle: r.citationTitle,
        citationUrl: r.citationUrl,
        verified: r.verified,
      })),
    };
  },

  async getClimatologyForDistrict(districtId: string, month?: number) {
    await connectDB();
    const m = month ?? new Date().getUTCMonth() + 1;
    return Climatology.findOne({ districtId: districtId.toLowerCase().trim(), month: m }).lean();
  },

  async getAdminPipelineSummary() {
    await connectDB();
    const [sources, runs, pendingQuarantine, recentQuarantine, prodStats, demandBaselines, priceCounts] =
      await Promise.all([
        this.listSourcesWithFreshness(),
        IngestRun.find().sort({ startedAt: -1 }).limit(30).lean(),
        QuarantineRow.find({ reviewStatus: "pending" }).sort({ createdAt: -1 }).limit(100).lean(),
        QuarantineRow.find({ reviewStatus: { $ne: "pending" } }).sort({ reviewedAt: -1 }).limit(20).lean(),
        ProductionStat.find().sort({ verified: -1, cropId: 1 }).lean(),
        DemandBaseline.find().sort({ cropId: 1 }).lean(),
        MarketPrice.aggregate([
          {
            $group: {
              _id: "$sourceId",
              count: { $sum: 1 },
              latestDate: { $max: "$date" },
            },
          },
        ]),
      ]);

    return {
      sources,
      runs,
      pendingQuarantine,
      recentQuarantine,
      productionStats: prodStats,
      demandBaselines,
      priceCountsBySource: priceCounts,
    };
  },

  async reviewQuarantineRow(params: {
    id: string;
    decision: "approved" | "rejected";
    reviewerEmail: string;
    overridePriceLKRPerKg?: number;
    overrideCropId?: string;
    overrideMarketId?: string;
  }) {
    await connectDB();
    if (!Types.ObjectId.isValid(params.id)) {
      throw new Error("Invalid quarantine row ID.");
    }
    const row = await QuarantineRow.findById(params.id);
    if (!row) {
      throw new Error("Quarantine row not found.");
    }

    if (params.decision === "approved") {
      const payload = (row.payload || {}) as Record<string, unknown>;
      const rawCrop = params.overrideCropId || String(payload.rawCrop || payload.crop || "");
      const rawMarket = params.overrideMarketId || String(payload.rawMarket || payload.market || "");
      const cropId = params.overrideCropId || (await this.resolveCropAliasId(rawCrop));
      const marketId = params.overrideMarketId || (await this.resolveMarketAliasId(rawMarket));
      const priceVal = params.overridePriceLKRPerKg ?? Number(payload.priceLKRPerKg ?? payload.price);

      if (!cropId || !marketId || !Number.isFinite(priceVal) || priceVal <= 0) {
        throw new Error(
          "Cannot approve row until cropId, marketId, and positive Rs/kg price are valid."
        );
      }

      const dt = payload.date ? new Date(String(payload.date)) : new Date();
      const priceTypeRaw = String(payload.priceType || "wholesale").toLowerCase();
      const priceType =
        priceTypeRaw === "retail" || priceTypeRaw === "farmgate" ? priceTypeRaw : "wholesale";
      const isEstimate = row.sourceId === "worldbank_rtfp";

      await MarketPrice.findOneAndUpdate(
        { cropId, marketId, date: dt, isEstimate },
        {
          $set: {
            cropId,
            marketId,
            date: dt,
            priceType: isEstimate ? "model_estimate" : priceType,
            priceLKRPerKg: Math.round(priceVal * 100) / 100,
            unit: "Rs/kg",
            farmgate: priceType === "farmgate" ? priceVal : 0,
            wholesale: priceType === "wholesale" ? priceVal : priceVal,
            retail: priceType === "retail" ? priceVal : priceVal,
            source: String(payload.source || row.sourceId),
            sourceId: row.sourceId,
            sourceUrl: row.sourceUrl,
            retrievedAt: row.retrievedAt,
            asOf: row.asOfDate || dt,
            parserVersion: row.parserVersion,
            rawDocumentSha256: row.rawDocumentSha256,
            verified: true,
            isEstimate,
          },
        },
        { upsert: true, new: true }
      );
    }

    row.reviewStatus = params.decision;
    row.reviewedBy = params.reviewerEmail;
    row.reviewedAt = new Date();
    await row.save();
    return row;
  },

  async importManualSourceRows(params: {
    sourceId: "cbsl_daily" | "harti_bulletin" | "dcs_srilanka";
    sourceUrl: string;
    csvText: string;
    reviewerEmail: string;
  }) {
    await connectDB();
    const lines = params.csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      throw new Error("CSV must have a header line and at least one data row.");
    }
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const now = new Date();
    const run = await IngestRun.create({
      pipeline: "admin-manual-import",
      sourceId: params.sourceId,
      startedAt: now,
      status: "running",
      rowsRead: lines.length - 1,
    });

    let inserted = 0;
    let quarantined = 0;

    try {
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(",").map((p) => p.trim());
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          obj[h] = parts[idx] ?? "";
        });

        const rawCrop = obj.cropid || obj.crop || obj.commodity || "";
        const rawMarket = obj.marketid || obj.market || "pettah";
        const cropId = await this.resolveCropAliasId(rawCrop);
        const marketId = await this.resolveMarketAliasId(rawMarket);
        const unit = (obj.unit || "Rs/kg").toLowerCase();
        const priceVal = Number(obj.price || obj.wholesale || obj.retail || obj.pricelkrperkg || 0);
        const ptype = obj.pricetype === "retail" ? "retail" : obj.pricetype === "farmgate" ? "farmgate" : "wholesale";
        const dt = obj.date ? new Date(obj.date) : now;

        const isKg = unit.includes("kg") || unit === "" || unit === "1kg";
        if (!cropId || !marketId || !Number.isFinite(priceVal) || priceVal <= 0 || !isKg || Number.isNaN(dt.getTime())) {
          quarantined++;
          await QuarantineRow.create({
            sourceId: params.sourceId,
            sourceUrl: params.sourceUrl,
            retrievedAt: now,
            asOfDate: Number.isNaN(dt.getTime()) ? now : dt,
            parserVersion: "admin-manual-csv-v1",
            reason: !cropId
              ? `Unknown crop: ${rawCrop}`
              : !marketId
                ? `Unknown market: ${rawMarket}`
                : !isKg
                  ? `Non-kg unit: ${obj.unit}`
                  : "Invalid positive price or date",
            payload: { ...obj, uploadedBy: params.reviewerEmail },
            reviewStatus: "pending",
          });
          continue;
        }

        await MarketPrice.findOneAndUpdate(
          { cropId, marketId, date: dt, isEstimate: false },
          {
            $set: {
              cropId,
              marketId,
              date: dt,
              priceType: ptype,
              priceLKRPerKg: Math.round(priceVal * 100) / 100,
              unit: "Rs/kg",
              farmgate: Number(obj.farmgate) > 0 ? Number(obj.farmgate) : ptype === "farmgate" ? priceVal : 0,
              wholesale: Number(obj.wholesale) > 0 ? Number(obj.wholesale) : priceVal,
              retail: Number(obj.retail) > 0 ? Number(obj.retail) : priceVal,
              source:
                params.sourceId === "cbsl_daily"
                  ? "Central Bank of Sri Lanka Daily Price Report"
                  : params.sourceId === "harti_bulletin"
                    ? "HARTI Weekly Food Commodities Bulletin"
                    : "Department of Census and Statistics",
              sourceId: params.sourceId,
              sourceUrl: params.sourceUrl,
              retrievedAt: now,
              asOf: dt,
              parserVersion: "admin-manual-csv-v1",
              verified: true,
              isEstimate: false,
            },
          },
          { upsert: true, new: true }
        );
        inserted++;
      }

      await DataSource.updateOne(
        { id: params.sourceId },
        { $set: { lastSuccessAt: now, lastStatus: quarantined > 0 ? "partial" : "success" } }
      );
      run.finishedAt = new Date();
      run.status = quarantined > 0 && inserted > 0 ? "partial" : "success";
      run.rowsInserted = inserted;
      run.rowsQuarantined = quarantined;
      await run.save();

      return { inserted, quarantined, runId: String(run._id) };
    } catch (err) {
      run.finishedAt = new Date();
      run.status = "failed";
      run.errorMessages = [err instanceof Error ? err.message : "Import failed"];
      await run.save();
      throw err;
    }
  },
};
