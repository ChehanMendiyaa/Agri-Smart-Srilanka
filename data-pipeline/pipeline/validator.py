"""Validation & quarantine rules before inserting price rows into MongoDB."""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from statistics import median
from typing import Any, Dict, List, Optional, Tuple
from pymongo.database import Database

from .aliases import normalize_unit_to_kg, resolve_crop_alias, resolve_market_alias

SOURCE_PRECEDENCE: Dict[str, int] = {
    "cbsl_daily": 1,
    "harti_bulletin": 1,
    "admin_csv": 2,
    "wfp_hdx": 2,
    "worldbank_rtfp": 3,
}


@dataclass
class ValidatedPriceRow:
    crop_id: str
    market_id: str
    market_name: str
    date: datetime
    price_type: str
    price_lkr_per_kg: float
    is_estimate: bool
    source_id: str
    source_url: str
    retrieved_at: datetime
    as_of: datetime
    license_note: str
    parser_version: str
    raw_sha256: str


@dataclass
class QuarantinedRecord:
    reason: str
    payload: Dict[str, Any]


def compute_crop_medians(obs: List[Dict[str, Any]]) -> Dict[str, float]:
    by_crop: Dict[str, List[float]] = {}
    for doc in obs:
        cid = doc.get("cropId")
        val = doc.get("priceLKRPerKg") or doc.get("wholesale") or doc.get("retail")
        if cid and isinstance(val, (int, float)) and math.isfinite(val) and val > 0:
            by_crop.setdefault(cid, []).append(float(val))
    return {cid: median(vals) for cid, vals in by_crop.items() if len(vals) >= 3}


def load_recent_crop_medians(db: Database, days: int = 90) -> Dict[str, float]:
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    cursor = db["marketprices"].find(
        {"date": {"$gte": cutoff}, "isEstimate": {"$ne": True}},
        {"cropId": 1, "wholesale": 1, "retail": 1, "priceLKRPerKg": 1},
    )
    return compute_crop_medians(list(cursor))


def validate_price_row(
    row: Dict[str, Any],
    recent_medians: Optional[Dict[str, float]] = None,
) -> Tuple[bool, Optional[Dict[str, Any]], Optional[str]]:
    raw_crop = str(row.get("rawCrop") or row.get("crop") or row.get("commodity") or "").strip()
    raw_market = str(row.get("rawMarket") or row.get("market") or "").strip()
    raw_unit = str(row.get("unit") or "Rs/kg").strip()
    raw_ptype = str(row.get("priceType") or "wholesale").strip().lower()
    raw_date = str(row.get("date") or "").strip()
    is_estimate = bool(row.get("isEstimate", raw_ptype == "model_estimate"))

    try:
        raw_price = float(str(row.get("price")).replace(",", "").strip())
    except (TypeError, ValueError):
        return False, None, "Non-numeric or missing price"

    if not math.isfinite(raw_price) or raw_price <= 0:
        return False, None, "Price must be finite and > 0"

    norm_price, norm_unit = normalize_unit_to_kg(raw_unit, raw_price)
    if norm_price is None or norm_unit != "Rs/kg":
        return False, None, f"Unit '{raw_unit}' cannot normalize cleanly to Rs/kg"

    crop_match = resolve_crop_alias(raw_crop)
    if not crop_match:
        return False, None, f"Unknown crop name '{raw_crop}'"
    crop_id, _ = crop_match

    market_match = resolve_market_alias(raw_market)
    if not market_match:
        return False, None, f"Unknown market name '{raw_market}'"
    market_id, market_name = market_match

    try:
        datetime.fromisoformat(raw_date[:10])
    except ValueError:
        return False, None, f"Invalid date '{raw_date}'"

    medians = recent_medians or {}
    hist_med = medians.get(crop_id)
    if hist_med and hist_med > 0:
        if norm_price > 5.0 * hist_med or norm_price < 0.2 * hist_med:
            return False, None, f"Price {norm_price} Rs/kg outside 0.2x-5x band around median {hist_med:.1f}"

    clean_ptype = (
        raw_ptype if raw_ptype in ("wholesale", "retail", "farmgate", "model_estimate") else "wholesale"
    )
    return True, {
        "cropId": crop_id,
        "marketId": market_id,
        "marketName": market_name,
        "date": raw_date[:10],
        "priceType": clean_ptype,
        "priceLKRPerKg": norm_price,
        "isEstimate": is_estimate,
        "sourceId": row.get("sourceId", "unknown"),
        "source": row.get("source", row.get("sourceId", "unknown")),
        "sourceUrl": row.get("sourceUrl", ""),
        "retrievedAt": row.get("retrievedAt") or datetime.now(timezone.utc),
        "asOf": row.get("asOfDate") or raw_date[:10],
        "licenseNote": row.get("licenseNote", ""),
        "parserVersion": row.get("parserVersion", "v1.0"),
        "rawDocumentSha256": row.get("rawDocumentSha256", ""),
    }, None


