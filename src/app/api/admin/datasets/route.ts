import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { referenceRepo } from "@/lib/server/repositories";
import { cropSchema, districtSchema, marketPriceInputSchema, marketSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const [crops, districts, markets, auditLogs] = await Promise.all([
      referenceRepo.listCrops(true),
      referenceRepo.listDistricts(true),
      referenceRepo.listMarkets(true),
      referenceRepo.listAuditLogs(25),
    ]);

    return NextResponse.json({
      success: true,
      data: { crops, districts, markets, auditLogs },
    });
  } catch (err) {
    console.error("GET /api/admin/datasets error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load admin datasets.", error: "Unable to load admin datasets." },
      { status: 500 }
    );
  }
}

const csvImportSchema = z.object({
  entity: z.literal("csv-prices"),
  mode: z.enum(["preview", "commit"]),
  csvText: z.string().min(10).max(500_000),
  source: z.string().trim().min(1).default("admin-csv"),
});

function parseCsvRows(csvText: string, defaultSource: string) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { validRows: [], errors: [{ line: 1, error: "CSV must contain a header row and data rows." }] };
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const validRows: Array<{
    marketId: string;
    cropId: string;
    date: Date;
    farmgate: number;
    wholesale: number;
    retail: number;
    source: string;
    asOf: Date;
  }> = [];
  const errors: Array<{ line: number; error: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",").map((p) => p.trim());
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = parts[idx] ?? "";
    });

    const parsed = marketPriceInputSchema.safeParse({
      marketId: obj.marketid || obj.market || "",
      cropId: obj.cropid || obj.crop || "",
      date: obj.date || "",
      farmgate: Number(obj.farmgate),
      wholesale: Number(obj.wholesale),
      retail: Number(obj.retail),
      source: obj.source || defaultSource,
      asOf: obj.asof || obj.date || new Date().toISOString().slice(0, 10),
    });

    if (!parsed.success) {
      errors.push({ line: i + 1, error: parsed.error.issues[0]?.message || "Invalid row" });
    } else {
      validRows.push({
        marketId: parsed.data.marketId.toLowerCase(),
        cropId: parsed.data.cropId.toLowerCase(),
        date: new Date(parsed.data.date),
        farmgate: parsed.data.farmgate,
        wholesale: parsed.data.wholesale,
        retail: parsed.data.retail,
        source: parsed.data.source,
        asOf: new Date(parsed.data.asOf),
      });
    }
  }

  return { validRows, errors };
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();

    if (body?.entity === "csv-prices") {
      const parsed = csvImportSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Invalid CSV import request.", error: "Invalid CSV import request." },
          { status: 400 }
        );
      }

      const { validRows, errors } = parseCsvRows(parsed.data.csvText, parsed.data.source);
      if (parsed.data.mode === "preview") {
        return NextResponse.json({
          success: true,
          data: {
            previewCount: validRows.length,
            errorCount: errors.length,
            sampleRows: validRows.slice(0, 10),
            errors: errors.slice(0, 20),
          },
        });
      }

      const insertedCount = await referenceRepo.upsertMarketPricesBulk(validRows);
      await referenceRepo.logAudit({
        actorId: auth.user.id,
        action: "IMPORT_MARKET_PRICES_CSV",
        entity: "MarketPrice",
        entityId: "bulk",
        metadata: { insertedCount, errorCount: errors.length },
      });
      return NextResponse.json({
        success: true,
        data: { insertedCount, errorCount: errors.length },
      });
    }

    if (body?.entity === "crop") {
      const parsed = cropSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Invalid crop record.", error: "Invalid crop record." },
          { status: 400 }
        );
      }
      const crop = await referenceRepo.upsertCrop(parsed.data.id, {
        ...parsed.data,
        baselineAsOf: new Date(parsed.data.baselineAsOf),
      });
      await referenceRepo.logAudit({
        actorId: auth.user.id,
        action: "UPSERT_CROP",
        entity: "Crop",
        entityId: crop.id,
      });
      return NextResponse.json({ success: true, data: { crop } }, { status: 201 });
    }

    if (body?.entity === "district") {
      const parsed = districtSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Invalid district record.", error: "Invalid district record." },
          { status: 400 }
        );
      }
      const district = await referenceRepo.upsertDistrict(parsed.data.id, parsed.data);
      await referenceRepo.logAudit({
        actorId: auth.user.id,
        action: "UPSERT_DISTRICT",
        entity: "District",
        entityId: district.id,
      });
      return NextResponse.json({ success: true, data: { district } }, { status: 201 });
    }

    if (body?.entity === "market") {
      const parsed = marketSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Invalid market record.", error: "Invalid market record." },
          { status: 400 }
        );
      }
      const market = await referenceRepo.upsertMarket(parsed.data.id, parsed.data);
      await referenceRepo.logAudit({
        actorId: auth.user.id,
        action: "UPSERT_MARKET",
        entity: "Market",
        entityId: market.id,
      });
      return NextResponse.json({ success: true, data: { market } }, { status: 201 });
    }

    return NextResponse.json({ success: false, code: "ERR_INVALID_INPUT", message: "Unknown dataset entity.", error: "Unknown dataset entity." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin/datasets error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Dataset operation failed.", error: "Dataset operation failed." },
      { status: 500 }
    );
  }
}

const patchSchema = z.object({
  entity: z.enum(["crop", "district", "market"]),
  id: z.string().trim().min(1),
  updates: z.record(z.string(), z.unknown()),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid dataset update request.", error: "Invalid dataset update request." },
        { status: 400 }
      );
    }

    const { entity, id, updates } = parsed.data;
    let updated: unknown = null;
    if (entity === "crop") {
      updated = await referenceRepo.upsertCrop(id, updates);
    } else if (entity === "district") {
      updated = await referenceRepo.upsertDistrict(id, updates);
    } else {
      updated = await referenceRepo.upsertMarket(id, updates);
    }

    await referenceRepo.logAudit({
      actorId: auth.user.id,
      action: `UPDATE_${entity.toUpperCase()}`,
      entity,
      entityId: id,
      metadata: updates,
    });

    return NextResponse.json({ success: true, data: { record: updated } });
  } catch (err) {
    console.error("PATCH /api/admin/datasets error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update dataset record.", error: "Unable to update dataset record." },
      { status: 500 }
    );
  }
}
