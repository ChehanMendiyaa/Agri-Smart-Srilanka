from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    model_dir: Path = Path(os.getenv("MODEL_DIR", "models")).resolve()
    max_image_bytes: int = int(os.getenv("MAX_IMAGE_BYTES", str(5 * 1024 * 1024)))
    api_key: str | None = os.getenv("ML_SERVICE_API_KEY") or None


settings = Settings()

if settings.max_image_bytes < 1:
    raise ValueError("MAX_IMAGE_BYTES must be positive")
