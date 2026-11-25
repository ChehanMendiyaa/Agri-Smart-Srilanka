from __future__ import annotations

import json
import math
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pandas as pd
import requests
from pymongo import UpdateOne

from .aliases import CROP_ALIASES, MARKET_ALIASES
from .cbsl_parser import parse_cbsl_pdf
from .db import DOCS_DIR, finish_ingest_run, start_ingest_run, utcnow
from .disease_risk import CITED_DISEASE_RULES, score_rule_against_weather
from .fetcher import USER_AGENT, download_cached, save_raw_artifact, sha256_bytes
from .forecasting import forecast_monthly_series
from .validator import SOURCE_PRECEDENCE, compute_crop_medians, validate_price_row

SOURCE_CATALOG: list[dict[str, Any]] = [
    {
        "id": "cbsl_daily",
        "name": "Central Bank of Sri Lanka Daily Price Report",
        "publisher": "Central Bank of Sri Lanka (CBSL)",
        "url": "https://www.cbsl.gov.lk/en/statistics/economic-indicators/price-report",
        "type": "price",
        "licenseNote": "Public statistical indicator PDF; automated HTTP requests returned 403 Forbidden on robots/PDF endpoint, so marked manual_import via Admin PDF upload.",
        "automationAllowed": False,
        "ingestMode": "manual_import",
        "updateFrequency": "daily",
        "expectedMaxAgeDays": 3,
    },
    {
        "id": "harti_bulletin",
        "name": "HARTI Weekly Food Commodities Bulletin",
        "publisher": "Hector Kobbekaduwa Agrarian Research and Training Institute (HARTI)",
        "url": "https://www.harti.gov.lk",
        "type": "price",
        "licenseNote": "Government research publication; origin TLS handshake timed out from pipeline host, so marked manual_import via Admin PDF/CSV upload.",
        "automationAllowed": False,
        "ingestMode": "manual_import",
        "updateFrequency": "weekly",
        "expectedMaxAgeDays": 10,
    },
    {
        "id": "wfp_hdx",
        "name": "WFP Sri Lanka - Food Prices (HDX)",
        "publisher": "World Food Programme / Humanitarian Data Exchange",
        "url": "https://data.humdata.org/dataset/0298c598-d312-4771-b564-f4ac4d831f05/resource/3638f0d6-9969-48cf-a919-1d879d037ec6/download/wfp_food_prices_lka.csv",
        "type": "price",
        "licenseNote": "Creative Commons Attribution for Intergovernmental Organisations (CC BY-IGO). Observed compiled retail/wholesale prices from HARTI/DCS/CBSL.",
        "automationAllowed": True,
        "ingestMode": "auto",
        "updateFrequency": "monthly",
        "expectedMaxAgeDays": 45,
    },
    {
        "id": "worldbank_rtfp",
        "name": "World Bank Real Time Food Prices - Sri Lanka (Model Estimates)",
        "publisher": "World Bank Group (HDX Mirror)",
        "url": "https://data.humdata.org/dataset/faa148e7-c81d-4bce-a68a-723731208311/resource/ec5d2a34-3c19-4380-8a76-4d203f4fd0db/download/real-time-food-prices-for-sri-lanka.csv",
        "type": "price",
        "licenseNote": "Creative Commons Attribution International (CC BY). Modelled market price estimates, never mixed unlabelled with observed prices.",
        "automationAllowed": True,
        "ingestMode": "auto",
        "updateFrequency": "monthly",
        "expectedMaxAgeDays": 45,
    },
    {
        "id": "worldbank_indicators",
        "name": "World Bank Open Data - Sri Lanka Indicators",
        "publisher": "World Bank Group",
        "url": "https://api.worldbank.org/v2/country/LKA/indicator/AG.YLD.CREL.KG",
        "type": "production",
        "licenseNote": "Creative Commons Attribution 4.0 (CC BY-4.0).",
        "automationAllowed": True,
        "ingestMode": "auto",
        "updateFrequency": "seasonal",
        "expectedMaxAgeDays": 365,
    },
    {
        "id": "dcs_srilanka",
        "name": "Department of Census and Statistics - Agriculture & Price Statistics",
        "publisher": "Department of Census and Statistics (Sri Lanka)",
        "url": "http://www.statistics.gov.lk/Agriculture/StaticalInformation",
        "type": "production",
        "licenseNote": "Government statistical publications; automated PDF discovery unverified -> manual CSV/stat import where required.",
        "automationAllowed": False,
        "ingestMode": "manual_import",
        "updateFrequency": "seasonal",
        "expectedMaxAgeDays": 180,
    },
    {
        "id": "doa_srilanka",
        "name": "Department of Agriculture Sri Lanka (RRDI / HORDI / FCRDI)",
        "publisher": "Department of Agriculture Sri Lanka",
        "url": "https://doa.gov.lk/",
        "type": "disease",
        "licenseNote": "robots.txt Allow: / with Crawl-delay: 5. Official Sri Lankan agronomy & crop pathology advisories.",
        "automationAllowed": True,
        "ingestMode": "auto",
        "updateFrequency": "static",
        "expectedMaxAgeDays": 365,
    },
    {
        "id": "open_meteo_forecast",
        "name": "Open-Meteo 7-Day Forecast API",
        "publisher": "Open-Meteo",
        "url": "https://api.open-meteo.com/v1/forecast",
        "type": "weather",
        "licenseNote": "Free API tier is restricted to non-commercial / research use (CC BY 4.0 data). Paid commercial endpoint required before commercial launch.",
        "automationAllowed": True,
        "ingestMode": "auto",
        "updateFrequency": "daily",
        "expectedMaxAgeDays": 2,
    },
    {
        "id": "open_meteo_archive",
        "name": "Open-Meteo Historical ERA5 Weather Archive",
        "publisher": "Open-Meteo / Copernicus ERA5",
        "url": "https://archive-api.open-meteo.com/v1/archive",
        "type": "weather",
        "licenseNote": "Non-commercial free tier (Copernicus ERA5 CC BY 4.0).",
        "automationAllowed": True,
        "ingestMode": "auto",
        "updateFrequency": "monthly",
        "expectedMaxAgeDays": 60,
    },
    {
        "id": "geoboundaries_lka",
        "name": "geoBoundaries Sri Lanka ADM2 Districts",
        "publisher": "geoBoundaries / OpenStreetMap",
        "url": "https://www.geoboundaries.org/api/current/gbOpen/LKA/ADM2/",
        "type": "reference",
        "licenseNote": "Open Data Commons Open Database License 1.0 (ODbL-1.0).",
        "automationAllowed": True,
        "ingestMode": "auto",
        "updateFrequency": "static",
        "expectedMaxAgeDays": 365,
    },
]


