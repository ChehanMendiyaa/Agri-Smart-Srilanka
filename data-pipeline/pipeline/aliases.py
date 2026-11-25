"""Stage 12.2 — Market & Crop alias tables matching seeded AgriSmart crop/market IDs."""

from __future__ import annotations

from typing import Dict, Optional, Tuple
from pymongo.database import Database

# Canonical market alias -> (marketId, canonical MarketName)
MARKET_ALIASES: Dict[str, Tuple[str, str]] = {
    "pettah": ("pettah", "Pettah Central Market"),
    "pettah market": ("pettah", "Pettah Central Market"),
    "colombo": ("pettah", "Pettah Central Market"),
    "colombo city": ("pettah", "Pettah Central Market"),
    "dambulla": ("dambulla", "Dambulla Dedicated Economic Centre"),
    "dambulla dec": ("dambulla", "Dambulla Dedicated Economic Centre"),
    "dambulla dedicated economic centre": ("dambulla", "Dambulla Dedicated Economic Centre"),
    "narahenpita": ("narahenpita", "Narahenpita Economic Centre"),
    "narahenpita economic centre": ("narahenpita", "Narahenpita Economic Centre"),
    "peliyagoda": ("peliyagoda", "Peliyagoda Central Market"),
    "marandagahamula": ("marandagahamula", "Marandagahamula Rice Market"),
    "economic centre-maradagahamula": ("marandagahamula", "Marandagahamula Rice Market"),
    "negombo": ("negombo", "Negombo Market"),
    "keppetipola": ("keppetipola", "Keppetipola Economic Centre"),
    "thambuththegama": ("thambuththegama", "Thambuththegama Economic Centre"),
    "tambuttegama": ("thambuththegama", "Thambuththegama Economic Centre"),
    "thambuttegama": ("thambuththegama", "Thambuththegama Economic Centre"),
    "kandy": ("kandy", "Kandy Municipal Market"),
    "meegoda": ("meegoda", "Meegoda Economic Centre"),
    "meegoda(dec)": ("meegoda", "Meegoda Economic Centre"),
    "market average": ("national-average", "Sri Lanka National Average"),
    "galle": ("galle", "Galle Market"),
    "kurunegala": ("kurunegala", "Kurunegala Market"),
    "jaffna": ("jaffna", "Jaffna Market"),
    "anuradhapura": ("anuradhapura", "Anuradhapura Market"),
    "badulla": ("badulla", "Badulla Market"),
    "bandarawela": ("badulla", "Badulla Market"),
    "ratnapura": ("ratnapura", "Ratnapura Market"),
    "rathnapura": ("ratnapura", "Ratnapura Market"),
    "trincomalee": ("trincomalee", "Trincomalee Market"),
    "batticaloa": ("batticaloa", "Batticaloa Market"),
    "ampara": ("ampara", "Ampara Market"),
    "matale": ("matale", "Matale Market"),
    "polonnaruwa": ("polonnaruwa", "Polonnaruwa Market"),
    "puttalam": ("puttalam", "Puttalam Market"),
    "kilinochchi": ("kilinochchi", "Kilinochchi Market"),
    "mannar": ("mannar", "Mannar Market"),
    "vavuniya": ("vavuniya", "Vavuniya Market"),
    "hambantota": ("hambantota", "Hambantota Market"),
    "matara": ("matara", "Matara Market"),
    "monaragala": ("monaragala", "Monaragala Market"),
    "gampaha": ("gampaha", "Gampaha Market"),
    "kalutara": ("kalutara", "Kalutara Market"),
    "mullaitivu": ("mullaitivu", "Mullaitivu Market"),
    "mulaitivu": ("mullaitivu", "Mullaitivu Market"),
    "mullativu": ("mullaitivu", "Mullaitivu Market"),
    "nuwara eliya": ("nuwara-eliya", "Nuwara Eliya Market"),
    "national average": ("national-average", "Sri Lanka National Average"),
    "national": ("national-average", "Sri Lanka National Average"),
}

