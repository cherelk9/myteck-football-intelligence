"""Train research-only football models from a chronological, openly licensed results dataset.

This pipeline never reads a match's own result into its pre-match features. It trains
separate 1X2 and draw classifiers, evaluates on a strictly later time window, and
exports artifacts for review. It does not automatically promote a model into the app.
"""
from __future__ import annotations

import argparse
import json
from collections import defaultdict, deque
from itertools import pairwise
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.metrics import accuracy_score, log_loss

DATA_URL = (
    "https://raw.githubusercontent.com/ddevetak/football-results-dataset/"
    "main/football_results.csv"
)
DATA_LICENSE = "CC BY 4.0"
ATTRIBUTION = "ddevetak/football-results-dataset — 76,805 matches, 92 leagues, 2023–2026"
FEATURES = [
    "home_elo", "away_elo", "elo_diff", "elo_expected_home",
    "home_played", "away_played",
    "home_gf5", "home_ga5", "away_gf5", "away_ga5",
    "home_gf10", "home_ga10", "away_gf10", "away_ga10",
    "home_points5", "away_points5",
    "home_win_rate10", "away_win_rate10",
    "home_rest_days", "away_rest_days",
    "league_home_goals_avg", "league_away_goals_avg",
    "h2h_home_points5", "h2h_matches5",
]


def _team_state() -> dict[str, Any]:
    return {
        "elo": 1500.0,
        "gf": deque(maxlen=10),
        "ga": deque(maxlen=10),
        "points": deque(maxlen=10),
        "wins": deque(maxlen=10),
        "dates": deque(maxlen=10),
        "played": 0,
    }


def _mean(values: deque[float] | list[float]) -> float:
    return float(np.mean(values)) if values else 0.0


