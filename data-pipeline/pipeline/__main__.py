from __future__ import annotations

import argparse
import json
from pathlib import Path

from .db import get_db
from .sources import (
    compute_disease_risk,
    ingest_cbsl_pdf,
    ingest_hdx,
    ingest_worldbank_rtfp,
    register_sources,
    sync_climatology,
    sync_production_and_demand,
    sync_reference,
    train_all_forecasts,
)


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="python -m pipeline",
        description="AgriSmart Sri Lanka Real Data & Forecasting Pipeline",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("register-sources", help="Register verified data sources and terms")
    sub.add_parser("sync-reference", help="Sync GeoBoundaries ADM2 metadata & aliases")

    hdx_p = sub.add_parser("ingest-hdx", help="Download & ingest WFP Sri Lanka CSV from HDX")
    hdx_p.add_argument("--max-rows", type=int, default=None)

    wb_p = sub.add_parser("ingest-worldbank-rtfp", help="Download & ingest World Bank RTFP model estimates")
    wb_p.add_argument("--max-rows", type=int, default=8000)

    cbsl_p = sub.add_parser("parse-cbsl", help="Parse a downloaded CBSL Daily Price Report PDF")
    cbsl_p.add_argument("--file", required=True, help="Path to PDF file")
    cbsl_p.add_argument("--date", required=True, help="Report date YYYY-MM-DD")
    cbsl_p.add_argument(
        "--url",
        default="https://www.cbsl.gov.lk/en/statistics/economic-indicators/price-report",
    )

    sub.add_parser("sync-production", help="Sync verified World Bank production/population baselines")
    sub.add_parser("sync-climatology", help="Fetch 10-yr Open-Meteo ERA5 archive climatology per district")
    sub.add_parser("train-forecasts", help="Backtest & generate monthly price forecasts")
    sub.add_parser("compute-disease-risk", help="Seed DOA/RRDI disease rules & compute district weather risk")
    sub.add_parser("run-all", help="Execute all automated pipeline stages sequentially")

    args = parser.parse_args()
    db = get_db()

    if args.command == "register-sources":
        res = {"sourcesRegistered": register_sources(db)}
    elif args.command == "sync-reference":
        res = sync_reference(db)
    elif args.command == "ingest-hdx":
        res = ingest_hdx(db, max_rows=args.max_rows)
    elif args.command == "ingest-worldbank-rtfp":
        res = ingest_worldbank_rtfp(db, max_rows=args.max_rows)
    elif args.command == "parse-cbsl":
        res = ingest_cbsl_pdf(db, Path(args.file), args.date, args.url)
    elif args.command == "sync-production":
        res = sync_production_and_demand(db)
    elif args.command == "sync-climatology":
        res = sync_climatology(db)
    elif args.command == "train-forecasts":
        res = train_all_forecasts(db)
    elif args.command == "compute-disease-risk":
        res = compute_disease_risk(db)
    elif args.command == "run-all":
        res = {
            "sourcesRegistered": register_sources(db),
            "reference": sync_reference(db),
            "hdx": ingest_hdx(db),
            "worldbankRtfp": ingest_worldbank_rtfp(db),
            "production": sync_production_and_demand(db),
            "climatology": sync_climatology(db),
            "forecasts": train_all_forecasts(db),
            "diseaseRisk": compute_disease_risk(db),
        }
    else:
        raise SystemExit(1)

    print(json.dumps(res, default=str, indent=2))


if __name__ == "__main__":
    main()
