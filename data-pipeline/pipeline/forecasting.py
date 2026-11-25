from __future__ import annotations

import warnings
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from statsmodels.tsa.statespace.sarimax import SARIMAX

MIN_MONTHLY_POINTS = 24
FORECAST_HORIZON_MONTHS = 3


def smape(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    denom = np.abs(y_true) + np.abs(y_pred)
    mask = denom > 0
    if not np.any(mask):
        return 0.0
    return float(np.mean(200.0 * np.abs(y_true[mask] - y_pred[mask]) / denom[mask]))


def _seasonal_naive_predict(train: np.ndarray, horizon: int) -> np.ndarray:
    if len(train) >= 12:
        preds = [float(train[-12 + (i % 12)]) for i in range(horizon)]
        return np.array(preds, dtype=float)
    return np.full(horizon, float(train[-1]), dtype=float)


def _ets_predict(train: np.ndarray, horizon: int) -> np.ndarray:
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        seasonal = "add" if len(train) >= 24 else None
        model = ExponentialSmoothing(
            train,
            trend="add",
            damped_trend=True,
            seasonal=seasonal,
            seasonal_periods=12 if seasonal else None,
        )
        fit = model.fit(optimized=True)
        return np.maximum(1.0, fit.forecast(horizon))


def _sarima_predict(train: np.ndarray, horizon: int) -> np.ndarray:
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        seasonal_order = (0, 1, 1, 12) if len(train) >= 36 else (0, 0, 0, 0)
        model = SARIMAX(
            train,
            order=(1, 1, 0),
            seasonal_order=seasonal_order,
            enforce_stationarity=False,
            enforce_invertibility=False,
        )
        fit = model.fit(disp=False)
        return np.maximum(1.0, fit.forecast(steps=horizon))


def _gbr_predict(train_df: pd.DataFrame, horizon: int) -> np.ndarray:
    values = train_df["price"].to_numpy(dtype=float)
    months = train_df["month"].to_numpy(dtype=int)
    rain = train_df["rain_anom"].to_numpy(dtype=float)

    rows_x, rows_y = [], []
    for i in range(12, len(values)):
        rows_x.append(
            [
                values[i - 1],
                values[i - 2],
                values[i - 12],
                float(np.mean(values[max(0, i - 3) : i])),
                np.sin(2 * np.pi * months[i] / 12.0),
                np.cos(2 * np.pi * months[i] / 12.0),
                rain[i],
            ]
        )
        rows_y.append(values[i])

    if len(rows_x) < 10:
        return _seasonal_naive_predict(values, horizon)

    reg = GradientBoostingRegressor(
        n_estimators=60, max_depth=2, learning_rate=0.08, random_state=42
    )
    reg.fit(np.array(rows_x), np.array(rows_y))

    history = list(values)
    last_month = int(months[-1])
    preds = []
    for step in range(1, horizon + 1):
        m = ((last_month - 1 + step) % 12) + 1
        feat = np.array(
            [
                [
                    history[-1],
                    history[-2],
                    history[-12] if len(history) >= 12 else history[-1],
                    float(np.mean(history[-3:])),
                    np.sin(2 * np.pi * m / 12.0),
                    np.cos(2 * np.pi * m / 12.0),
                    0.0,
                ]
            ]
        )
        yhat = max(1.0, float(reg.predict(feat)[0]))
        preds.append(yhat)
        history.append(yhat)
    return np.array(preds, dtype=float)


def forecast_monthly_series(
    series_df: pd.DataFrame,
    crop_id: str,
    market_id: str,
    price_type: str = "wholesale",
    horizon: int = FORECAST_HORIZON_MONTHS,
) -> dict[str, Any]:
    """
    Expects series_df with columns ['ym' (YYYY-MM Period/str), 'price'] plus optional 'rain_anom'.
    Enforces >= 24 monthly points, rolling-origin CV, baseline comparison, and residual intervals.
    """
    df = series_df.sort_values("ym").reset_index(drop=True).copy()
    if "rain_anom" not in df.columns:
        df["rain_anom"] = 0.0
    df["month"] = pd.to_datetime(df["ym"].astype(str) + "-01").dt.month

    n_obs = len(df)
    train_start = str(df["ym"].iloc[0]) if n_obs > 0 else "N/A"
    train_end = str(df["ym"].iloc[-1]) if n_obs > 0 else "N/A"

    if n_obs < MIN_MONTHLY_POINTS:
        return {
            "cropId": crop_id,
            "marketId": market_id,
            "priceType": price_type,
            "status": "not_enough_data",
            "method": "insufficient_data",
            "trainStart": train_start,
            "trainEnd": train_end,
            "nObservations": n_obs,
            "modelSmape": None,
            "baselineSmape": None,
            "beatsBaseline": False,
            "steps": [],
            "reason": f"Only {n_obs} monthly observations (< {MIN_MONTHLY_POINTS} required).",
        }

    values = df["price"].to_numpy(dtype=float)
    eval_splits = min(6, max(3, n_obs // 5))
    min_train = max(14, n_obs - eval_splits)

    candidates: dict[str, list[tuple[np.ndarray, np.ndarray]]] = {
        "seasonal_naive": [],
        "ets": [],
        "sarima": [],
        "gbr": [],
    }

    for cut in range(min_train, n_obs):
        tr = values[:cut]
        tr_df = df.iloc[:cut]
        actual = values[cut : min(cut + 1, n_obs)]
        candidates["seasonal_naive"].append((actual, _seasonal_naive_predict(tr, len(actual))))

        for name, fn in (
            ("ets", lambda: _ets_predict(tr, len(actual))),
            ("sarima", lambda: _sarima_predict(tr, len(actual))),
            ("gbr", lambda: _gbr_predict(tr_df, len(actual))),
        ):
            try:
                candidates[name].append((actual, fn()))
            except Exception:
                pass

    scores: dict[str, float] = {}
    residuals_by_method: dict[str, np.ndarray] = {}
    for name, pairs in candidates.items():
        if not pairs:
            continue
        y_t = np.concatenate([p[0] for p in pairs])
        y_p = np.concatenate([p[1] for p in pairs])
        scores[name] = round(smape(y_t, y_p), 2)
        residuals_by_method[name] = y_t - y_p

    baseline_smape = scores["seasonal_naive"]
    best_model = min(scores, key=lambda k: scores[k])
    beats_baseline = best_model != "seasonal_naive" and scores[best_model] < baseline_smape

    chosen_method = best_model if beats_baseline else "seasonal_naive"
    chosen_smape = scores[chosen_method]
    status = "ok" if beats_baseline else "fallback_baseline"

    if chosen_method == "ets":
        future_pts = _ets_predict(values, horizon)
    elif chosen_method == "sarima":
        future_pts = _sarima_predict(values, horizon)
    elif chosen_method == "gbr":
        future_pts = _gbr_predict(df, horizon)
    else:
        future_pts = _seasonal_naive_predict(values, horizon)

    res = residuals_by_method.get(chosen_method, np.array([0.0]))
    q10, q90 = min(0.0, float(np.quantile(res, 0.10))), max(0.0, float(np.quantile(res, 0.90)))
    q025, q975 = min(q10, float(np.quantile(res, 0.025))), max(q90, float(np.quantile(res, 0.975)))

    last_period = pd.Period(train_end, freq="M")
    steps = []
    for i in range(horizon):
        pt = round(float(future_pts[i]), 2)
        scale = float(np.sqrt(i + 1))
        l80 = round(float(max(1.0, min(pt, pt + q10 * scale))), 2)
        u80 = round(float(max(pt, pt + q90 * scale)), 2)
        l95 = round(float(max(1.0, min(l80, pt + q025 * scale))), 2)
        u95 = round(float(max(u80, pt + q975 * scale)), 2)
        steps.append(
            {
                "horizonStep": i + 1,
                "targetDate": str(last_period + (i + 1)),
                "pointForecastLKR": pt,
                "lower80": l80,
                "upper80": u80,
                "lower95": l95,
                "upper95": u95,
            }
        )

    return {
        "cropId": crop_id,
        "marketId": market_id,
        "priceType": price_type,
        "status": status,
        "method": chosen_method,
        "trainStart": train_start,
        "trainEnd": train_end,
        "nObservations": n_obs,
        "modelSmape": chosen_smape,
        "baselineSmape": baseline_smape,
        "beatsBaseline": beats_baseline,
        "candidateScores": scores,
        "steps": steps,
    }
