"""Stage 12.3 — Multi-layout CBSL Daily Price Report PDF parser (2017-2026 layouts)."""

from __future__ import annotations

import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import pdfplumber

PARSER_VERSION = "cbsl-pdf-v2.0"

DATE_PATTERNS = [
    re.compile(r"price_report_(\d{4})(\d{2})(\d{2})", re.I),
    re.compile(r"(\d{4})-(\d{2})-(\d{2})"),
    re.compile(r"(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})", re.I),
    re.compile(r"(\d{1,2})/(\d{1,2})/(\d{4})"),
]


def _extract_date_from_text_or_filename(text: str, filename: str, explicit_date: Optional[str]) -> Optional[str]:
    if explicit_date:
        return explicit_date[:10]
    m_fn = DATE_PATTERNS[0].search(filename)
    if m_fn:
        return f"{m_fn.group(1)}-{m_fn.group(2)}-{m_fn.group(3)}"
    m_iso = DATE_PATTERNS[1].search(text)
    if m_iso:
        return f"{m_iso.group(1)}-{m_iso.group(2)}-{m_iso.group(3)}"
    m_long = DATE_PATTERNS[2].search(text)
    if m_long:
        dt = datetime.strptime(f"{m_long.group(1)} {m_long.group(2)} {m_long.group(3)}", "%d %B %Y")
        return dt.strftime("%Y-%m-%d")
    m_slash = DATE_PATTERNS[3].search(text)
    if m_slash:
        d, mo, y = int(m_slash.group(1)), int(m_slash.group(2)), int(m_slash.group(3))
        if 1 <= mo <= 12 and 1 <= d <= 31:
            return f"{y:04d}-{mo:02d}-{d:02d}"
    return None


def _clean_num(token: str) -> Optional[float]:
    t = token.strip().replace(",", "")
    if t in {"", "-", "n.a.", "n.a", "NA", "—", "–"}:
        return None
    try:
        val = float(t)
        return val if val > 0 else None
    except ValueError:
        return None


def parse_cbsl_pdf(
    pdf_path: Path,
    explicit_date: Optional[str] = None,
) -> Tuple[Optional[str], List[Dict[str, Any]], List[str]]:
    """
    Extracts candidate price records from CBSL Daily Price Report PDFs across 3 layout eras:
    - Layout A (2017-2020): Wide market pair columns (Item | Unit | Pettah Wholesale | Pettah Retail | Dambulla Wholesale | Dambulla Retail)
    - Layout B (2021-2023): Yesterday vs Today section blocks ("Wholesale - Pettah", "Retail - Pettah / Dambulla / Narahenpita")
    - Layout C (2024-2026): Unified modern CBSL price table / structured lines ("Item Unit Pettah Dambulla Narahenpita Peliyagoda Negombo")
    Returns (iso_date, raw_rows, warnings).
    """
    raw_rows: List[Dict[str, Any]] = []
    warnings: List[str] = []
    full_text_parts: List[str] = []

    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            txt = page.extract_text() or ""
            full_text_parts.append(txt)

            # Strategy 1: Table extraction (covers clean bordered tables across eras)
            tables = page.extract_tables() or []
            for tbl in tables:
                if not tbl or len(tbl) < 2:
                    continue
                header_cells = [" ".join((c or "").split()).lower() for c in tbl[0]]
                # Detect market & priceType column mapping dynamically
                col_targets: List[Tuple[int, str, str]] = []
                for idx, h in enumerate(header_cells):
                    if idx < 2:
                        continue
                    ptype = "retail" if "retail" in h or "ret." in h else "wholesale"
                    for m_name in ("pettah", "dambulla", "narahenpita", "peliyagoda", "negombo", "marandagahamula", "kandy"):
                        if m_name in h:
                            col_targets.append((idx, m_name, ptype))
                            break

                if not col_targets:
                    continue

                for r in tbl[1:]:
                    if not r or len(r) < 3:
                        continue
                    item_name = " ".join((r[0] or "").split())
                    unit_str = " ".join((r[1] or "Rs/kg").split()) or "Rs/kg"
                    if not item_name or item_name.lower() in {"item", "commodity", "vegetables", "rice", "fruits"}:
                        continue
                    for cidx, m_name, ptype in col_targets:
                        if cidx >= len(r):
                            continue
                        val = _clean_num(r[cidx] or "")
                        if val is not None:
                            raw_rows.append(
                                {
                                    "crop": item_name,
                                    "unit": unit_str,
                                    "market": m_name,
                                    "priceType": ptype,
                                    "price": val,
                                }
                            )

    full_text = "\n".join(full_text_parts)
    iso_date = _extract_date_from_text_or_filename(full_text, pdf_path.name, explicit_date)
    if not iso_date:
        iso_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        warnings.append("Report date not explicitly found in PDF header; fell back to current UTC date.")

    # Strategy 2: Line-level parser fallback if bordered tables did not extract rows
    if not raw_rows:
        active_ptype = "wholesale"
        active_markets = ["pettah", "dambulla", "narahenpita"]
        line_re = re.compile(
            r"^(?P<crop>[A-Za-z][A-Za-z0-9\s\(\)/\-]{1,40}?)\s+(?P<unit>Rs\.?/kg|Rs\.?/nut|Rs\.?/dozen|1\s?kg|kg|500g)\s+(?P<nums>[\d.,\-\snNaA/]+)$",
            re.I,
        )
        for line in full_text.splitlines():
            clean = " ".join(line.split())
            low = clean.lower()
            if "retail prices" in low:
                active_ptype = "retail"
            elif "wholesale prices" in low:
                active_ptype = "wholesale"

            found_headers = [m for m in ("pettah", "dambulla", "narahenpita", "marandagahamula", "peliyagoda", "negombo") if m in low]
            if len(found_headers) >= 2 and ("item" in low or "commodity" in low or "market" in low):
                active_markets = found_headers
                continue

            m = line_re.match(clean)
            if m:
                tokens = [t for t in m.group("nums").split() if _clean_num(t) is not None or t in {"-", "n.a."}]
                for idx, m_name in enumerate(active_markets):
                    if idx < len(tokens):
                        val = _clean_num(tokens[idx])
                        if val is not None:
                            raw_rows.append(
                                {
                                    "crop": m.group("crop").strip(),
                                    "unit": m.group("unit").strip(),
                                    "market": m_name,
                                    "priceType": active_ptype,
                                    "price": val,
                                }
                            )

    for row in raw_rows:
        row["date"] = iso_date

    return iso_date, raw_rows, warnings
