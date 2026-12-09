from __future__ import annotations

import io
import json
import os
import tempfile
import unittest
from pathlib import Path

import torch
from torch import nn
from fastapi.testclient import TestClient
from PIL import Image

os.environ.setdefault("ML_SERVICE_API_KEY", "test-inference-service-key")

from app.class_mapping import class_meaning
from app.main import app
from app.model_loader import ModelFilesMissingError, load_model
from app.predictor import LoadedModel, predict
from app.config import settings


MODEL_DIR = Path(__file__).resolve().parents[1] / "models"


def png_bytes() -> bytes:
    image = Image.new("RGB", (320, 240), (40, 140, 50))
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


class ClassMappingTests(unittest.TestCase):
    def test_authoritative_class_file_has_84_unique_labels(self) -> None:
        labels = json.loads((MODEL_DIR / "class_names.json").read_text(encoding="utf-8"))
        self.assertEqual(len(labels), 84)
        self.assertEqual(len(labels), len(set(labels)))

    def test_ambiguous_labels_do_not_guess_crop(self) -> None:
        for label in ("angular_leaf_spot", "anthracnose", "blight", "downy_mildew", "healthy", "unknown_disease", "common_rust"):
            with self.subTest(label=label):
                self.assertIsNone(class_meaning(label).crop)
                self.assertEqual(class_meaning(label).health_status, "uncertain")

    def test_explicit_crop_labels_are_mapped(self) -> None:
        self.assertEqual(class_meaning("tomato_early_blight").crop, "Tomato")
        self.assertEqual(class_meaning("tomato_healthy").health_status, "healthy")
        self.assertEqual(class_meaning("leafblast_rice").crop, "Paddy (Rice)")

    def test_missing_model_files_are_reported(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaisesRegex(ModelFilesMissingError, "best_model.pth"):
                load_model(Path(directory))

    def test_uncalibrated_score_does_not_drive_uncertainty_cutoff(self) -> None:
        class FixedLogits(nn.Module):
            def forward(self, images: torch.Tensor) -> torch.Tensor:
                return torch.zeros((images.shape[0], 84), dtype=torch.float32)

        labels = ["tomato_early_blight"] + [f"ambiguous_{index}" for index in range(83)]
        response = predict(
            LoadedModel(FixedLogits(), labels, torch.device("cpu")),
            torch.zeros((1, 3, 224, 224), dtype=torch.float32),
        )
        self.assertFalse(response.uncertain)
        self.assertEqual(response.health_status, "diseased")
        self.assertEqual(response.confidence_type, "uncalibrated_model_score")


class InferenceIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client_context = TestClient(app, headers={"x-ml-service-key": settings.api_key or ""})
        cls.client = cls.client_context.__enter__()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.client_context.__exit__(None, None, None)

    def test_health_and_model_contract(self) -> None:
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertTrue(body["model_loaded"], body)
        self.assertEqual(body["number_of_classes"], 84)
        self.assertEqual(body["model_architecture"], "EfficientNet-B0")
        self.assertEqual(body["status"], "ok")
        self.assertIsNone(body["model_error"])

    def test_service_requires_the_shared_key(self) -> None:
        response = self.client.get("/health", headers={"x-ml-service-key": "incorrect"})
        self.assertEqual(response.status_code, 401)

    def test_real_checkpoint_cpu_inference_returns_top_five(self) -> None:
        model, classes, _ = load_model(MODEL_DIR)
        loaded = LoadedModel(model=model.cpu(), class_names=classes, device=torch.device("cpu"))
        tensor = torch.zeros((1, 3, 224, 224), dtype=torch.float32)
        response = predict(loaded, tensor)
        self.assertEqual(len(response.top_predictions), 5)
        self.assertEqual(response.confidence_type, "uncalibrated_model_score")
        self.assertIn(response.predicted_class, classes)

    def test_prediction_endpoint_validates_image_and_returns_top_five(self) -> None:
        response = self.client.post("/predict", files={"image": ("leaf.png", png_bytes(), "image/png")})
        self.assertEqual(response.status_code, 200, response.text)
        body = response.json()
        self.assertEqual(len(body["top_predictions"]), 5)
        self.assertEqual(body["confidence_type"], "uncalibrated_model_score")
        self.assertIn(body["health_status"], {"healthy", "diseased", "uncertain"})

    def test_invalid_and_corrupt_uploads_are_rejected(self) -> None:
        invalid_type = self.client.post("/predict", files={"image": ("leaf.gif", b"GIF89a", "image/gif")})
        self.assertEqual(invalid_type.status_code, 415)
        corrupt = self.client.post("/predict", files={"image": ("leaf.png", b"not an image", "image/png")})
        self.assertEqual(corrupt.status_code, 400)
        mismatched = self.client.post("/predict", files={"image": ("leaf.jpg", png_bytes(), "image/jpeg")})
        self.assertEqual(mismatched.status_code, 415)


if __name__ == "__main__":
    unittest.main()