# Canonical crop alias -> (cropId matching MongoDB crops collection, variety)
CROP_ALIASES: Dict[str, Tuple[str, Optional[str]]] = {
    "carrot": ("carrot-nuwaraeliya", None),
    "carrots": ("carrot-nuwaraeliya", None),
    "carrot (new kuroda)": ("carrot-nuwaraeliya", "New Kuroda"),
    "කැරට්": ("carrot-nuwaraeliya", None),
    "கேரட்": ("carrot-nuwaraeliya", None),
    "கரட்": ("carrot-nuwaraeliya", None),
    "beans": ("beans", "Green Beans"),
    "green beans": ("beans", "Green Beans"),
    "beans (butter)": ("beans", "Butter Beans"),
    "pole beans": ("beans", "Pole Beans"),
    "බෝංචි": ("beans", "Green Beans"),
    "பீன்ஸ்": ("beans", "Green Beans"),
    "cabbage": ("cabbage", None),
    "cabbages": ("cabbage", None),
    "ගෝවා": ("cabbage", None),
    "கோவா": ("cabbage", None),
    "leeks": ("leeks", None),
    "leek": ("leeks", None),
    "ලීක්ස්": ("leeks", None),
    "tomato": ("tomato", None),
    "tomatoes": ("tomato", None),
    "තක්කාලි": ("tomato", None),
    "தக்காளி": ("tomato", None),
    "potato": ("potato", "Local"),
    "potatoes": ("potato", "Local"),
    "potatoes (local)": ("potato", "Local"),
    "potatoes (imported)": ("potato", "Imported"),
    "අර්තාපල්": ("potato", None),
    "உருளைக்கிழங்கு": ("potato", None),
    "brinjal": ("brinjal", None),
    "brinjals": ("brinjal", None),
    "වම්බටු": ("brinjal", None),
    "pumpkin": ("pumpkin", None),
    "වට්ටක්කා": ("pumpkin", None),
    "green chilli": ("chilli", "Green"),
    "green chillies": ("chilli", "Green"),
    "chillies (green)": ("chilli", "Green"),
    "chillies (dry)": ("chilli", "Dry"),
    "chili (red, dry raw)": ("chilli", "Dry Red"),
    "chilli": ("chilli", "Green"),
    "chili": ("chilli", "Green"),
    "අමු මිරිස්": ("chilli", "Green"),
    "பச்சை மிளகாய்": ("chilli", "Green"),
    "red onion": ("red-onion", "Local"),
    "red onions": ("red-onion", "Local"),
    "onions (red)": ("red-onion", "Local"),
    "රතු ළූණු": ("red-onion", "Local"),
    "big onion": ("big-onion", None),
    "big onions": ("big-onion", None),
    "onions (big)": ("big-onion", None),
    "onions (imported)": ("big-onion", "Imported"),
    "onions": ("big-onion", None),
    "ලොකු ළූණු": ("big-onion", None),
    "rice (samba)": ("paddy-bg352", "Samba"),
    "samba": ("paddy-bg352", "Samba"),
    "samba rice": ("paddy-bg352", "Samba"),
    "rice (medium grain)": ("paddy-bg352", "Samba"),
    "සම්බා සහල්": ("paddy-bg352", "Samba"),
    "rice (nadu)": ("paddy-bg352", "Nadu"),
    "nadu": ("paddy-bg352", "Nadu"),
    "nadu rice": ("paddy-bg352", "Nadu"),
    "rice (red nadu)": ("paddy-bg352", "Red Nadu"),
    "rice (white nadu)": ("paddy-bg352", "White Nadu"),
    "rice (long grain)": ("paddy-bg352", "Nadu"),
    "නාඩු සහල්": ("paddy-bg352", "Nadu"),
    "rice (kekulu)": ("paddy-bg352", "Kekulu"),
    "rice (white)": ("paddy-bg352", "White Kekulu"),
    "rice (red)": ("paddy-bg352", "Red Kekulu"),
    "rice (medium grain, white)": ("paddy-bg352", "White"),
    "rice (medium grain, red)": ("paddy-bg352", "Red"),
    "rice fao": ("paddy-bg352", "FAO Composite"),
    "rice various": ("paddy-bg352", "Various Rice"),
    "maize": ("maize", None),
    "ඉරිඟු": ("maize", None),
    "green gram": ("green-gram", None),
    "beans (mung)": ("green-gram", "Mung"),
    "cowpea": ("cowpea", None),
    "pepper": ("pepper", None),
    "cinnamon": ("cinnamon", None),
}

# Unit string -> multiplier to Rs/kg (None if cannot convert unambiguously to Rs/kg)
UNIT_MULTIPLIERS: Dict[str, Optional[float]] = {
    "rs/kg": 1.0,
    "rs./kg": 1.0,
    "lkr/kg": 1.0,
    "rs/1kg": 1.0,
    "rs/1 kg": 1.0,
    "kg": 1.0,
    "1kg": 1.0,
    "1 kg": 1.0,
    "rs/500g": 2.0,
    "500g": 2.0,
    "500 g": 2.0,
    "rs/400g": 2.5,
    "rs/250g": 4.0,
    "250g": 4.0,
    "rs/100g": 10.0,
    "100g": 10.0,
    "rs/nut": None,
    "nut": None,
    "rs/dozen": None,
    "dozen": None,
    "rs/each": None,
    "each": None,
}


def resolve_market_alias(raw_market: str) -> Optional[Tuple[str, str]]:
    key = " ".join(raw_market.lower().strip().split())
    if key in MARKET_ALIASES:
        return MARKET_ALIASES[key]
    for alias, target in MARKET_ALIASES.items():
        if alias in key:
            return target
    return None


def resolve_crop_alias(raw_crop: str) -> Optional[Tuple[str, Optional[str]]]:
    key = " ".join(raw_crop.lower().strip().split())
    if key in CROP_ALIASES:
        return CROP_ALIASES[key]
    for alias, target in CROP_ALIASES.items():
        if alias == key or f"{alias} " in key or f"({alias})" in key or key.startswith(f"{alias}/"):
            return target
    return None


def normalize_unit_to_kg(raw_unit: str, raw_price: float) -> Tuple[Optional[float], str]:
    key = " ".join(raw_unit.lower().strip().split())
    mult = UNIT_MULTIPLIERS.get(key)
    if mult is None:
        return None, key
    return round(raw_price * mult, 2), "Rs/kg"


def seed_alias_tables(db: Database) -> Dict[str, int]:
    m_count = 0
    for alias, (mid, mname) in MARKET_ALIASES.items():
        db["marketaliases"].update_one(
            {"alias": alias},
            {"$set": {"marketId": mid, "marketName": mname, "sourceId": "cbsl_daily", "verified": True}},
            upsert=True,
        )
        m_count += 1

    c_count = 0
    for alias, (cid, variety) in CROP_ALIASES.items():
        db["cropaliases"].update_one(
            {"alias": alias},
            {
                "$set": {
                    "cropId": cid,
                    "variety": variety,
                    "unit": "Rs/kg",
                    "conversionFactorToKg": 1.0,
                    "sourceId": "cbsl_daily",
                    "verified": True,
                }
            },
            upsert=True,
        )
        c_count += 1
    return {"marketAliases": m_count, "cropAliases": c_count}
