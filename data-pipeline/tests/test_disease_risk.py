from pipeline.disease_risk import CITED_DISEASE_RULES, score_rule_against_weather


def test_unverified_rule_excluded_unless_admin_opted_in() -> None:
    bph = next(r for r in CITED_DISEASE_RULES if not r["verified"])
    forecast = [{"tempMaxC": 27.0, "humidityPct": 88.0, "rainfallMm": 15.0} for _ in range(5)]
    assert score_rule_against_weather(bph, forecast) is None

    opted_in = {**bph, "adminOptIn": True}
    scored = score_rule_against_weather(opted_in, forecast)
    assert scored is not None
    assert scored["verified"] is False


def test_potato_late_blight_scores_high_in_cool_wet_weather() -> None:
    rule = next(r for r in CITED_DISEASE_RULES if r["id"] == "rule-potato-late-blight")
    wet_cool_days = [
        {"tempMaxC": 19.0, "humidityPct": 92.0, "rainfallMm": 14.0},
        {"tempMaxC": 18.5, "humidityPct": 90.0, "rainfallMm": 11.0},
        {"tempMaxC": 20.0, "humidityPct": 89.0, "rainfallMm": 9.0},
        {"tempMaxC": 20.0, "humidityPct": 86.0, "rainfallMm": 4.0},
        {"tempMaxC": 21.0, "humidityPct": 85.0, "rainfallMm": 2.0},
    ]
    res = score_rule_against_weather(rule, wet_cool_days)
    assert res is not None
    assert res["riskLevel"] == "High"
    assert res["riskScore"] >= 70
    assert res["validationStatus"] == "rule-based, not statistically validated"
