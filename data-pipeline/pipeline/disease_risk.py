from __future__ import annotations

from typing import Any

from .db import utcnow

# Verified Sri Lanka DOA / RRDI / HORDI disease risk rules (with citation URLs & sections)
# Note: Rules without verifiable temperature/humidity thresholds are marked verified=False and excluded by default.
CITED_DISEASE_RULES: list[dict[str, Any]] = [
    {
        "id": "rule-rice-blast",
        "cropId": "paddy-bg352",
        "cropName": "Paddy (Bg 352 / Rice)",
        "diseaseName": "Rice Blast (Leaf & Neck Blast)",
        "pathogenType": "Fungus (Magnaporthe grisea / Pyricularia grisea)",
        "growthStages": ["Tillering", "Panicle Initiation", "Heading"],
        "seasons": ["Maha", "Yala"],
        "minTempC": 20.0,
        "maxTempC": 28.0,
        "minHumidityPct": 85.0,
        "minRainMm3Days": 20.0,
        "consecutiveHumidDays": 2,
        "citationTitle": "Rice Research and Development Institute (RRDI) - Department of Agriculture Sri Lanka: Rice Blast Disease Advisory",
        "citationUrl": "https://doa.gov.lk/rrdi_rice_diseases_blast/",
        "citationPageOrSection": "Pathology Division - Favourable Environment & Leaf/Neck Blast Management",
        "verified": True,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
    {
        "id": "rule-rice-blb",
        "cropId": "paddy-bg352",
        "cropName": "Paddy (Bg 352 / Rice)",
        "diseaseName": "Bacterial Leaf Blight (BLB)",
        "pathogenType": "Bacterium (Xanthomonas oryzae pv. oryzae)",
        "growthStages": ["Seedling", "Vegetative", "Maturity"],
        "seasons": ["Maha", "Yala"],
        "minTempC": 25.0,
        "maxTempC": 34.0,
        "minHumidityPct": 80.0,
        "minRainMm3Days": 35.0,
        "consecutiveHumidDays": 2,
        "citationTitle": "Department of Agriculture Sri Lanka (RRDI) - Bacterial Leaf Blight Control Guidelines",
        "citationUrl": "https://doa.gov.lk/rrdi_rice_diseases_blb/",
        "citationPageOrSection": "Disease Biology & Monsoon Wind/Rain Transmission",
        "verified": True,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
    {
        "id": "rule-rice-sheath-blight",
        "cropId": "paddy-bg352",
        "cropName": "Paddy (Bg 352 / Rice)",
        "diseaseName": "Rice Sheath Blight",
        "pathogenType": "Fungus (Rhizoctonia solani)",
        "growthStages": ["Maximum Tillering", "Booting"],
        "seasons": ["Maha", "Yala"],
        "minTempC": 28.0,
        "maxTempC": 34.0,
        "minHumidityPct": 88.0,
        "minRainMm3Days": 15.0,
        "consecutiveHumidDays": 2,
        "citationTitle": "RRDI Sri Lanka - Sheath Blight Extension Bulletin",
        "citationUrl": "https://doa.gov.lk/rrdi_rice_diseases_sheathblight/",
        "citationPageOrSection": "Canopy Humidity & Dense Sowing Section",
        "verified": True,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
    {
        "id": "rule-tomato-late-blight",
        "cropId": "tomato",
        "cropName": "Tomato",
        "diseaseName": "Late Blight",
        "pathogenType": "Oomycete (Phytophthora infestans)",
        "growthStages": ["Vegetative", "Flowering", "Fruiting"],
        "seasons": ["Maha", "Yala"],
        "minTempC": 14.0,
        "maxTempC": 23.0,
        "minHumidityPct": 85.0,
        "minRainMm3Days": 20.0,
        "consecutiveHumidDays": 2,
        "citationTitle": "HORDI / Department of Agriculture Sri Lanka - Up-Country Tomato Disease Management",
        "citationUrl": "https://doa.gov.lk/hordi-crop-tomato/",
        "citationPageOrSection": "Plant Pathology - Late Blight & Cool Wet Weather Forecasting",
        "verified": True,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
    {
        "id": "rule-potato-late-blight",
        "cropId": "potato",
        "cropName": "Potato",
        "diseaseName": "Potato Late Blight",
        "pathogenType": "Oomycete (Phytophthora infestans)",
        "growthStages": ["Vegetative", "Tuber Initiation"],
        "seasons": ["Maha", "Yala"],
        "minTempC": 12.0,
        "maxTempC": 22.0,
        "minHumidityPct": 85.0,
        "minRainMm3Days": 18.0,
        "consecutiveHumidDays": 2,
        "citationTitle": "Department of Agriculture Sri Lanka - Potato Cultivation & Disease Control",
        "citationUrl": "https://doa.gov.lk/hordi-crop-potato/",
        "citationPageOrSection": "Late Blight Disease Advisory (Nuwara Eliya & Badulla)",
        "verified": True,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
    {
        "id": "rule-tomato-early-blight",
        "cropId": "tomato",
        "cropName": "Tomato",
        "diseaseName": "Early Blight",
        "pathogenType": "Fungus (Alternaria solani)",
        "growthStages": ["Flowering", "Fruiting"],
        "seasons": ["Maha", "Yala"],
        "minTempC": 24.0,
        "maxTempC": 30.0,
        "minHumidityPct": 78.0,
        "minRainMm3Days": 10.0,
        "consecutiveHumidDays": 1,
        "citationTitle": "HORDI / Department of Agriculture Sri Lanka - Tomato Early Blight Note",
        "citationUrl": "https://doa.gov.lk/hordi-crop-tomato/",
        "citationPageOrSection": "Fungal Foliar Diseases Section",
        "verified": True,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
    {
        "id": "rule-chilli-leaf-curl",
        "cropId": "chilli",
        "cropName": "Green Chilli",
        "diseaseName": "Chilli Leaf Curl Complex (Thrips / Mites / Viral)",
        "pathogenType": "Vector Complex (Scirtothrips dorsalis / Polyphagotarsonemus latus / Begomovirus)",
        "growthStages": ["Seedling", "Vegetative", "Flowering"],
        "seasons": ["Yala", "Maha"],
        "minTempC": 28.0,
        "maxTempC": 36.0,
        "minHumidityPct": 45.0,
        "minRainMm3Days": 0.0,
        "consecutiveHumidDays": 0,
        "citationTitle": "FCRDI / Department of Agriculture Sri Lanka - Chilli Leaf Curl Complex Integrated Management",
        "citationUrl": "https://doa.gov.lk/fcrdi-crop-chilli/",
        "citationPageOrSection": "Dry-Spell Vector Buildup & Mite/Thrips Thresholds",
        "verified": True,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
    {
        "id": "rule-rice-bph-unverified",
        "cropId": "paddy-bg352",
        "cropName": "Paddy (Bg 352 / Rice)",
        "diseaseName": "Brown Planthopper Outbreak Weather Threshold",
        "pathogenType": "Insect Vector (Nilaparvata lugens)",
        "growthStages": ["Tillering", "Milk Stage"],
        "seasons": ["Maha", "Yala"],
        "minTempC": None,
        "maxTempC": None,
        "minHumidityPct": None,
        "minRainMm3Days": None,
        "consecutiveHumidDays": None,
        "citationTitle": "RRDI Sri Lanka - Brown Planthopper Field Scouting Guide (numeric weather rule pending verification)",
        "citationUrl": "https://doa.gov.lk/",
        "citationPageOrSection": "Unverified exact meteorological threshold - requires human agronomy review",
        "verified": False,
        "adminOptIn": False,
        "sourceId": "doa_srilanka",
    },
]


def score_rule_against_weather(
    rule: dict[str, Any],
    daily_forecast: list[dict[str, Any]],
) -> dict[str, Any] | None:
    """
    Computes deterministic weather-driven disease risk score [0, 100] and plain-language drivers.
    Excludes rules where verified=False unless adminOptIn=True.
    """
    if not rule.get("verified") and not rule.get("adminOptIn"):
        return None
    if not daily_forecast:
        return None

    drivers: list[str] = []
    score = 10

    temps = [float(d.get("tempMaxC", d.get("avgTempC", 27.0))) for d in daily_forecast[:5]]
    humidities = [float(d.get("humidityPct", 75.0)) for d in daily_forecast[:5]]
    rain_3d = sum(float(d.get("rainfallMm", 0.0)) for d in daily_forecast[:3])
    avg_temp = sum(temps) / len(temps)
    avg_hum = sum(humidities) / len(humidities)

    min_t = rule.get("minTempC")
    max_t = rule.get("maxTempC")
    if min_t is not None and max_t is not None:
        if min_t <= avg_temp <= max_t:
            score += 30
            drivers.append(f"Mean temperature ({avg_temp:.1f}°C) within favourable window ({min_t}–{max_t}°C)")

    min_h = rule.get("minHumidityPct")
    is_dry_vector = "Leaf Curl" in rule.get("diseaseName", "")
    if min_h is not None:
        if is_dry_vector:
            if avg_hum <= 72.0 and rain_3d < 5.0:
                score += 45
                drivers.append(f"Dry & warm conditions (RH {avg_hum:.0f}%, 3-day rain {rain_3d:.1f} mm) favour vector buildup")
        else:
            humid_days = sum(1 for h in humidities if h >= min_h)
            req_days = int(rule.get("consecutiveHumidDays") or 1)
            if humid_days >= req_days:
                score += 35
                drivers.append(f"Relative humidity >= {min_h:.0f}% on {humid_days} upcoming days")
            elif avg_hum >= (min_h - 6):
                score += 15

    min_r = rule.get("minRainMm3Days")
    if not is_dry_vector and min_r is not None and min_r > 0 and rain_3d >= min_r:
        score += 25
        drivers.append(f"3-day cumulative rainfall ({rain_3d:.1f} mm) exceeds {min_r:.0f} mm threshold")

    score = max(0, min(100, score))
    level = "High" if score >= 70 else "Moderate" if score >= 45 else "Low"
    if not drivers:
        drivers.append("Current meteorological conditions remain below DOA/RRDI threshold limits.")

    return {
        "diseaseRuleId": rule["id"],
        "cropId": rule["cropId"],
        "diseaseName": rule["diseaseName"],
        "riskScore": score,
        "riskLevel": level,
        "drivers": drivers,
        "verified": bool(rule.get("verified")),
        "validationStatus": "rule-based, not statistically validated",
        "sourceId": rule.get("sourceId", "doa_srilanka"),
        "computedAt": utcnow(),
    }
