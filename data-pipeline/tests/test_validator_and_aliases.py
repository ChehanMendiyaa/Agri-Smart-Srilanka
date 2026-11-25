from pipeline.aliases import normalize_unit_to_kg, resolve_crop_alias, resolve_market_alias
from pipeline.validator import validate_price_row


def test_aliases_sinhala_tamil_english_and_units() -> None:
    assert resolve_crop_alias("කැරට්")[0] == "carrot-nuwaraeliya"
    assert resolve_crop_alias("பச்சை மிளகாய்")[0] == "chilli"
    assert resolve_crop_alias("Rice (Samba)")[0] == "paddy-bg352"
    assert resolve_market_alias("Dambulla DEC")[0] == "dambulla"
    assert resolve_market_alias("Colombo")[0] == "pettah"

    price, unit = normalize_unit_to_kg("Rs/500g", 140.0)
    assert price == 280.0 and unit == "Rs/kg"
    bad_price, _ = normalize_unit_to_kg("Rs/nut", 110.0)
    assert bad_price is None


def test_validator_quarantines_bad_units_unknowns_and_5x_outliers() -> None:
    medians = {"carrot-nuwaraeliya": 200.0}

    ok, norm, reason = validate_price_row(
        {
            "rawCrop": "Carrot",
            "rawMarket": "Dambulla",
            "unit": "Rs/500g",
            "priceType": "wholesale",
            "price": 110,
            "date": "2026-10-10",
        },
        recent_medians=medians,
    )
    assert ok and norm is not None and reason is None
    assert norm["priceLKRPerKg"] == 220.0

    # Non-convertible unit -> quarantine
    ok_u, _, reason_u = validate_price_row(
        {"rawCrop": "Carrot", "rawMarket": "Pettah", "unit": "Rs/dozen", "price": 200, "date": "2026-10-10"},
        recent_medians=medians,
    )
    assert not ok_u and "normalize" in (reason_u or "").lower()

    # > 5x outlier -> quarantine
    ok_out, _, reason_out = validate_price_row(
        {"rawCrop": "Carrot", "rawMarket": "Pettah", "unit": "Rs/kg", "price": 1500, "date": "2026-10-10"},
        recent_medians=medians,
    )
    assert not ok_out and "outside" in (reason_out or "").lower()

    # Unknown crop -> quarantine
    ok_unk, _, reason_unk = validate_price_row(
        {"rawCrop": "Dragon Fruit Imported", "rawMarket": "Pettah", "unit": "Rs/kg", "price": 500, "date": "2026-10-10"}
    )
    assert not ok_unk and "unknown crop" in (reason_unk or "").lower()