def build_pre_match_features(matches: pd.DataFrame) -> tuple[pd.DataFrame, np.ndarray, pd.Series]:
    """Build strictly pre-kickoff features, then update state with the observed result."""
    required = {
        "league", "kickoff_utc", "home_team", "away_team",
        "home_goals", "away_goals", "result",
    }
    missing = required.difference(matches.columns)
    if missing:
        raise ValueError(f"Dataset missing required columns: {sorted(missing)}")

    data = matches.copy()
    data["kickoff_utc"] = pd.to_datetime(data["kickoff_utc"], utc=True, errors="coerce")
    data["home_goals"] = pd.to_numeric(data["home_goals"], errors="coerce")
    data["away_goals"] = pd.to_numeric(data["away_goals"], errors="coerce")
    data = data.dropna(subset=list(required)).copy()
    data = data[data["result"].isin(["H", "D", "A"])]
    data = data.sort_values(["kickoff_utc", "league", "home_team", "away_team"])
    if data.empty:
        raise ValueError("No valid completed matches were found.")

    teams: dict[tuple[str, str], dict[str, Any]] = defaultdict(_team_state)
    leagues: dict[str, dict[str, Any]] = defaultdict(
        lambda: {"home_goals": deque(maxlen=500), "away_goals": deque(maxlen=500)}
    )
    h2h: dict[tuple[str, str, str], deque[float]] = defaultdict(lambda: deque(maxlen=5))
    feature_rows: list[dict[str, float]] = []
    targets: list[int] = []
    dates: list[pd.Timestamp] = []

    for row in data.itertuples(index=False):
        league = str(row.league)
        home_name, away_name = str(row.home_team), str(row.away_team)
        home = teams[(league, home_name)]
        away = teams[(league, away_name)]
        league_state = leagues[league]
        date = row.kickoff_utc

        elo_expected = 1.0 / (1.0 + 10.0 ** (-((home["elo"] + 55.0) - away["elo"]) / 400.0))
        previous_h2h = h2h[(league, home_name, away_name)]
        last_home_date = home["dates"][-1] if home["dates"] else None
        last_away_date = away["dates"][-1] if away["dates"] else None
        rest_home = min(30.0, max(0.0, (date - last_home_date).total_seconds() / 86400.0)) if last_home_date else 7.0
        rest_away = min(30.0, max(0.0, (date - last_away_date).total_seconds() / 86400.0)) if last_away_date else 7.0

        feature_rows.append({
            "home_elo": home["elo"],
            "away_elo": away["elo"],
            "elo_diff": home["elo"] - away["elo"],
            "elo_expected_home": elo_expected,
            "home_played": float(home["played"]),
            "away_played": float(away["played"]),
            "home_gf5": _mean(list(home["gf"])[-5:]),
            "home_ga5": _mean(list(home["ga"])[-5:]),
            "away_gf5": _mean(list(away["gf"])[-5:]),
            "away_ga5": _mean(list(away["ga"])[-5:]),
            "home_gf10": _mean(home["gf"]),
            "home_ga10": _mean(home["ga"]),
            "away_gf10": _mean(away["gf"]),
            "away_ga10": _mean(away["ga"]),
            "home_points5": _mean(list(home["points"])[-5:]),
            "away_points5": _mean(list(away["points"])[-5:]),
            "home_win_rate10": _mean(home["wins"]),
            "away_win_rate10": _mean(away["wins"]),
            "home_rest_days": rest_home,
            "away_rest_days": rest_away,
            "league_home_goals_avg": _mean(league_state["home_goals"]),
            "league_away_goals_avg": _mean(league_state["away_goals"]),
            "h2h_home_points5": _mean(previous_h2h),
            "h2h_matches5": float(len(previous_h2h)),
        })

        result = str(row.result)
        targets.append({"H": 0, "D": 1, "A": 2}[result])
        dates.append(date)

        # State changes only after the current match has been turned into a feature row.
        home_goals, away_goals = float(row.home_goals), float(row.away_goals)
        home_points = 3.0 if result == "H" else 1.0 if result == "D" else 0.0
        away_points = 3.0 if result == "A" else 1.0 if result == "D" else 0.0
        actual = 1.0 if result == "H" else 0.5 if result == "D" else 0.0
        delta = 24.0 * (actual - elo_expected)
        home["elo"] += delta
        away["elo"] -= delta

        home["gf"].append(home_goals)
        home["ga"].append(away_goals)
        home["points"].append(home_points)
        home["wins"].append(1.0 if result == "H" else 0.0)
        home["dates"].append(date)
        home["played"] += 1

        away["gf"].append(away_goals)
        away["ga"].append(home_goals)
        away["points"].append(away_points)
        away["wins"].append(1.0 if result == "A" else 0.0)
        away["dates"].append(date)
        away["played"] += 1

        league_state["home_goals"].append(home_goals)
        league_state["away_goals"].append(away_goals)
        h2h[(league, home_name, away_name)].append(home_points)
        h2h[(league, away_name, home_name)].append(away_points)

    return pd.DataFrame(feature_rows, columns=FEATURES), np.asarray(targets, dtype=int), pd.Series(dates)


def _multiclass_brier(y_true: np.ndarray, probabilities: np.ndarray) -> float:
    one_hot = np.eye(3)[y_true]
    return float(np.mean(np.sum((probabilities - one_hot) ** 2, axis=1)))


def _expected_calibration_error(y_true: np.ndarray, probabilities: np.ndarray, bins: int = 10) -> float:
    confidence = probabilities.max(axis=1)
    predicted = probabilities.argmax(axis=1)
    correct = (predicted == y_true).astype(float)
    edges = np.linspace(0.0, 1.0, bins + 1)
    error = 0.0
    for lower, upper in pairwise(edges):
        mask = (confidence >= lower) & (confidence < upper if upper < 1 else confidence <= upper)
        if mask.any():
            error += float(mask.mean()) * abs(float(correct[mask].mean()) - float(confidence[mask].mean()))
    return error