def register_sources(db: Any) -> int:
    now = utcnow()
    for src in SOURCE_CATALOG:
        db["datasources"].update_one(
            {"id": src["id"]},
            {
                "$set": {
                    **src,
                    "termsCheckedAt": now,
                    "updatedAt": now,
                },
                "$setOnInsert": {"lastSuccessAt": None, "lastStatus": "registered", "createdAt": now},
            },
            upsert=True,
        )
    return len(SOURCE_CATALOG)


def sync_reference(db: Any) -> dict[str, int]:
    run_id = start_ingest_run(db, "sync-reference", "geoboundaries_lka")
    now = utcnow()
    try:
        # 1. Market aliases
        m_ops = [
            UpdateOne(
                {"alias": alias},
                {
                    "$set": {
                        "alias": alias,
                        "marketId": mid,
                        "marketName": mname,
                        "sourceId": "geoboundaries_lka",
                        "verified": True,
                    }
                },
                upsert=True,
            )
            for alias, (mid, mname) in MARKET_ALIASES.items()
        ]
        if m_ops:
            db["marketaliases"].bulk_write(m_ops)

        # 2. Crop aliases
        c_ops = [
            UpdateOne(
                {"alias": alias},
                {
                    "$set": {
                        "alias": alias,
                        "cropId": cid,
                        "variety": var,
                        "unit": "Rs/kg",
                        "conversionFactorToKg": 1,
                        "sourceId": "doa_srilanka",
                        "verified": True,
                    }
                },
                upsert=True,
            )
            for alias, (cid, var) in CROP_ALIASES.items()
        ]
        if c_ops:
            db["cropaliases"].bulk_write(c_ops)

        # Drop legacy 3-field unique index if present so observed + model_estimate rows never collide
        if "cropId_1_marketId_1_date_1" in db["marketprices"].index_information():
            db["marketprices"].drop_index("cropId_1_marketId_1_date_1")
        db["marketprices"].create_index(
            [("cropId", 1), ("marketId", 1), ("date", 1), ("isEstimate", 1)], unique=True
        )

        # Ensure key markets from CBSL & WFP exist cleanly
        extra_markets = [
            ("narahenpita", "NARAHENPITA", "Narahenpita Economic Centre", "colombo", [79.8781, 6.8920]),
            ("marandagahamula", "MARANDAGAHAMULA", "Marandagahamula Rice Market", "gampaha", [80.0252, 7.2185]),
            ("peliyagoda", "PELIYAGODA", "Peliyagoda Central Market", "gampaha", [79.8833, 6.9595]),
            ("negombo", "NEGOMBO", "Negombo Market", "gampaha", [79.8358, 7.2008]),
            ("galle", "GALLE", "Galle Market", "galle", [80.2210, 6.0535]),
            ("kurunegala", "KURUNEGALA", "Kurunegala Market", "kurunegala", [80.3649, 7.4863]),
            ("jaffna", "JAFFNA", "Jaffna Market", "jaffna", [80.0255, 9.6615]),
            ("anuradhapura", "ANURADHAPURA", "Anuradhapura Market", "anuradhapura", [80.4037, 8.3114]),
            ("badulla", "BADULLA", "Badulla Market", "badulla", [81.0550, 6.9934]),
            ("ratnapura", "RATNAPURA", "Ratnapura Market", "ratnapura", [80.3992, 6.6828]),
            ("trincomalee", "TRINCOMALEE", "Trincomalee Market", "trincomalee", [81.2152, 8.5874]),
            ("batticaloa", "BATTICALOA", "Batticaloa Market", "batticaloa", [81.6924, 7.7102]),
            ("ampara", "AMPARA", "Ampara Market", "ampara", [81.6720, 7.2912]),
            ("matale", "MATALE", "Matale Market", "matale", [80.6234, 7.4675]),
            ("polonnaruwa", "POLONNARUWA", "Polonnaruwa Market", "polonnaruwa", [81.0003, 7.9403]),
            ("puttalam", "PUTTALAM", "Puttalam Market", "puttalam", [79.8283, 8.0408]),
            ("kilinochchi", "KILINOCHCHI", "Kilinochchi Market", "kilinochchi", [80.4037, 9.3803]),
            ("mannar", "MANNAR", "Mannar Market", "mannar", [79.9044, 8.9810]),
            ("vavuniya", "VAVUNIYA", "Vavuniya Market", "vavuniya", [80.4982, 8.7542]),
            ("hambantota", "HAMBANTOTA", "Hambantota Market", "hambantota", [81.1185, 6.1429]),
            ("matara", "MATARA", "Matara Market", "matara", [80.5550, 5.9549]),
            ("monaragala", "MONARAGALA", "Monaragala Market", "monaragala", [81.3507, 6.8728]),
            ("gampaha", "GAMPAHA", "Gampaha Market", "gampaha", [79.9951, 7.0873]),
            ("kalutara", "KALUTARA", "Kalutara Market", "kalutara", [79.9593, 6.5854]),
            ("mullaitivu", "MULLAITIVU", "Mullaitivu Market", "mullaitivu", [80.8142, 9.2671]),
            ("nuwara-eliya", "NUWARA_ELIYA", "Nuwara Eliya Market", "nuwara-eliya", [80.7891, 6.9497]),
            ("national-average", "NATIONAL", "Sri Lanka National Average", "colombo", [80.7718, 7.8731]),
        ]
        for mid, code, name, dist_id, coords in extra_markets:
            db["markets"].update_one(
                {"id": mid},
                {
                    "$setOnInsert": {
                        "id": mid,
                        "code": code,
                        "name": name,
                        "districtId": dist_id,
                        "coordinates": {"type": "Point", "coordinates": coords},
                        "transportRatePerKmPerMT": 180,
                        "active": True,
                        "source": "CBSL / WFP Market Registry",
                    }
                },
                upsert=True,
            )

        # Fetch geoBoundaries ADM2 metadata to document district provenance cleanly
        meta_path, sha, _ = download_cached(
            "geoboundaries_lka",
            "https://www.geoboundaries.org/api/current/gbOpen/LKA/ADM2/",
            "geoboundaries_lka_adm2_meta.json",
            "gb_v1",
            db=db,
        )
        gb_meta = json.loads(meta_path.read_text(encoding="utf-8"))
        db["districts"].update_many(
            {},
            {
                "$set": {
                    "source": f"geoBoundaries LKA ADM2 ({gb_meta.get('boundaryLicense', 'ODbL-1.0')}) & OpenStreetMap",
                }
            },
        )
        db["datasources"].update_one(
            {"id": "geoboundaries_lka"},
            {"$set": {"lastSuccessAt": now, "lastStatus": "success"}},
        )
        finish_ingest_run(
            db, run_id, "success", rows_read=len(m_ops) + len(c_ops), rows_inserted=len(m_ops) + len(c_ops)
        )
        return {"marketAliases": len(m_ops), "cropAliases": len(c_ops)}
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise


