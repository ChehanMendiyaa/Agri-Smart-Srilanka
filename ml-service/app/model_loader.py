from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import torch
from torch import nn
from torchvision.models import efficientnet_b0


class ModelFilesMissingError(RuntimeError):
    pass


def load_model(model_dir: Path) -> tuple[nn.Module, list[str], torch.device]:
    weights_path = model_dir / "best_model.pth"
    classes_path = model_dir / "class_names.json"
    metadata_path = model_dir / "model_metadata.json"
    missing = [path.name for path in (weights_path, classes_path, metadata_path) if not path.is_file()]
    if missing:
        raise ModelFilesMissingError("Missing required model file(s): " + ", ".join(missing))

    try:
        class_names = json.loads(classes_path.read_text(encoding="utf-8"))
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise RuntimeError("Model class or metadata file is invalid.") from exc
    if not isinstance(class_names, list) or len(class_names) != 84 or not all(isinstance(name, str) for name in class_names):
        raise RuntimeError("class_names.json must contain exactly 84 string labels.")
    if len(set(class_names)) != len(class_names):
        raise RuntimeError("class_names.json contains duplicate labels.")
    if metadata.get("num_classes") != len(class_names) or metadata.get("class_names") != class_names:
        raise RuntimeError("Model metadata does not match the authoritative class_names.json order.")
    if metadata.get("model_name") != "EfficientNet-B0":
        raise RuntimeError("Unsupported model architecture in metadata.")
    if metadata.get("image_size") != 224:
        raise RuntimeError("Model metadata must specify 224 pixel input images.")
    if metadata.get("normalization") != {
        "mean": [0.485, 0.456, 0.406],
        "std": [0.229, 0.224, 0.225],
    }:
        raise RuntimeError("Model normalization metadata does not match the supported preprocessing.")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = efficientnet_b0(weights=None)
    model.classifier[1] = nn.Linear(model.classifier[1].in_features, len(class_names))
    try:
        checkpoint: Any = torch.load(weights_path, map_location=device, weights_only=True)
    except TypeError:  # Compatibility with older supported PyTorch versions.
        checkpoint = torch.load(weights_path, map_location=device)
    if isinstance(checkpoint, dict):
        for key in ("state_dict", "model_state_dict", "model"):
            if key in checkpoint and isinstance(checkpoint[key], dict):
                checkpoint = checkpoint[key]
                break
    if not isinstance(checkpoint, dict) or not checkpoint:
        raise RuntimeError("Model weights do not contain a state dictionary.")
    if all(key.startswith("module.") for key in checkpoint):
        checkpoint = {key.removeprefix("module."): value for key, value in checkpoint.items()}
    model.load_state_dict(checkpoint, strict=True)
    model.to(device)
    model.eval()
    return model, class_names, device
