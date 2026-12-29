import pandas as pd

from scripts.train_football_models import build_pre_match_features


def test_features_use_only_matches_before_current_kickoff():
    frame = pd.DataFrame([
        {"league": "test", "kickoff_utc": "2024-01-01T12:00:00Z", "home_team": "A", "away_team": "B", "home_goals": 7, "away_goals": 0, "result": "H"},
        {"league": "test", "kickoff_utc": "2024-01-08T12:00:00Z", "home_team": "A", "away_team": "C", "home_goals": 1, "away_goals": 1, "result": "D"},
    ])
    features, target, _ = build_pre_match_features(frame)
    assert features.loc[0, "home_played"] == 0
    assert features.loc[0, "home_gf5"] == 0
    assert features.loc[1, "home_played"] == 1
    assert features.loc[1, "home_gf5"] == 7
    assert target.tolist() == [0, 1]