def _ingest_validated_price_rows(
    db: Any,
    candidates: list[dict[str, Any]],
    source_id: str,
    recent_medians: dict[str, float],
) -> tuple[int, int, int]:
    inserted = 0
    updated = 0
    quarantined = 0
    now = utcnow()
    q_docs: list[dict[str, Any]] = []
    valid_ops: list[UpdateOne] = []

    precedence = SOURCE_PRECEDENCE.get(source_id, 5)
    protected_sources = [k for k, rank in SOURCE_PRECEDENCE.items() if rank < precedence]
    protected_keys: set[tuple[str, str, str, bool]] = set()
    if protected_sources:
        for doc in db["marketprices"].find(
            {"sourceId": {"$in": protected_sources}},
            {"cropId": 1, "marketId": 1, "date": 1, "isEstimate": 1},
        ):
            d_val = doc.get("date")
            d_str = d_val.strftime("%Y-%m-%d") if isinstance(d_val, datetime) else str(d_val or "")[:10]
            protected_keys.add(
                (str(doc.get("cropId")), str(doc.get("marketId")), d_str, bool(doc.get("isEstimate", False)))
            )

    seen_keys: set[tuple[str, str, str, bool]] = set()

    seen_quarantine_keys: set[tuple[str, str, str, str]] = set()
    for row in candidates:
        ok, norm, reason = validate_price_row(row, recent_medians=recent_medians)
        if not ok or norm is None:
            quarantined += 1
            qk = (
                source_id,
                str(reason or "Validation failed"),
                str(row.get("rawCrop", "")).lower(),
                str(row.get("rawMarket", "")).lower(),
            )
            if qk not in seen_quarantine_keys and len(q_docs) < 500:
                seen_quarantine_keys.add(qk)
                q_docs.append(
                    {
                        "sourceId": source_id,
                        "sourceUrl": row.get("sourceUrl", ""),
                        "rawDocumentSha256": row.get("rawDocumentSha256", ""),
                        "retrievedAt": row.get("retrievedAt", now),
                        "asOfDate": _to_date(row.get("asOfDate")),
                        "parserVersion": row.get("parserVersion", "v1.0"),
                        "reason": reason or "Validation failed",
                        "payload": row,
                        "reviewStatus": "pending",
                        "createdAt": now,
                        "updatedAt": now,
                    }
                )
            continue

        dt = _to_date(norm["date"])
        is_est = bool(norm["isEstimate"])
        key = (norm["cropId"], norm["marketId"], dt.strftime("%Y-%m-%d"), is_est)
        if key in seen_keys or key in protected_keys:
            continue
        seen_keys.add(key)

        price_val = float(norm["priceLKRPerKg"])
        ptype = norm["priceType"]

        # Map legacy compatibility columns truthfully based on observed priceType
        set_fields: dict[str, Any] = {
            "cropId": norm["cropId"],
            "marketId": norm["marketId"],
            "date": dt,
            "priceType": ptype,
            "priceLKRPerKg": price_val,
            "unit": "Rs/kg",
            "source": norm["source"],
            "sourceId": norm["sourceId"],
            "sourceUrl": norm["sourceUrl"],
            "retrievedAt": norm["retrievedAt"],
            "asOf": _to_date(norm["asOf"]),
            "licenseNote": norm["licenseNote"],
            "parserVersion": norm["parserVersion"],
            "rawDocumentSha256": norm["rawDocumentSha256"],
            "verified": True,
            "isEstimate": is_est,
            "updatedAt": now,
        }
        if ptype == "wholesale":
            set_fields["wholesale"] = price_val
        elif ptype == "retail":
            set_fields["retail"] = price_val
        elif ptype == "farmgate":
            set_fields["farmgate"] = price_val

        set_on_insert: dict[str, Any] = {
            "priceChangeDailyPct": 0,
            "trend": "Stable",
            "volumeTradedMT": 0,
            "createdAt": now,
        }
        if "farmgate" not in set_fields:
            set_on_insert["farmgate"] = 0
        if "wholesale" not in set_fields:
            set_on_insert["wholesale"] = price_val
        if "retail" not in set_fields:
            set_on_insert["retail"] = price_val

        # Precedence check: do not let lower-precedence source overwrite higher-precedence source
        protected_sources = [k for k, rank in SOURCE_PRECEDENCE.items() if rank < precedence]
        filter_doc: dict[str, Any] = {
            "cropId": norm["cropId"],
            "marketId": norm["marketId"],
            "date": dt,
            "isEstimate": is_est,
        }
        if protected_sources:
            filter_doc["sourceId"] = {"$nin": protected_sources}

        valid_ops.append(
            UpdateOne(
                {"cropId": norm["cropId"], "marketId": norm["marketId"], "date": dt, "isEstimate": is_est},
                {
                    "$set": set_fields,
                    "$setOnInsert": set_on_insert,
                },
                upsert=True,
            )
        )

    if q_docs:
        db["quarantinerows"].insert_many(q_docs)

    if valid_ops:
        # Ensure legacy 3-field unique index is upgraded cleanly to include isEstimate
        try:
            idx_info = db["marketprices"].index_information()
            if "cropId_1_marketId_1_date_1" in idx_info:
                db["marketprices"].drop_index("cropId_1_marketId_1_date_1")
            db["marketprices"].create_index(
                [("cropId", 1), ("marketId", 1), ("date", 1), ("isEstimate", 1)],
                unique=True,
            )
        except Exception:
            pass

        for i in range(0, len(valid_ops), 1000):
            res = db["marketprices"].bulk_write(valid_ops[i : i + 1000], ordered=False)
            inserted += res.upserted_count
            updated += res.modified_count

    return inserted, updated, quarantined


