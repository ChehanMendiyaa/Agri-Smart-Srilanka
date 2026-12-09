from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


HealthStatus = Literal["healthy", "diseased", "uncertain"]


class TopPrediction(BaseModel):
    class_name: str
    predicted_crop: str | None
    predicted_disease: str
    confidence: float = Field(ge=0, le=1)


class PredictionResponse(BaseModel):
    success: bool = True
    model_name: str
    predicted_class: str
    predicted_crop: str | None
    predicted_disease: str
    confidence: float = Field(ge=0, le=1)
    confidence_type: Literal["uncalibrated_model_score"] = "uncalibrated_model_score"
    uncertain: bool
    health_status: HealthStatus
    top_predictions: list[TopPrediction]
    knowledge_match_status: Literal["not_checked"] = "not_checked"
    warning: str | None = None


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    model_loaded: bool
    model_architecture: str
    number_of_classes: int
    device: str
    model_error: str | None = None
