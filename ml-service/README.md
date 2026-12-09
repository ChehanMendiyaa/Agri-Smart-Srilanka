# AgriSmart EfficientNet inference service

This service loads the supplied EfficientNet-B0 checkpoint once on startup and exposes authenticated health and image prediction endpoints. It does not train or alter the checkpoint. `class_names.json` is authoritative for output order; startup checks it against the model metadata and requires exactly 84 labels.

## Local setup

From the repository root, create a Python 3.11 environment and install the service dependencies:

```powershell
cd ml-service
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set a private `ML_SERVICE_API_KEY` in `ml-service/.env`. Put the supplied `best_model.pth` at `ml-service/models/best_model.pth`; weights are ignored by Git. `class_names.json` and `model_metadata.json` are included and checked during startup.

Run the API and tests:

```powershell
python -m uvicorn app.main:app --reload --env-file .env --host 127.0.0.1 --port 8000
python -m unittest discover -s tests -v
```

The health endpoint is `GET /health`. Prediction is `POST /predict` with a multipart field named `image` containing a JPEG, PNG, or WebP file. Supply `x-ml-service-key` when an API key is configured. `/docs` exposes the local OpenAPI schema.

## Preprocessing and confidence

Images are EXIF-oriented, converted to RGB, resized directly to 224×224, converted to tensors, and normalized with mean `[0.485, 0.456, 0.406]` and standard deviation `[0.229, 0.224, 0.225]`, matching the supplied metadata. The top five softmax values are model scores. They are not calibrated disease probabilities.

No numeric confidence cutoff is applied. Softmax values are uncalibrated model scores and must not be interpreted as probabilities or as evidence that a result is safe to act on. The training metadata reports benchmark accuracy and explicitly calls for dataset-overlap and independent field-performance audits.

Ambiguous labels remain crop-unknown. The model is not an out-of-distribution detector and cannot reliably tell that an arbitrary non-plant image is unsupported; all outputs are preliminary screening results.

## Knowledge-base matching

The Next.js service only attaches verified knowledge when a model class has a known match. The current explicit class aliases cover `leafblast_rice` → the existing paddy blast record, `tomato_early_blight` → tomato early blight, and `potato_late_blight` → potato late blight. Other classes remain marked without a matching verified knowledge entry. The existing green-chilli record is preserved, but the supplied 84 model labels do not include a chilli class.

The ZIP contains reports but no real leaf test photograph. Automated inference tests use a generated image to exercise decoding and the actual checkpoint; they do not establish field accuracy or validate a disease diagnosis.

## Deployment

Deploy this service separately from Vercel on a Python host. Provide CPU inference initially; CUDA is selected automatically when available. Mount the weights from private object storage or a private volume at `MODEL_DIR/best_model.pth`. Do not publish the checkpoint in a public Git repository or container registry. Configure `ML_SERVICE_URL` in the Next.js server environment as the service base URL and set the same `ML_SERVICE_API_KEY` secret in both services. Use HTTPS between deployments and restrict inbound traffic to the web API where the host supports network rules.

For a local Next.js + Python setup, use two terminals:

```powershell
# Terminal 1, from ml-service with its virtual environment active
python -m uvicorn app.main:app --reload --env-file .env --host 127.0.0.1 --port 8000

# Terminal 2, from the repository root
npm run dev
```

Add `ML_SERVICE_URL=http://127.0.0.1:8000` and the same API key to the root `.env.local`. Never add these secrets to client-side `NEXT_PUBLIC_*` variables.
