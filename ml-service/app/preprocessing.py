from __future__ import annotations

from io import BytesIO

from PIL import Image, ImageOps, UnidentifiedImageError
from fastapi import HTTPException, UploadFile
from torchvision import transforms

from .config import settings

_MIME_TO_PIL_FORMAT = {
    "image/jpeg": "JPEG",
    "image/png": "PNG",
    "image/webp": "WEBP",
}
_TRANSFORM = transforms.Compose(
    [
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225],
        ),
    ]
)
_MAX_IMAGE_PIXELS = 40_000_000


async def read_image(upload: UploadFile):
    expected_format = _MIME_TO_PIL_FORMAT.get((upload.content_type or "").lower())
    if expected_format is None:
        raise HTTPException(status_code=415, detail="Upload a JPEG, PNG, or WebP image.")

    data = await upload.read(settings.max_image_bytes + 1)
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(data) > settings.max_image_bytes:
        raise HTTPException(status_code=413, detail="The uploaded image exceeds the size limit.")

    try:
        with Image.open(BytesIO(data)) as image:
            actual_format = image.format
            if image.width * image.height > _MAX_IMAGE_PIXELS:
                raise HTTPException(status_code=413, detail="The uploaded image dimensions exceed the safety limit.")
            image.verify()
        if actual_format != expected_format:
            raise HTTPException(status_code=415, detail="Image content does not match its media type.")
        with Image.open(BytesIO(data)) as image:
            image = ImageOps.exif_transpose(image).convert("RGB")
            return _TRANSFORM(image).unsqueeze(0)
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        raise HTTPException(status_code=400, detail="The uploaded image could not be decoded.") from None
