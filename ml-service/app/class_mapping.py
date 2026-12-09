from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ClassMeaning:
    crop: str | None
    disease: str
    health_status: str


# Crop terms are derived from the supplied class labels. Longer names are checked first.
_CROPS = {
    "cherry_including_sour": "Cherry",
    "pepper_bell": "Bell Pepper",
    "corn_maize": "Corn",
    "sugarcane": "Sugarcane",
    "cauliflower": "Cauliflower",
    "blueberry": "Blueberry",
    "jackfruit": "Jackfruit",
    "strawberry": "Strawberry",
    "raspberry": "Raspberry",
    "soybean": "Soybean",
    "pumpkin": "Pumpkin",
    "cotton": "Cotton",
    "tomato": "Tomato",
    "potato": "Potato",
    "apple": "Apple",
    "mango": "Mango",
    "grape": "Grape",
    "peach": "Peach",
    "squash": "Squash",
    "citrus": "Citrus",
    "rice": "Paddy (Rice)",
    "bean": "Bean",
}
_ORDERED_CROPS = sorted(_CROPS, key=len, reverse=True)
_AMBIGUOUS_CLASSES = {
    "angular_leaf_spot",
    "anthracnose",
    "blight",
    "common_rust",
    "downy_mildew",
    "healthy",
    "unknown_disease",
    "gray_leaf_spot",
    "late_blight",
    "mosaic_virus",
    "yellow_leaf_curl_virus",
}
_DISEASE_DISPLAY = {
    "bacterialblights": "Bacterial Blights",
    "brownspot": "Brown Spot",
    "leafblast": "Leaf Blast",
}


def class_meaning(label: str) -> ClassMeaning:
    """Map only labels that explicitly identify a crop; leave ambiguous labels unknown."""
    normalized = label.strip().lower()
    if normalized in _AMBIGUOUS_CLASSES:
        return ClassMeaning(None, "Unknown", "uncertain")

    crop_key: str | None = None
    remainder = ""
    for crop in _ORDERED_CROPS:
        prefix = f"{crop}_"
        suffix = f"_{crop}"
        if normalized.startswith(prefix):
            crop_key, remainder = crop, normalized[len(prefix):]
            break
        if normalized.endswith(suffix):
            crop_key, remainder = crop, normalized[:-len(suffix)]
            break

    if crop_key is None and normalized == "orange_haunglongbing_citrus_greening":
        crop_key, remainder = "citrus", "orange_haunglongbing_greening"
    if crop_key is None:
        return ClassMeaning(None, _humanize(normalized), "uncertain")

    if remainder in {"healthy", "healthy_leaf"}:
        return ClassMeaning(_CROPS[crop_key], "Healthy", "healthy")
    if not remainder:
        return ClassMeaning(_CROPS[crop_key], "Unknown", "uncertain")
    disease = _DISEASE_DISPLAY.get(remainder, _humanize(remainder))
    return ClassMeaning(_CROPS[crop_key], disease, "diseased")


def _humanize(value: str) -> str:
    return " ".join(part.capitalize() for part in value.split("_") if part)
