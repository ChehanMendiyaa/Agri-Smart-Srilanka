from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Table, TableStyle

from pipeline.sources import ingest_cbsl_pdf


class _FakeInsertManyResult:
    def __init__(self, count: int) -> None:
        self.inserted_count = count


class _FakeBulkResult:
    def __init__(self, upserted: int, modified: int) -> None:
        self.upserted_count = upserted
        self.modified_count = modified


class _FakeCursor(list):
    def limit(self, n: int) -> "_FakeCursor":
        return _FakeCursor(self[:n])


class _FakeCollection:
    def __init__(self) -> None:
        self.docs: list[dict[str, Any]] = []

    def find(self, query: dict[str, Any] | None = None, projection: dict[str, Any] | None = None) -> _FakeCursor:
        if not query:
            return _FakeCursor(self.docs)
        out = []
        for d in self.docs:
            match = True
            for k, v in query.items():
                if isinstance(v, dict) and "$in" in v:
                    if d.get(k) not in v["$in"]:
                        match = False
                elif isinstance(v, dict) and "$ne" in v:
                    if d.get(k) == v["$ne"]:
                        match = False
                elif d.get(k) != v:
                    match = False
            if match:
                out.append(d)
        return _FakeCursor(out)

    def find_one(self, query: dict[str, Any]) -> dict[str, Any] | None:
        res = self.find(query)
        return res[0] if res else None

    def insert_one(self, doc: dict[str, Any]) -> Any:
        self.docs.append(doc)
        return type("Res", (), {"inserted_id": len(self.docs)})

    def insert_many(self, docs: list[dict[str, Any]]) -> _FakeInsertManyResult:
        self.docs.extend(docs)
        return _FakeInsertManyResult(len(docs))

    def update_one(self, filt: dict[str, Any], update: dict[str, Any], upsert: bool = False) -> None:
        hit = self.find_one(filt)
        if hit is not None:
            hit.update(update.get("$set", {}))
        elif upsert:
            new_doc = {**filt, **update.get("$setOnInsert", {}), **update.get("$set", {})}
            self.docs.append(new_doc)

    def bulk_write(self, ops: list[Any], ordered: bool = False) -> _FakeBulkResult:
        upserted = 0
        modified = 0
        for op in ops:
            filt = op._filter
            doc_spec = op._doc
            hit = self.find_one(filt)
            if hit is not None:
                hit.update(doc_spec.get("$set", {}))
                modified += 1
            elif op._upsert:
                new_doc = {**filt, **doc_spec.get("$setOnInsert", {}), **doc_spec.get("$set", {})}
                self.docs.append(new_doc)
                upserted += 1
        return _FakeBulkResult(upserted, modified)


class _FakeDB:
    def __init__(self) -> None:
        self._cols: dict[str, _FakeCollection] = {}

    def __getitem__(self, name: str) -> _FakeCollection:
        if name not in self._cols:
            self._cols[name] = _FakeCollection()
        return self._cols[name]


def test_e2e_cbsl_pdf_ingest_provenance_and_quarantine(tmp_path: Path, monkeypatch: Any) -> None:
    import pipeline.fetcher as fetcher_mod
    import pipeline.sources as sources_mod

    monkeypatch.setattr(fetcher_mod, "RAW_DATA_DIR", tmp_path / "raw")
    monkeypatch.setattr(
        sources_mod,
        "save_raw_artifact",
        lambda source_id, source_url, filename, content, parser_version, db=None: fetcher_mod.save_raw_artifact(
            source_id, source_url, filename, content, parser_version, db=db, raw_root=tmp_path / "raw"
        ),
    )

    pdf_path = tmp_path / "price_report_20260918_e.pdf"
    doc = SimpleDocTemplate(str(pdf_path), pagesize=letter)
    styles = getSampleStyleSheet()
    tbl = Table(
        [
            ["Item", "Unit", "Pettah Wholesale", "Dambulla Wholesale", "Narahenpita Retail"],
            ["Carrot", "Rs/kg", "210.00", "185.00", "260.00"],
            ["Unknown Exotic Fruit", "Rs/kg", "990.00", "980.00", "1100.00"],
        ]
    )
    tbl.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.5, colors.grey)]))
    doc.build([Paragraph("CBSL Daily Price Report - 18 September 2026", styles["Title"]), tbl])

    fake_db = _FakeDB()
    summary = ingest_cbsl_pdf(fake_db, pdf_path, "2026-09-18")
    assert summary["inserted"] == 3
    assert summary["quarantined"] == 3
    assert summary["sha256"]

    stored = fake_db["marketprices"].docs
    assert len(stored) == 3
    for row in stored:
        assert row["sourceId"] == "cbsl_daily"
        assert row["rawDocumentSha256"] == summary["sha256"]
        assert row["parserVersion"] == "cbsl_pdf_v2.1"
        assert row["isEstimate"] is False
        assert row["verified"] is True

    quarantined = fake_db["quarantinerows"].docs
    assert len(quarantined) == 3
    assert all("Unknown crop" in q["reason"] for q in quarantined)
