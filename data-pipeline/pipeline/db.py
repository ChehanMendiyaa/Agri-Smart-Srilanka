from __future__ import annotations

import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import certifi
import requests
from pymongo import MongoClient
from pymongo.database import Database


REPO_ROOT = Path(__file__).resolve().parents[2]
DATA_RAW_DIR = REPO_ROOT / "data" / "raw"
DOCS_DIR = REPO_ROOT / "docs"


def load_mongodb_uri() -> str:
    uri = os.environ.get("MONGODB_URI")
    if uri:
        return uri
    for env_name in (".env.local", ".env"):
        env_path = REPO_ROOT / env_name
        if env_path.exists():
            for line in env_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == "MONGODB_URI":
                    return v.strip().strip('"').strip("'")
    raise RuntimeError("MONGODB_URI not found in environment or .env.local")


def _resolve_doh_record(name: str, rtype: str) -> list[dict[str, Any]]:
    endpoints = [
        ("https://dns.google/resolve", {"Accept": "application/json"}),
        ("https://cloudflare-dns.com/dns-query", {"Accept": "application/dns-json"}),
    ]
    last_err: Exception | None = None
    for url, headers in endpoints:
        for _ in range(2):
            try:
                resp = requests.get(
                    url,
                    params={"name": name, "type": rtype},
                    headers=headers,
                    timeout=15,
                )
                resp.raise_for_status()
                return list(resp.json().get("Answer", []))
            except Exception as exc:
                last_err = exc
    if last_err:
        raise last_err
    return []


def _expand_srv_via_doh(uri: str) -> str:
    """Resolve mongodb+srv:// hosts via HTTPS DNS-over-HTTPS when UDP/53 SRV DNS is blocked."""
    parsed = urlparse(uri)
    host = parsed.hostname
    if not host:
        return uri

    srv_answers = _resolve_doh_record(f"_mongodb._tcp.{host}", "SRV")
    targets: list[str] = []
    for ans in srv_answers:
        parts = str(ans.get("data", "")).split()
        if len(parts) == 4:
            _, _, port, target = parts
            targets.append(f"{target.rstrip('.')}:{port}")
    if not targets:
        return uri

    txt_answers = _resolve_doh_record(host, "TXT")
    txt_params: list[str] = []
    for ans in txt_answers:
        val = str(ans.get("data", "")).strip('"').replace('" "', "")
        if val:
            txt_params.append(val)

    auth_part = ""
    if parsed.username is not None:
        pwd = f":{parsed.password}" if parsed.password is not None else ""
        auth_part = f"{parsed.username}{pwd}@"

    path_part = parsed.path if parsed.path else "/"
    q_parts = [p for p in [parsed.query, *txt_params, "tls=true"] if p]
    return f"mongodb://{auth_part}{','.join(targets)}{path_part}?{'&'.join(q_parts)}"


def get_db() -> Database[Any]:
    uri = load_mongodb_uri()
    kwargs: dict[str, Any] = {"serverSelectionTimeoutMS": 20000, "connectTimeoutMS": 15000}
    if uri.startswith("mongodb+srv://") or "tls=true" in uri.lower() or "mongodb.net" in uri:
        kwargs["tlsCAFile"] = certifi.where()

    if uri.startswith("mongodb+srv://"):
        # Try fast UDP SRV first (1.5s) if available, otherwise resolve via DoH immediately
        expanded = uri
        try:
            import dns.resolver  # type: ignore

            res = dns.resolver.Resolver(configure=True)
            res.lifetime = 1.5
            host = urlparse(uri).hostname
            if host:
                res.resolve(f"_mongodb._tcp.{host}", "SRV")
        except Exception:
            expanded = _expand_srv_via_doh(uri)
        client: MongoClient[Any] = MongoClient(expanded, **kwargs)
    else:
        client = MongoClient(uri, **kwargs)

    parsed = urlparse(uri)
    path_db = (parsed.path or "").lstrip("/").split("?")[0]
    return client[path_db or os.environ.get("MONGODB_DB", "test")]


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def start_ingest_run(db: Database[Any], pipeline_name: str, source_id: str) -> Any:
    res = db["ingestruns"].insert_one(
        {
            "pipeline": pipeline_name,
            "sourceId": source_id,
            "startedAt": utcnow(),
            "finishedAt": None,
            "status": "running",
            "rowsRead": 0,
            "rowsInserted": 0,
            "rowsUpdated": 0,
            "rowsQuarantined": 0,
            "errorMessages": [],
            "createdAt": utcnow(),
            "updatedAt": utcnow(),
        }
    )
    return res.inserted_id


def finish_ingest_run(
    db: Database[Any],
    run_id: Any,
    status: str,
    rows_read: int = 0,
    rows_inserted: int = 0,
    rows_updated: int = 0,
    rows_quarantined: int = 0,
    errors: list[str] | None = None,
) -> None:
    db["ingestruns"].update_one(
        {"_id": run_id},
        {
            "$set": {
                "finishedAt": utcnow(),
                "status": status,
                "rowsRead": rows_read,
                "rowsInserted": rows_inserted,
                "rowsUpdated": rows_updated,
                "rowsQuarantined": rows_quarantined,
                "errorMessages": errors or [],
                "updatedAt": utcnow(),
            }
        },
    )