def _to_date(val: Any) -> datetime:
    if isinstance(val, datetime):
        return val
    s = str(val or "").strip()[:10]
    try:
        return datetime.strptime(s, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    except ValueError:
        return utcnow()


def ingest_hdx(db: Any, max_rows: int | None = None) -> dict[str, Any]:
    url = "https://data.humdata.org/dataset/0298c598-d312-4771-b564-f4ac4d831f05/resource/3638f0d6-9969-48cf-a919-1d879d037ec6/download/wfp_food_prices_lka.csv"
    run_id = start_ingest_run(db, "ingest-hdx", "wfp_hdx")
    now = utcnow()
    try:
        path, sha, from_cache = download_cached(
            "wfp_hdx", url, "wfp_food_prices_lka.csv", "wfp_csv_v1", db=db
        )
        df = pd.read_csv(path, comment="#", low_memory=False)
        # Drop HXL tag row if present
        if len(df) > 0 and str(df.iloc[0].get("date", "")).startswith("#"):
            df = df.iloc[1:].copy()
        # Keep 2016 onward so series easily meet >= 24 monthly observations without legacy 2004 bloat
        if "date" in df.columns:
            df = df[df["date"].astype(str).str.slice(0, 4) >= "2016"].copy()
        if max_rows:
            df = df.tail(max_rows)

        recent_obs = list(
            db["marketprices"].find({"isEstimate": {"$ne": True}}, {"cropId": 1, "priceLKRPerKg": 1}).limit(5000)
        )
        recent_medians = compute_crop_medians(recent_obs)

        candidates: list[dict[str, Any]] = []
        for _, r in df.iterrows():
            currency = str(r.get("currency", "LKR")).strip().upper()
            if currency != "LKR":
                continue
            candidates.append(
                {
                    "rawCrop": str(r.get("commodity", "")).strip(),
                    "rawMarket": str(r.get("market", "")).strip(),
                    "unit": f"Rs/{str(r.get('unit', 'kg')).strip()}",
                    "priceType": str(r.get("pricetype", "retail")).strip().lower(),
                    "price": r.get("price"),
                    "date": str(r.get("date", ""))[:10],
                    "sourceId": "wfp_hdx",
                    "source": "WFP Sri Lanka - Food Prices (HDX)",
                    "sourceUrl": url,
                    "retrievedAt": now,
                    "asOfDate": str(r.get("date", ""))[:10],
                    "licenseNote": "CC BY-IGO (Humanitarian Data Exchange / WFP)",
                    "parserVersion": "wfp_csv_v1",
                    "rawDocumentSha256": sha,
                }
            )

        ins, upd, quar = _ingest_validated_price_rows(db, candidates, "wfp_hdx", recent_medians)
        db["datasources"].update_one(
            {"id": "wfp_hdx"},
            {"$set": {"lastSuccessAt": now, "lastStatus": "success"}},
        )
        db["rawdocuments"].update_one(
            {"sourceId": "wfp_hdx", "sha256": sha},
            {"$set": {"status": "parsed"}},
        )
        finish_ingest_run(db, run_id, "success", len(candidates), ins, upd, quar)
        return {
            "fromCache": from_cache,
            "sha256": sha,
            "rowsRead": len(candidates),
            "inserted": ins,
            "updated": upd,
            "quarantined": quar,
        }
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise


def ingest_worldbank_rtfp(db: Any, max_rows: int = 8000) -> dict[str, Any]:
    url = "https://data.humdata.org/dataset/faa148e7-c81d-4bce-a68a-723731208311/resource/ec5d2a34-3c19-4380-8a76-4d203f4fd0db/download/real-time-food-prices-for-sri-lanka.csv"
    run_id = start_ingest_run(db, "ingest-worldbank-rtfp", "worldbank_rtfp")
    now = utcnow()
    try:
        path, sha, from_cache = download_cached(
            "worldbank_rtfp", url, "real-time-food-prices-for-sri-lanka.csv", "wb_rtfp_v1", db=db
        )
        df = pd.read_csv(path, low_memory=False)
        if len(df) > max_rows:
            df = df.tail(max_rows)

        candidates: list[dict[str, Any]] = []
        # Handle World Bank long/wide RTFP CSV schema gracefully
        cols_lower = {c.lower(): c for c in df.columns}
        crop_col = cols_lower.get("commodity") or cols_lower.get("item") or cols_lower.get("product")
        mkt_col = cols_lower.get("market") or cols_lower.get("mkt_name") or cols_lower.get("adm1_name")
        price_col = cols_lower.get("close") or cols_lower.get("price") or cols_lower.get("value")
        date_col = cols_lower.get("dates") or cols_lower.get("date")
        unit_col = cols_lower.get("unit")

        wb_col_map = {
            "beans": "Beans",
            "c_beans": "Beans",
            "cabbage": "Cabbage",
            "c_cabbage": "Cabbage",
            "carrots": "Carrot",
            "c_carrots": "Carrot",
            "chili": "Green Chilli",
            "c_chili": "Green Chilli",
            "maize": "Maize",
            "c_maize": "Maize",
            "onions": "Big Onion",
            "c_onions": "Big Onion",
            "potatoes": "Potato",
            "c_potatoes": "Potato",
            "rice": "Rice (Samba)",
            "c_rice": "Rice (Samba)",
            "rice_fao": "Rice (Nadu)",
            "c_rice_fao": "Rice (Nadu)",
            "tomatoes": "Tomato",
            "c_tomatoes": "Tomato",
        }
        available_wb_cols = [c for c in df.columns if c.lower() in wb_col_map]
        if crop_col and price_col and date_col:
            for _, r in df.iterrows():
                val = r.get(price_col)
                if pd.isna(val):
                    continue
                candidates.append(
                    {
                        "rawCrop": str(r.get(crop_col, "")).strip(),
                        "rawMarket": str(r.get(mkt_col, "National Average")).strip() if mkt_col else "National Average",
                        "unit": str(r.get(unit_col, "Rs/kg")).strip() if unit_col else "Rs/kg",
                        "priceType": "model_estimate",
                        "price": val,
                        "date": str(r.get(date_col, ""))[:10],
                        "sourceId": "worldbank_rtfp",
                        "source": "World Bank RTFP (Model Estimate)",
                        "sourceUrl": url,
                        "retrievedAt": now,
                        "asOfDate": str(r.get(date_col, ""))[:10],
                        "licenseNote": "CC BY (World Bank Real-Time Food Prices modelled estimates)",
                        "parserVersion": "wb_rtfp_v2",
                        "rawDocumentSha256": sha,
                    }
                )
        elif date_col and available_wb_cols:
            for _, r in df.iterrows():
                raw_dt = r.get(date_col)
                if pd.isna(raw_dt) and pd.notna(r.get("year")) and pd.notna(r.get("month")):
                    dt_str = f"{int(r['year']):04d}-{int(r['month']):02d}-01"
                else:
                    dt_str = str(raw_dt or "")[:10]
                if len(dt_str) != 10 or dt_str[:4] < "2020":
                    continue
                if str(r.get("currency", "LKR")).strip().upper() != "LKR":
                    continue
                mkt_str = str(r.get(mkt_col, "National Average")).strip() if mkt_col else "National Average"
                for col in available_wb_cols:
                    val = r.get(col)
                    if pd.isna(val):
                        continue
                    candidates.append(
                        {
                            "rawCrop": wb_col_map[col.lower()],
                            "rawMarket": mkt_str,
                            "unit": "Rs/kg",
                            "priceType": "model_estimate",
                            "price": val,
                            "date": dt_str,
                            "sourceId": "worldbank_rtfp",
                            "source": "World Bank RTFP (Model Estimate)",
                            "sourceUrl": url,
                            "retrievedAt": now,
                            "asOfDate": dt_str,
                            "licenseNote": "CC BY (World Bank Real-Time Food Prices modelled estimates)",
                            "parserVersion": "wb_rtfp_v2",
                            "rawDocumentSha256": sha,
                        }
                    )

        ins, upd, quar = _ingest_validated_price_rows(db, candidates, "worldbank_rtfp", {})
        db["datasources"].update_one(
            {"id": "worldbank_rtfp"},
            {"$set": {"lastSuccessAt": now, "lastStatus": "success"}},
        )
        finish_ingest_run(db, run_id, "success", len(candidates), ins, upd, quar)
        return {
            "fromCache": from_cache,
            "sha256": sha,
            "rowsRead": len(candidates),
            "inserted": ins,
            "updated": upd,
            "quarantined": quar,
        }
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise


def ingest_cbsl_pdf(
    db: Any,
    pdf_path: Path,
    report_date: str,
    source_url: str = "https://www.cbsl.gov.lk/en/statistics/economic-indicators/price-report",
) -> dict[str, Any]:
    run_id = start_ingest_run(db, "parse-cbsl", "cbsl_daily")
    now = utcnow()
    try:
        content = pdf_path.read_bytes()
        saved_path, sha = save_raw_artifact(
            "cbsl_daily", source_url, pdf_path.name, content, "cbsl_pdf_v2.1", db=db
        )
        iso_date, raw_rows, warnings = parse_cbsl_pdf(saved_path, explicit_date=report_date)
        candidates = [
            {
                "rawCrop": r.get("crop", ""),
                "rawMarket": r.get("market", ""),
                "unit": r.get("unit", "Rs/kg"),
                "priceType": r.get("priceType", "wholesale"),
                "price": r.get("price"),
                "date": r.get("date") or iso_date or report_date,
                "sourceId": "cbsl_daily",
                "source": "Central Bank of Sri Lanka Daily Price Report",
                "sourceUrl": source_url,
                "retrievedAt": now,
                "asOfDate": r.get("date") or iso_date or report_date,
                "licenseNote": "CBSL Daily Price Report (manual import due to automated 403 restriction)",
                "parserVersion": "cbsl_pdf_v2.1",
                "rawDocumentSha256": sha,
            }
            for r in raw_rows
        ]
        errors = [{"reason": w} for w in warnings]
        recent_obs = list(
            db["marketprices"].find({"isEstimate": {"$ne": True}}, {"cropId": 1, "priceLKRPerKg": 1}).limit(5000)
        )
        recent_medians = compute_crop_medians(recent_obs)
        ins, upd, quar = _ingest_validated_price_rows(db, candidates, "cbsl_daily", recent_medians)

        db["datasources"].update_one(
            {"id": "cbsl_daily"},
            {"$set": {"lastSuccessAt": now, "lastStatus": "success" if not errors else "partial"}},
        )
        finish_ingest_run(
            db,
            run_id,
            "success" if not errors else "partial",
            len(candidates),
            ins,
            upd,
            quar + len(errors),
            [e["reason"] for e in errors[:10]],
        )
        return {
            "sha256": sha,
            "rowsRead": len(candidates),
            "inserted": ins,
            "updated": upd,
            "quarantined": quar,
            "parseErrors": len(errors),
        }
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise


def sync_production_and_demand(db: Any) -> dict[str, Any]:
    run_id = start_ingest_run(db, "sync-production", "worldbank_indicators")
    now = utcnow()
    try:
        # Fetch verified Sri Lanka World Bank indicators: Cereal yield (kg/ha) & Population
        yld_path, _, _ = download_cached(
            "worldbank_indicators",
            "https://api.worldbank.org/v2/country/LKA/indicator/AG.YLD.CREL.KG?format=json&per_page=20",
            "wb_lka_cereal_yield.json",
            "wb_api_v2",
            db=db,
        )
        pop_path, _, _ = download_cached(
            "worldbank_indicators",
            "https://api.worldbank.org/v2/country/LKA/indicator/SP.POP.TOTL?format=json&per_page=20",
            "wb_lka_population.json",
            "wb_api_v2",
            db=db,
        )

        yld_json = json.loads(yld_path.read_text(encoding="utf-8"))
        pop_json = json.loads(pop_path.read_text(encoding="utf-8"))

        latest_yld = next((r for r in yld_json[1] if r.get("value") is not None), None)
        latest_pop = next((r for r in pop_json[1] if r.get("value") is not None), None)

        pop_val = int(round(float(latest_pop["value"]))) if latest_pop else None
        pop_year = int(latest_pop["date"]) if latest_pop else 2024
        yld_val = round(float(latest_yld["value"]), 2) if latest_yld else None
        yld_year = int(latest_yld["date"]) if latest_yld else 2024

        # Seed ProductionStat for paddy crops from verified World Bank cereal yield,
        # and mark other crops honestly as verified=False (null) where DCS district CSV wasn't directly machine-ingested.
        crops = list(db["crops"].find({}, {"id": 1, "name": 1}))
        inserted_stats = 0
        inserted_demand = 0

        for crop in crops:
            cid = crop["id"]
            is_paddy = cid.startswith("paddy-")
            db["productionstats"].update_one(
                {"cropId": cid, "districtId": "national", "year": yld_year, "season": "Annual"},
                {
                    "$set": {
                        "cropId": cid,
                        "districtId": "national",
                        "year": yld_year,
                        "season": "Annual",
                        "cultivatedExtentHa": None,
                        "harvestedExtentHa": None,
                        "productionMT": None,
                        "averageYieldKgPerHa": yld_val if is_paddy else None,
                        "verified": bool(is_paddy and yld_val is not None),
                        "sourceId": "worldbank_indicators" if is_paddy else "dcs_srilanka",
                        "sourceUrl": "https://api.worldbank.org/v2/country/LKA/indicator/AG.YLD.CREL.KG",
                        "retrievedAt": now,
                        "asOfDate": datetime(yld_year, 12, 31, tzinfo=timezone.utc),
                        "updatedAt": now,
                    },
                    "$setOnInsert": {"createdAt": now},
                },
                upsert=True,
            )
            inserted_stats += 1

            # DemandBaseline: never invent per-capita numbers! Keep null & verified=False for unverified crop consumption.
            db["demandbaselines"].update_one(
                {"cropId": cid, "districtId": "national"},
                {
                    "$set": {
                        "cropId": cid,
                        "districtId": "national",
                        "perCapitaKgPerYear": None,
                        "population": pop_val,
                        "annualDemandMT": None,
                        "verified": False,
                        "sourceId": "worldbank_indicators",
                        "sourceUrl": "https://api.worldbank.org/v2/country/LKA/indicator/SP.POP.TOTL",
                        "retrievedAt": now,
                        "asOfDate": datetime(pop_year, 12, 31, tzinfo=timezone.utc),
                        "updatedAt": now,
                    },
                    "$setOnInsert": {"createdAt": now},
                },
                upsert=True,
            )
            inserted_demand += 1

        db["datasources"].update_one(
            {"id": "worldbank_indicators"},
            {"$set": {"lastSuccessAt": now, "lastStatus": "success"}},
        )
        finish_ingest_run(db, run_id, "success", inserted_stats + inserted_demand, inserted_stats + inserted_demand)
        return {"productionStats": inserted_stats, "demandBaselines": inserted_demand, "population": pop_val, "cerealYieldKgHa": yld_val}
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise


def sync_climatology(db: Any, start_date: str = "2016-01-01", end_date: str = "2025-12-31") -> dict[str, Any]:
    run_id = start_ingest_run(db, "sync-climatology", "open_meteo_archive")
    now = utcnow()
    districts = list(db["districts"].find({}, {"id": 1, "coordinates": 1}))
    ops: list[UpdateOne] = []
    processed = 0

    try:
        for d in districts:
            did = d["id"]
            lat = d["coordinates"]["lat"]
            lng = d["coordinates"]["lng"]
            url = (
                f"https://archive-api.open-meteo.com/v1/archive"
                f"?latitude={lat}&longitude={lng}&start_date={start_date}&end_date={end_date}"
                f"&daily=temperature_2m_mean,precipitation_sum,relative_humidity_2m_mean&timezone=Asia%2FColombo"
            )
            path, _, _ = download_cached(
                "open_meteo_archive", url, f"era5_{did}_{start_date}_{end_date}.json", "era5_v1", db=db
            )
            payload = json.loads(path.read_text(encoding="utf-8"))
            daily = payload.get("daily", {})
            df = pd.DataFrame(
                {
                    "date": daily.get("time", []),
                    "temp": daily.get("temperature_2m_mean", []),
                    "rain": daily.get("precipitation_sum", []),
                    "rh": daily.get("relative_humidity_2m_mean", []),
                }
            )
            if df.empty:
                continue
            df["dt"] = pd.to_datetime(df["date"])
            df["month"] = df["dt"].dt.month
            df["year"] = df["dt"].dt.year

            years_covered = int(df["year"].nunique())
            for month, grp in df.groupby("month"):
                mean_temp = round(float(grp["temp"].mean()), 2)
                mean_rh = round(float(grp["rh"].mean()), 1)
                monthly_rain = grp.groupby("year")["rain"].sum().mean()
                rainy_days = grp.assign(wet=grp["rain"] >= 2.5).groupby("year")["wet"].sum().mean()

                ops.append(
                    UpdateOne(
                        {"districtId": did, "month": int(month)},
                        {
                            "$set": {
                                "districtId": did,
                                "month": int(month),
                                "meanTempC": mean_temp,
                                "meanHumidityPct": mean_rh,
                                "meanRainfallMm": round(float(monthly_rain), 1),
                                "rainyDaysPerMonth": round(float(rainy_days), 1),
                                "yearsCovered": years_covered,
                                "periodStart": start_date,
                                "periodEnd": end_date,
                                "sourceId": "open_meteo_archive",
                                "sourceUrl": url,
                                "retrievedAt": now,
                                "asOfDate": now,
                                "updatedAt": now,
                            },
                            "$setOnInsert": {"createdAt": now},
                        },
                        upsert=True,
                    )
                )
            processed += 1

        if ops:
            db["climatologies"].bulk_write(ops, ordered=False)

        db["datasources"].update_one(
            {"id": "open_meteo_archive"},
            {"$set": {"lastSuccessAt": now, "lastStatus": "success"}},
        )
        finish_ingest_run(db, run_id, "success", len(ops), len(ops))
        return {"districtsProcessed": processed, "climatologyDocs": len(ops)}
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise


def train_all_forecasts(db: Any) -> dict[str, Any]:
    run_id = start_ingest_run(db, "train-forecasts", "wfp_hdx")
    now = utcnow()
    try:
        # Read all non-estimate observed prices
        cursor = db["marketprices"].find(
            {"isEstimate": {"$ne": True}, "priceLKRPerKg": {"$gt": 0}},
            {"cropId": 1, "marketId": 1, "date": 1, "priceType": 1, "priceLKRPerKg": 1, "sourceId": 1},
        )
        rows = list(cursor)
        if not rows:
            finish_ingest_run(db, run_id, "success", 0, 0)
            return {"seriesEvaluated": 0, "forecastDocs": 0}

        df = pd.DataFrame(rows)
        df["ym"] = pd.to_datetime(df["date"]).dt.to_period("M")

        ops: list[UpdateOne] = []
        report_rows: list[dict[str, Any]] = []

        for (crop_id, market_id, price_type), grp in df.groupby(["cropId", "marketId", "priceType"]):
            monthly = (
                grp.groupby("ym", as_index=False)["priceLKRPerKg"]
                .median()
                .rename(columns={"priceLKRPerKg": "price"})
            )
            res = forecast_monthly_series(monthly, str(crop_id), str(market_id), str(price_type))
            report_rows.append(res)

            if res["status"] == "not_enough_data":
                ops.append(
                    UpdateOne(
                        {
                            "cropId": crop_id,
                            "marketId": market_id,
                            "priceType": price_type,
                            "horizonUnit": "month",
                            "horizonStep": 1,
                        },
                        {
                            "$set": {
                                "cropId": crop_id,
                                "marketId": market_id,
                                "priceType": price_type,
                                "horizonUnit": "month",
                                "horizonStep": 1,
                                "targetDate": "N/A",
                                "method": "insufficient_data",
                                "status": "not_enough_data",
                                "trainStart": res["trainStart"],
                                "trainEnd": res["trainEnd"],
                                "nObservations": res["nObservations"],
                                "pointForecastLKR": None,
                                "lower80": None,
                                "upper80": None,
                                "lower95": None,
                                "upper95": None,
                                "modelSmape": None,
                                "baselineSmape": None,
                                "beatsBaseline": False,
                                "sourceId": "wfp_hdx",
                                "sourceUrl": "https://data.humdata.org/dataset/wfp-food-prices-for-sri-lanka",
                                "retrievedAt": now,
                                "asOfDate": now,
                                "updatedAt": now,
                            },
                            "$setOnInsert": {"createdAt": now},
                        },
                        upsert=True,
                    )
                )
            else:
                for step in res["steps"]:
                    ops.append(
                        UpdateOne(
                            {
                                "cropId": crop_id,
                                "marketId": market_id,
                                "priceType": price_type,
                                "horizonUnit": "month",
                                "horizonStep": step["horizonStep"],
                            },
                            {
                                "$set": {
                                    "cropId": crop_id,
                                    "marketId": market_id,
                                    "priceType": price_type,
                                    "horizonUnit": "month",
                                    "horizonStep": step["horizonStep"],
                                    "targetDate": step["targetDate"],
                                    "method": res["method"],
                                    "status": res["status"],
                                    "trainStart": res["trainStart"],
                                    "trainEnd": res["trainEnd"],
                                    "nObservations": res["nObservations"],
                                    "pointForecastLKR": step["pointForecastLKR"],
                                    "lower80": step["lower80"],
                                    "upper80": step["upper80"],
                                    "lower95": step["lower95"],
                                    "upper95": step["upper95"],
                                    "modelSmape": res["modelSmape"],
                                    "baselineSmape": res["baselineSmape"],
                                    "beatsBaseline": res["beatsBaseline"],
                                    "parameters": res.get("candidateScores", {}),
                                    "sourceId": "wfp_hdx",
                                    "sourceUrl": "https://data.humdata.org/dataset/wfp-food-prices-for-sri-lanka",
                                    "retrievedAt": now,
                                    "asOfDate": now,
                                    "updatedAt": now,
                                },
                                "$setOnInsert": {"createdAt": now},
                            },
                            upsert=True,
                        )
                    )

        if ops:
            db["forecasts"].bulk_write(ops, ordered=False)

        _write_model_report(report_rows, now)
        finish_ingest_run(db, run_id, "success", len(df), len(ops))
        return {"seriesEvaluated": len(report_rows), "forecastDocs": len(ops)}
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise


def _write_model_report(rows: list[dict[str, Any]], generated_at: datetime) -> None:
    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    lines = [
        "# Price Forecasting Backtest Report",
        "",
        f"Generated: `{generated_at.isoformat()}`",
        "",
        "Each observed series with `>= 24` monthly observations undergoes rolling-origin cross-validation against a 12-month seasonal-naive baseline (`sMAPE`). Series with `< 24` observations are refused honestly (`not_enough_data`). Models that do not beat `seasonal_naive` fall back to the seasonal-naive baseline.",
        "",
        "| Crop | Market | Type | Observations | Train Window | Selected Method | Status | Model sMAPE (%) | Baseline sMAPE (%) | Beats Baseline |",
        "| --- | --- | --- | ---: | --- | --- | --- | ---: | ---: | --- |",
    ]
    for r in sorted(rows, key=lambda x: (x["cropId"], x["marketId"], x["priceType"])):
        m_err = f"{r['modelSmape']:.2f}" if r["modelSmape"] is not None else "N/A"
        b_err = f"{r['baselineSmape']:.2f}" if r["baselineSmape"] is not None else "N/A"
        lines.append(
            f"| {r['cropId']} | {r['marketId']} | {r['priceType']} | {r['nObservations']} | {r['trainStart']}..{r['trainEnd']} | `{r['method']}` | `{r['status']}` | {m_err} | {b_err} | {r['beatsBaseline']} |"
        )
    (DOCS_DIR / "model-report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def compute_disease_risk(db: Any) -> dict[str, Any]:
    run_id = start_ingest_run(db, "compute-disease-risk", "doa_srilanka")
    now = utcnow()
    try:
        # 1. Seed DiseaseRule documents
        for rule in CITED_DISEASE_RULES:
            db["diseaserules"].update_one(
                {"id": rule["id"]},
                {
                    "$set": {**rule, "retrievedAt": now, "asOfDate": now, "updatedAt": now},
                    "$setOnInsert": {"createdAt": now},
                },
                upsert=True,
            )

        rules = list(db["diseaserules"].find({}))
        districts = list(db["districts"].find({}, {"id": 1}))
        w_caches = {c["districtId"]: c.get("payload", {}) for c in db["weathercaches"].find({})}
        cur_month = now.month
        clims = {
            c["districtId"]: c
            for c in db["climatologies"].find({"month": cur_month})
        }

        ops: list[UpdateOne] = []
        for d in districts:
            did = d["id"]
            cache_payload = w_caches.get(did, {})
            daily_forecast = cache_payload.get("forecast7Days") or []
            if not daily_forecast and did in clims:
                cl = clims[did]
                per_day_rain = round(float(cl.get("meanRainfallMm", 0.0)) / 30.0, 1)
                daily_forecast = [
                    {
                        "tempMaxC": cl["meanTempC"],
                        "humidityPct": cl["meanHumidityPct"],
                        "rainfallMm": per_day_rain,
                    }
                    for _ in range(5)
                ]

            for rule in rules:
                scored = score_rule_against_weather(rule, daily_forecast)
                if not scored:
                    continue
                ops.append(
                    UpdateOne(
                        {"districtId": did, "diseaseRuleId": scored["diseaseRuleId"]},
                        {
                            "$set": {
                                **scored,
                                "districtId": did,
                                "asOfDate": now,
                                "updatedAt": now,
                            },
                            "$setOnInsert": {"createdAt": now},
                        },
                        upsert=True,
                    )
                )

        if ops:
            db["diseaseriskindexes"].bulk_write(ops, ordered=False)

        db["datasources"].update_one(
            {"id": "doa_srilanka"},
            {"$set": {"lastSuccessAt": now, "lastStatus": "success"}},
        )
        finish_ingest_run(db, run_id, "success", len(ops), len(ops))
        return {"rulesStored": len(rules), "riskIndicesComputed": len(ops)}
    except Exception as exc:
        finish_ingest_run(db, run_id, "failed", errors=[str(exc)])
        raise
