import numpy as np
import pandas as pd

from pipeline.forecasting import MIN_MONTHLY_POINTS, forecast_monthly_series


def test_forecast_refuses_short_series() -> None:
    periods = pd.period_range("2024-01", periods=MIN_MONTHLY_POINTS - 1, freq="M")
    df = pd.DataFrame({"ym": periods, "price": np.linspace(150.0, 210.0, len(periods))})
    res = forecast_monthly_series(df, "carrot-nuwaraeliya", "dambulla")
    assert res["status"] == "not_enough_data"
    assert res["steps"] == []


def test_forecast_produces_intervals_and_respects_baseline_rule() -> None:
    periods = pd.period_range("2021-01", periods=48, freq="M")
    t = np.arange(len(periods))
    seasonal = 200.0 + 35.0 * np.sin(2 * np.pi * t / 12.0) + 0.8 * t
    df = pd.DataFrame({"ym": periods, "price": seasonal})
    res = forecast_monthly_series(df, "carrot-nuwaraeliya", "dambulla", horizon=3)
    assert res["status"] in ("ok", "fallback_baseline")
    assert len(res["steps"]) == 3
    for step in res["steps"]:
        assert step["lower95"] <= step["lower80"] <= step["pointForecastLKR"] <= step["upper80"] <= step["upper95"]
    if res["status"] == "fallback_baseline":
        assert res["method"] == "seasonal_naive"
        assert res["beatsBaseline"] is False
    else:
        assert res["modelSmape"] < res["baselineSmape"]
        assert res["beatsBaseline"] is True
