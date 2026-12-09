# Agri-Smart Sri Lanka — Plant Disease Inference Service

This directory contains a FastAPI inference service and its EfficientNet-B0 model artifacts. It is deployed separately and is not currently connected to the Next.js disease-screening route, which uses Gemini/Groq.

## Folder layout

```text
ml-service/
├── models/
│   ├── best_model.pth
│   ├── class_names.json
│   └── model_metadata.json
└── reports/
    ├── confusion_matrix.png
    ├── training_curves.png
    ├── test_classification_report.json
    └── training_history.json
```

## Model details

- Architecture: EfficientNet-B0
- Number of output classes: 84
- Input image size: 224 × 224
- Test accuracy recorded in metadata: 0.9656395206651993

`class_names.json` is the authoritative output-index-to-class mapping. The inference service must use the same class order when constructing the classifier head.

## Integration notes

1. Keep these files under `ml-service/models/` in the repository.
2. Configure the Python service to load model files relative to its own source directory, not from a developer-specific absolute path.
3. Do not commit model weights to a public Git repository unless you intentionally want the repository to contain a ~16 MB binary. Prefer model storage or Git LFS if appropriate.
4. The FastAPI inference service is implemented under `app/`; it requires the private `models/best_model.pth` checkpoint at runtime.
5. Use the exact preprocessing from the training script: resize to 224 × 224 and ImageNet normalization mean [0.485, 0.456, 0.406], std [0.229, 0.224, 0.225], as recorded by the training setup.
6. Model confidence scores are not calibrated probabilities. The service applies no numeric confidence cutoff. Validate using independent, real farm photographs before operational use.

## Class labels

There are 84 output labels in `class_names.json`.
