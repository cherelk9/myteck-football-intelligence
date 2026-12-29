# Myteck Football — model training and promotion policy

## Current production boundary

The application currently serves an Elo + Poisson statistical baseline. It is not a trained CatBoost model and has no certified walk-forward validation. Do not describe its probabilities as calibrated or its tickets as safe.

## Training dataset

The research workflow uses the public `ddevetak/football-results-dataset`:
- 76,805 completed matches;
- 92 leagues across 42 countries;
- three completed seasons, 2023–2026;
- CC BY 4.0, with attribution preserved in every artifact.

The dataset contains results, half-time scores and goal timing, but not xG, lineups, player injuries or odds. The training script therefore uses only features that can be reconstructed before kickoff: rolling goals/form, Elo, rest days, league goal baselines and head-to-head history. Each row is created before the current match result updates team state.

## Models to evaluate

1. CatBoost multiclass 1X2 model.
2. Separate CatBoost draw classifier.
3. Current Elo + Poisson baseline retained as a benchmark.
4. Dixon–Coles goal model as the next baseline to compare, league by league.

## Validation gate

- Chronological 70/15/15 train/validation/test split.
- Compare log loss, multiclass Brier score, accuracy and 10-bin calibration error against a prior-probability baseline.
- Keep the final test period untouched during tuning.
- Review performance by league and season; pooled accuracy is not enough.
- No automatic production promotion. A model must beat the baseline on held-out data, be calibrated, and have stable coverage before app integration.

## Missing data needed for a stronger second generation

- reliable xG/xGA and shot-quality histories;
- player availability, confirmed lineups and substitutions;
- rest/travel/congestion and venue/weather context;
- bookmaker consensus snapshots with timestamps (only as a benchmark feature, never as the sole prediction);
- more historical seasons for competitions outside the current top coverage.

## Quota and runtime isolation

Training runs only manually or when the training pipeline changes on the main branch. It does not run inside the app request path, does not read/write D1 or Neon, and does not consume Myteck Sport user-facing database quotas. The workflow stores research artifacts for 30 days and does not deploy them automatically.
