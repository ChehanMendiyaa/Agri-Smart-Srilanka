from __future__ import annotations

from dataclasses import dataclass

import torch
from torch import nn

from .class_mapping import class_meaning
from .config import settings
from .schemas import PredictionResponse, TopPrediction


@dataclass
class LoadedModel:
    model: nn.Module
    class_names: list[str]
    device: torch.device


def predict(loaded: LoadedModel, image_tensor: torch.Tensor) -> PredictionResponse:
    image_tensor = image_tensor.to(loaded.device)
    with torch.inference_mode():
        logits = loaded.model(image_tensor)
        if logits.ndim != 2 or logits.shape[0] != 1 or logits.shape[1] != len(loaded.class_names):
            raise RuntimeError("The model returned an unexpected output shape.")
        probabilities = torch.softmax(logits[0], dim=0)
        top_values, top_indices = torch.topk(probabilities, k=min(5, len(loaded.class_names)))

    top_predictions = []
    for confidence, index in zip(top_values.tolist(), top_indices.tolist(), strict=True):
        label = loaded.class_names[index]
        meaning = class_meaning(label)
        top_predictions.append(
            TopPrediction(
                class_name=label,
                predicted_crop=meaning.crop,
                predicted_disease=meaning.disease,
                confidence=float(confidence),
            )
        )

    best = top_predictions[0]
    meaning = class_meaning(best.class_name)
    # The softmax score is not calibrated, so do not classify with an
    # unsupported numeric cutoff. Ambiguous class mappings remain uncertain.
    uncertain = meaning.crop is None or meaning.health_status == "uncertain"
    status = meaning.health_status if not uncertain else "uncertain"
    warnings = []
    if uncertain:
        warnings.append("The model result is uncertain; consult an Agricultural Instructor.")
    if meaning.crop is None:
        warnings.append("The class label does not identify a crop unambiguously.")
    warnings.append("Model confidence is an uncalibrated score, not a disease probability.")

    return PredictionResponse(
        model_name="EfficientNet-B0",
        predicted_class=best.class_name,
        predicted_crop=meaning.crop,
        predicted_disease=meaning.disease,
        confidence=best.confidence,
        uncertain=uncertain,
        health_status=status,
        top_predictions=top_predictions,
        warning=" ".join(warnings),
    )
