from __future__ import annotations

import secrets
from contextlib import asynccontextmanager

import torch
from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile

from .config import settings
from .model_loader import ModelFilesMissingError, load_model
from .predictor import LoadedModel, predict
from .preprocessing import read_image
from .schemas import HealthResponse, PredictionResponse


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.loaded_model = None
    app.state.model_load_error = None
    try:
        model, class_names, device = load_model(settings.model_dir)
        app.state.loaded_model = LoadedModel(model=model, class_names=class_names, device=device)
    except (ModelFilesMissingError, RuntimeError, OSError) as exc:
        # The health endpoint remains available so deployers can diagnose missing artifacts.
        app.state.model_load_error = str(exc)
    yield


app = FastAPI(title="AgriSmart EfficientNet Inference", version="1.0.0", lifespan=lifespan)


async def verify_service_key(x_ml_service_key: str | None = Header(default=None)) -> None:
    if not settings.api_key:
        raise HTTPException(status_code=503, detail="Service authentication is not configured.")
    if not secrets.compare_digest(x_ml_service_key or "", settings.api_key):
        raise HTTPException(status_code=401, detail="Service authentication required.")


@app.get("/health", response_model=HealthResponse, dependencies=[Depends(verify_service_key)])
async def health() -> HealthResponse:
    loaded: LoadedModel | None = app.state.loaded_model
    return HealthResponse(
        status="ok" if loaded else "degraded",
        model_loaded=loaded is not None,
        model_architecture="EfficientNet-B0",
        number_of_classes=len(loaded.class_names) if loaded else 0,
        device=str(loaded.device) if loaded else ("cuda" if torch.cuda.is_available() else "cpu"),
        model_error=app.state.model_load_error if loaded is None else None,
    )


@app.post("/predict", response_model=PredictionResponse, dependencies=[Depends(verify_service_key)])
async def predict_image(image: UploadFile = File(...)) -> PredictionResponse:
    loaded: LoadedModel | None = app.state.loaded_model
    if loaded is None:
        raise HTTPException(status_code=503, detail="The inference model is not available.")
    tensor = await read_image(image)
    try:
        return predict(loaded, tensor)
    except (RuntimeError, ValueError):
        raise HTTPException(status_code=503, detail="The inference model could not process this image.") from None
