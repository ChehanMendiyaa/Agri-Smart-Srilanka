import "server-only";
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import {
  User,
  Farm,
  Cultivation,
  HarvestListing,
  BuyerRequirement,
  Order,
  DiseaseReport,
  DiseaseKnowledge,
  Notification,
  Directive,
  Market,
  MarketPrice,
  District,
  Crop,
} from "../models";
import {
  SRI_LANKA_DISTRICTS,
  SRI_LANKA_CROPS,
  DEMO_FARMS,
  DEMO_HARVEST_LISTINGS,
  DEMO_BUYER_REQUIREMENTS,
  DEMO_USERS,
  DISEASE_KNOWLEDGE_SEED,
  SEED_MARKETS,
  CROP_BASELINES,
  buildSeedMarketPrices,
} from "./seedData";

export interface SeedResult {
  includeDemoUsers: boolean;
  counts: {
    districts: number;
    crops: number;
    markets: number;
    marketPrices: number;
    diseaseKnowledge: number;
    users: number;
    farms: number;
    cultivations: number;
    harvestListings: number;
    buyerRequirements: number;
    orders: number;
    diseaseReports: number;
    notifications: number;
    directives: number;
  };
}

/**
 * Idempotently seeds reference datasets and, when includeDemoUsers is true,
 * demo stakeholder accounts, farms, cultivations, listings, orders, and alerts.
 */