def train(output_dir: Path, minimum_rows: int = 20_000) -> dict[str, Any]:
    try:
        from catboost import CatBoostClassifier
    except ImportError as exc:
        raise RuntimeError('Install the optional dependency with: pip install -e ".[boosting]"') from exc

    output_dir.mkdir(parents=True, exist_ok=True)
    data = pd.read_csv(DATA_URL)
    features, target, dates = build_pre_match_features(data)
    if len(features) < minimum_rows:
        raise ValueError(f"Only {len(features)} usable rows; refusing to train below {minimum_rows}.")
    unique_dates = dates.drop_duplicates().sort_values().reset_index(drop=True)
    train_cut = unique_dates.iloc[int(len(unique_dates) * 0.70)]
    validation_cut = unique_dates.iloc[int(len(unique_dates) * 0.85)]
    train_mask = dates < train_cut
    validation_mask = (dates >= train_cut) & (dates < validation_cut)
    test_mask = dates >= validation_cut
    if min(int(train_mask.sum()), int(validation_mask.sum()), int(test_mask.sum())) < 100:
        raise ValueError("Chronological train/validation/test split is too small.")

    X_train, y_train = features.loc[train_mask], target[train_mask.to_numpy()]
    X_validation, y_validation = features.loc[validation_mask], target[validation_mask.to_numpy()]
    X_test, y_test = features.loc[test_mask], target[test_mask.to_numpy()]
    if len(np.unique(y_train)) != 3 or len(np.unique(y_validation)) != 3 or len(np.unique(y_test)) != 3:
        raise ValueError("A chronological split is missing one or more 1X2 outcome classes.")

    classifier = CatBoostClassifier(
        loss_function="MultiClass",
        eval_metric="MultiClass",
        iterations=700,
        depth=7,
        learning_rate=0.04,
        l2_leaf_reg=6,
        random_seed=42,
        verbose=False,
        thread_count=2,
        allow_writing_files=False,
    )
    classifier.fit(X_train, y_train, eval_set=(X_validation, y_validation), early_stopping_rounds=80)
    probabilities = classifier.predict_proba(X_test)
    prediction = probabilities.argmax(axis=1)

    baseline = DummyClassifier(strategy="prior")
    baseline.fit(X_train, y_train)
    baseline_probabilities = baseline.predict_proba(X_test)

    draw_model = CatBoostClassifier(
        loss_function="Logloss",
        eval_metric="Logloss",
        iterations=500,
        depth=6,
        learning_rate=0.04,
        l2_leaf_reg=6,
        random_seed=43,
        verbose=False,
        thread_count=2,
        allow_writing_files=False,
    )
    draw_model.fit((X_train), (y_train == 1).astype(int), eval_set=(X_validation, (y_validation == 1).astype(int)), early_stopping_rounds=60)
    draw_probabilities = draw_model.predict_proba(X_test)[:, 1]
    draw_truth = (y_test == 1).astype(int)

    classifier.save_model(str(output_dir / "catboost_1x2.cbm"))
    draw_model.save_model(str(output_dir / "catboost_draw.cbm"))
    report = {
        "status": "RESEARCH_ONLY_NOT_PROMOTED",
        "dataset": ATTRIBUTION,
        "license": DATA_LICENSE,
        "rows": len(features),
        "train_rows": int(train_mask.sum()),
        "validation_rows": int(validation_mask.sum()),
        "test_rows": int(test_mask.sum()),
        "train_end": str(train_cut),
        "validation_end": str(validation_cut),
        "test_start": str(validation_cut),
        "test_end": str(dates.max()),
        "features": FEATURES,
        "1x2": {
            "accuracy": float(accuracy_score(y_test, prediction)),
            "log_loss": float(log_loss(y_test, probabilities, labels=[0, 1, 2])),
            "brier": _multiclass_brier(y_test, probabilities),
            "ece_10_bins": _expected_calibration_error(y_test, probabilities),
            "prior_baseline_accuracy": float(accuracy_score(y_test, baseline_probabilities.argmax(axis=1))),
            "prior_baseline_log_loss": float(log_loss(y_test, baseline_probabilities, labels=[0, 1, 2])),
        },
        "draw": {
            "log_loss": float(log_loss(draw_truth, draw_probabilities, labels=[0, 1])),
            "brier": float(np.mean((draw_probabilities - draw_truth) ** 2)),
            "positive_rate": float(draw_truth.mean()),
        },
        "note": "Research evaluation only. Do not deploy unless it beats the baseline and passes calibration, per-league coverage and stability review.",
    }
    (output_dir / "metrics.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    (output_dir / "ATTRIBUTION.txt").write_text(
        f"Dataset: {ATTRIBUTION}\nLicense: {DATA_LICENSE}\nSource: {DATA_URL}\n",
        encoding="utf-8",
    )
    return report


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", default="model-artifacts")
    parser.add_argument("--minimum-rows", type=int, default=20_000)
    args = parser.parse_args()
    report = train(Path(args.output_dir), args.minimum_rows)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
