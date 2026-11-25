"""Respectful rate-limited HTTP downloader with SHA-256 caching under data/raw/."""

from __future__ import annotations

import hashlib
import shutil
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Optional, Tuple
from urllib.parse import urlparse

import requests
from pymongo.database import Database

from .db import DATA_RAW_DIR as RAW_DATA_DIR

USER_AGENT = "AgriSmart-SriLanka-ResearchPipeline/1.0 (+https://github.com/agrismart-sl)"
_HOST_LAST_HIT: Dict[str, float] = {}


@dataclass
class RawArtifact:
    local_path: Path
    sha256: str
    retrieved_at: datetime
    bytes_size: int
    from_cache: bool


def _respect_rate_limit(url: str) -> None:
    host = urlparse(url).netloc.lower()
    if "doa.gov.lk" in host:
        min_delay = 5.0
    elif "archive-api.open-meteo.com" in host:
        min_delay = 3.5
    else:
        min_delay = 1.05
    prev = _HOST_LAST_HIT.get(host)
    if prev is not None:
        elapsed = time.monotonic() - prev
        if elapsed < min_delay:
            time.sleep(min_delay - elapsed)
    _HOST_LAST_HIT[host] = time.monotonic()


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def _upsert_raw_doc(
    db: Optional[Database],
    source_id: str,
    url: str,
    retrieved_at: datetime,
    digest: str,
    local_path: Path,
    parser_version: str,
    status: str,
    bytes_size: int,
) -> None:
    if db is None:
        return
    now = datetime.now(timezone.utc)
    db["rawdocuments"].update_one(
        {"sourceId": source_id, "sha256": digest},
        {
            "$set": {
                "url": url,
                "retrievedAt": retrieved_at,
                "localPath": str(local_path).replace("\\", "/"),
                "parserVersion": parser_version,
                "status": status,
                "bytes": bytes_size,
                "updatedAt": now,
            },
            "$setOnInsert": {"createdAt": now},
        },
        upsert=True,
    )


def fetch_and_cache(
    url: str,
    source_id: str,
    filename: str,
    raw_root: Path = RAW_DATA_DIR,
    db: Optional[Database] = None,
    parser_version: str = "1.0",
    force: bool = False,
    timeout: int = 45,
) -> RawArtifact:
    target_dir = raw_root / source_id
    target_dir.mkdir(parents=True, exist_ok=True)
    local_path = target_dir / filename

    if local_path.exists() and not force:
        digest = sha256_file(local_path)
        mtime = datetime.fromtimestamp(local_path.stat().st_mtime, tz=timezone.utc)
        size = local_path.stat().st_size
        _upsert_raw_doc(db, source_id, url, mtime, digest, local_path, parser_version, "downloaded", size)
        return RawArtifact(local_path=local_path, sha256=digest, retrieved_at=mtime, bytes_size=size, from_cache=True)

    resp = None
    for attempt in range(4):
        _respect_rate_limit(url)
        resp = requests.get(url, headers={"User-Agent": USER_AGENT}, timeout=timeout)
        if resp.status_code in (429, 503):
            retry_after = float(resp.headers.get("Retry-After", "0") or 0)
            wait_s = max(retry_after, 12.0 * (attempt + 1))
            time.sleep(wait_s)
            _HOST_LAST_HIT[urlparse(url).netloc.lower()] = time.monotonic()
            continue
        resp.raise_for_status()
        break
    assert resp is not None
    resp.raise_for_status()

    local_path.write_bytes(resp.content)
    digest = sha256_bytes(resp.content)
    now = datetime.now(timezone.utc)
    size = len(resp.content)

    _upsert_raw_doc(db, source_id, url, now, digest, local_path, parser_version, "downloaded", size)
    return RawArtifact(local_path=local_path, sha256=digest, retrieved_at=now, bytes_size=size, from_cache=False)


def download_cached(
    source_id: str,
    url: str,
    filename: str,
    parser_version: str,
    db: Optional[Database] = None,
    force: bool = False,
    raw_root: Path = RAW_DATA_DIR,
) -> Tuple[Path, str, bool]:
    art = fetch_and_cache(
        url=url,
        source_id=source_id,
        filename=filename,
        raw_root=raw_root,
        db=db,
        parser_version=parser_version,
        force=force,
    )
    return art.local_path, art.sha256, art.from_cache


def save_raw_artifact(
    source_id: str,
    source_url: str,
    filename: str,
    content: bytes,
    parser_version: str,
    db: Optional[Database] = None,
    raw_root: Path = RAW_DATA_DIR,
) -> Tuple[Path, str]:
    target_dir = raw_root / source_id
    target_dir.mkdir(parents=True, exist_ok=True)
    dest = target_dir / filename
    dest.write_bytes(content)
    digest = sha256_bytes(content)
    now = datetime.now(timezone.utc)
    _upsert_raw_doc(db, source_id, source_url, now, digest, dest, parser_version, "downloaded", len(content))
    return dest, digest


def register_local_raw_file(
    file_path: Path,
    source_id: str,
    source_url: str,
    raw_root: Path = RAW_DATA_DIR,
    db: Optional[Database] = None,
    parser_version: str = "1.0",
) -> RawArtifact:
    target_dir = raw_root / source_id
    target_dir.mkdir(parents=True, exist_ok=True)
    dest = target_dir / file_path.name
    if file_path.resolve() != dest.resolve():
        shutil.copy2(file_path, dest)
    digest = sha256_file(dest)
    now = datetime.now(timezone.utc)
    size = dest.stat().st_size
    _upsert_raw_doc(db, source_id, source_url, now, digest, dest, parser_version, "downloaded", size)
    return RawArtifact(local_path=dest, sha256=digest, retrieved_at=now, bytes_size=size, from_cache=False)