export async function runSeed(options?: {
  includeDemoUsers?: boolean;
}): Promise<SeedResult> {
  const includeDemoUsers = options?.includeDemoUsers ?? false;

  // 1. Districts (natural key: id)
  await Promise.all(
    SRI_LANKA_DISTRICTS.map((d) =>
      District.updateOne(
        { id: d.id },
        {
          $set: {
            ...d,
            source: "demo",
            active: true,
          },
        },
        { upsert: true }
      )
    )
  );

  // 2. Crops (natural key: id)
  await Promise.all(
    SRI_LANKA_CROPS.map((c) => {
      const baseline = CROP_BASELINES[c.id] || { demandMT: 8500, supplyMT: 8100 };
      return Crop.updateOne(
        { id: c.id },
        {
          $set: {
            id: c.id,
            name: c.name,
            sinhalaName: c.sinhalaName,
            tamilName: c.tamilName,
            category: c.category,
            suitableAgroZones: c.suitableAgroZones,
            climateZones: c.climateZones,
            suitableSoilTypes: c.suitableSoilTypes,
            soilPhRange: c.soilPhRange,
            elevationRangeM: c.elevationRangeM,
            optimumTempC: c.optimumTempC,
            waterRequirement: c.waterRequirement,
            suitableSeasons: c.suitableSeasons,
            durationDays: c.durationDays,
            avgYieldPerAcreKg: c.avgYieldPerAcreKg,
            substitutesOnOversupply: c.substitutesOnOversupply,
            departmentOfAgriGuide: c.departmentOfAgriGuide,
            baselineDemandMT: baseline.demandMT,
            baselineSupplyMT: baseline.supplyMT,
            baselineSource: "demo",
            baselineAsOf: new Date("2026-11-01T00:00:00.000Z"),
            image: c.image,
            source: "demo",
            active: true,
          },
        },
        { upsert: true }
      );
    })
  );

  // 3. Markets (natural key: id)
  await Promise.all(
    SEED_MARKETS.map((m) =>
      Market.updateOne({ id: m.id }, { $set: m }, { upsert: true })
    )
  );

  // 4. Disease Knowledge Base (natural key: id)
  // Unverified seed entries without published source dates stay out of MongoDB until reviewed.
  await Promise.all(
    DISEASE_KNOWLEDGE_SEED.filter(
      (entry) => Boolean(entry.source && entry.sourceUrl && entry.retrievedAt && entry.asOfDate)
    ).map((entry) =>
      DiseaseKnowledge.updateOne(
        { id: entry.id },
        {
          $set: {
            ...entry,
            source: entry.source,
            sourceUrl: entry.sourceUrl,
            retrievedAt: new Date(entry.retrievedAt!),
            asOfDate: new Date(entry.asOfDate!),
            verified: entry.verified === true,
          },
        },
        { upsert: true, runValidators: true }
      )
    )
  );

  // 5. Market Prices (natural key: marketId + cropId + date)
  const priceRows = buildSeedMarketPrices();
  await MarketPrice.bulkWrite(
    priceRows.map((row) => ({
      updateOne: {
        filter: { marketId: row.marketId, cropId: row.cropId, date: row.date },
        update: { $set: row },
        upsert: true,
      },
    }))
  );

  // 6. Demo stakeholders & interconnected demo workflow records (dev/demo only)
  if (includeDemoUsers) {
    const demoPasswordHash = await bcrypt.hash("demo123", 10);
    const userMap = new Map<string, Types.ObjectId>();

    for (const demoUser of Object.values(DEMO_USERS)) {
      const doc = await User.findOneAndUpdate(
        { email: demoUser.email.toLowerCase() },
        {
          $set: {
            email: demoUser.email.toLowerCase(),
            passwordHash: demoPasswordHash,
            role: demoUser.role,
            name: demoUser.name,
            phone: demoUser.phone,
            title: demoUser.title,
            district: demoUser.district,
            organization: demoUser.organization,
            language: "en",
            active: true,
            source: "demo",
          },
        },
        { upsert: true, new: true }
      );
      userMap.set(demoUser.role, doc._id);
    }

    const farmerId = userMap.get("farmer")!;
    const officerId = userMap.get("government")!;
    const buyerId = userMap.get("buyer")!;

    const farmIdMap = new Map<string, Types.ObjectId>();
    const cultivationIdMap = new Map<string, Types.ObjectId>();

    for (const df of DEMO_FARMS) {
      const farmDoc = await Farm.findOneAndUpdate(
        { externalId: df.id },
        {
          $set: {
            externalId: df.id,
            ownerId: farmerId,
            name: df.name,
            districtId: df.districtId,
            dsDivision: df.dsDivision,
            gnDivision: df.gnDivision,
            agroZone: df.agroZone,
            elevationM: df.elevationMeters,
            location: {
              type: "Point",
              coordinates: [df.coordinates.lng, df.coordinates.lat],
            },
            landSizeAcres: df.landSizeAcres,
            soilType: df.soilType,
            soilPh: df.soilPh,
            waterSource: df.waterSource,
            landType: df.landType,
            healthStatus: df.healthStatus,
            photo: df.photo,
            source: "demo",
          },
        },
        { upsert: true, new: true }
      );
      farmIdMap.set(df.id, farmDoc._id);

      for (let idx = 0; idx < df.activeCrops.length; idx++) {
        const ac = df.activeCrops[idx];
        const seedKey = `${df.id}:${ac.cropId}:${idx}`;
        const cultDoc = await Cultivation.findOneAndUpdate(
          { seedKey },
          {
            $set: {
              seedKey,
              farmId: farmDoc._id,
              ownerId: farmerId,
              cropId: ac.cropId,
              acres: ac.acres,
              plantedDate: new Date(ac.plantedDate),
              expectedHarvestDate: new Date(ac.expectedHarvestDate),
              expectedYieldKg: ac.expectedYieldKg,
              contractedKg: 0,
              status: ac.status,
              source: "demo",
            },
          },
          { upsert: true, new: true }
        );
        cultivationIdMap.set(`${df.id}:${ac.cropId}`, cultDoc._id);
      }
    }

    // Harvest listings
    for (const hl of DEMO_HARVEST_LISTINGS) {
      const farmObjectId = farmIdMap.get(hl.farmId);
      const cultObjectId =
        cultivationIdMap.get(`${hl.farmId}:${hl.cropId}`) ||
        (await Cultivation.findOne({ farmId: farmObjectId }))?._id;
      if (!cultObjectId) continue;

      await HarvestListing.updateOne(
        { seedKey: hl.id },
        {
          $set: {
            seedKey: hl.id,
            cultivationId: cultObjectId,
            farmId: farmObjectId,
            ownerId: farmerId,
            cropId: hl.cropId,
            districtId: hl.district.toLowerCase().replace(/\s+/g, "-"),
            quantityKg: hl.quantityKg,
            remainingKg: hl.quantityKg,
            expectedDate: new Date(hl.expectedDate),
            askingPricePerKg: hl.askingPricePerKgLKR,
            grade: hl.qualityGrade,
            status: hl.status,
            photo: hl.photo,
            source: "demo",
          },
        },
        { upsert: true }
      );
    }

    // Buyer requirements
    for (const br of DEMO_BUYER_REQUIREMENTS) {
      await BuyerRequirement.updateOne(
        { seedKey: br.id },
        {
          $set: {
            seedKey: br.id,
            buyerId,
            cropId: br.cropId,
            targetQuantityKg: br.targetQuantityKg,
            fulfilledKg: 0,
            deadline: new Date(br.deliveryDeadline),
            preferredDistricts: br.preferredDistricts.map((d) =>
              d.toLowerCase().replace(/\s+/g, "-")
            ),
            maxPricePerKg: br.maxBudgetPriceLKR,
            quality: br.qualityRequirement,
            status: br.status,
            source: "demo",
          },
        },
        { upsert: true }
      );
    }

    // Sample order
    await Order.updateOne(
      { seedKey: "ord-8801" },
      {
        $set: {
          seedKey: "ord-8801",
          buyerId,
          farmerId,
          cropId: "carrot-nuwaraeliya",
          quantityKg: 2500,
          pricePerKg: 145,
          deliveryDate: new Date("2026-12-15T00:00:00.000Z"),
          grade: "Grade A (Export / Supermarket)",
          status: "Confirmed",
          source: "demo",
        },
      },
      { upsert: true }
    );

    // Sample disease report
    await DiseaseReport.updateOne(
      { seedKey: "dr-demo-1" },
      {
        $set: {
          seedKey: "dr-demo-1",
          userId: farmerId,
          farmId: farmIdMap.get("farm-ne-01"),
          districtId: "nuwara-eliya",
          cropId: "potato",
          diseaseName: "Late Blight (Phytophthora infestans)",
          pathogenType: "Fungal",
          screeningScore: 91,
          source: "kb",
        },
      },
      { upsert: true }
    );

    // Sample directive & notification
    await Directive.updateOne(
      { seedKey: "dir-demo-1" },
      {
        $set: {
          seedKey: "dir-demo-1",
          authorId: officerId,
          title: "Up-Country Carrot & Potato Staggered Planting Advisory",
          body: "Demo advisory: Farmers in Nuwara Eliya and Badulla are encouraged to review national demand forecasts before expanding carrot acreage this cycle.",
          targetDistricts: ["nuwara-eliya", "badulla"],
          targetRoles: ["farmer"],
          validUntil: new Date("2027-01-31T00:00:00.000Z"),
          source: "demo",
        },
      },
      { upsert: true }
    );

    await Notification.updateOne(
      { seedKey: "notif-demo-1" },
      {
        $set: {
          seedKey: "notif-demo-1",
          audience: { userId: farmerId, role: "farmer", districtIds: ["nuwara-eliya"] },
          type: "oversupply",
          severity: "WARNING",
          title: "Carrot Oversupply Advisory (Demo)",
          body: "Demo baseline indicates elevated carrot supply in Nuwara Eliya. Check Crop Recommendations for alternatives.",
          link: "/farmer/crop-recommendations",
          source: "demo",
        },
      },
      { upsert: true }
    );
  }

  const [
    districts,
    crops,
    markets,
    marketPrices,
    diseaseKnowledge,
    users,
    farms,
    cultivations,
    harvestListings,
    buyerRequirements,
    orders,
    diseaseReports,
    notifications,
    directives,
  ] = await Promise.all([
    District.countDocuments(),
    Crop.countDocuments(),
    Market.countDocuments(),
    MarketPrice.countDocuments(),
    DiseaseKnowledge.countDocuments(),
    User.countDocuments(),
    Farm.countDocuments(),
    Cultivation.countDocuments(),
    HarvestListing.countDocuments(),
    BuyerRequirement.countDocuments(),
    Order.countDocuments(),
    DiseaseReport.countDocuments(),
    Notification.countDocuments(),
    Directive.countDocuments(),
  ]);

  return {
    includeDemoUsers,
    counts: {
      districts,
      crops,
      markets,
      marketPrices,
      diseaseKnowledge,
      users,
      farms,
      cultivations,
      harvestListings,
      buyerRequirements,
      orders,
      diseaseReports,
      notifications,
      directives,
    },
  };
}