def validate_price_rows(
    raw_rows: List[Dict[str, Any]],
    source_id: str,
    source_url: str,
    license_note: str,
    parser_version: str,
    raw_sha256: str,
    retrieved_at: datetime,
    history_medians: Optional[Dict[str, float]] = None,
) -> Tuple[List[ValidatedPriceRow], List[QuarantinedRecord]]:
    valid: List[ValidatedPriceRow] = []
    quarantined: List[QuarantinedRecord] = []
    seen_keys: set[Tuple[str, str, str, str]] = set()

    for row in raw_rows:
        enriched = {
            **row,
            "sourceId": source_id,
            "sourceUrl": source_url,
            "licenseNote": license_note,
            "parserVersion": parser_version,
            "rawDocumentSha256": raw_sha256,
            "retrievedAt": retrieved_at,
        }
        ok, norm, reason = validate_price_row(enriched, recent_medians=history_medians)
        if not ok or norm is None:
            quarantined.append(QuarantinedRecord(reason=reason or "Validation failed", payload=row))
            continue

        dedup_key = (norm["marketId"], norm["cropId"], norm["date"], norm["priceType"])
        if dedup_key in seen_keys:
            quarantined.append(QuarantinedRecord(reason=f"Duplicate key {dedup_key}", payload=row))
            continue
        seen_keys.add(dedup_key)

        dt = datetime.fromisoformat(norm["date"]).replace(tzinfo=timezone.utc)
        valid.append(
            ValidatedPriceRow(
                crop_id=norm["cropId"],
                market_id=norm["marketId"],
                market_name=norm["marketName"],
                date=dt,
                price_type=norm["priceType"],
                price_lkr_per_kg=float(norm["priceLKRPerKg"]),
                is_estimate=bool(norm["isEstimate"]),
                source_id=source_id,
                source_url=source_url,
                retrieved_at=retrieved_at,
                as_of=dt,
                license_note=license_note,
                parser_version=parser_version,
                raw_sha256=raw_sha256,
            )
        )
    return valid, quarantined


def write_quarantine_rows(
    db: Database,
    records: List[QuarantinedRecord],
    source_id: str,
    source_url: str,
    raw_sha256: str,
    parser_version: str,
    retrieved_at: datetime,
) -> int:
    if not records:
        return 0
    now = datetime.now(timezone.utc)
    docs = [
        {
            "sourceId": source_id,
            "sourceUrl": source_url,
            "rawDocumentSha256": raw_sha256,
            "retrievedAt": retrieved_at,
            "asOfDate": None,
            "parserVersion": parser_version,
            "reason": rec.reason,
            "payload": rec.payload,
            "reviewStatus": "pending",
            "reviewedBy": None,
            "reviewedAt": None,
            "createdAt": now,
            "updatedAt": now,
        }
        for rec in records
    ]
    db["quarantinerows"].insert_many(docs)
    return len(docs)
