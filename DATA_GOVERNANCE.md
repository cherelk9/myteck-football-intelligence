# Data governance and model safety

## Source-of-truth rules

Every imported observation must retain, where available:

- provider and provider record identifier;
- canonical match, competition, team and player identifiers;
- event/statistic name and normalized value;
- period and event timestamp;
- provider publication/observation timestamp and ingestion timestamp;
- verification and data-quality status.

Never silently merge conflicting observations. Preserve source records and record the reconciliation decision.

## Missing data

Missing, unavailable, not covered and not applicable are different states. Do not replace unknown injuries, weather, pitch conditions, player mentality or statistics with fabricated values.

## Temporal integrity

For a match kicking off at time T, every feature used for a pre-match prediction must have been available before T. Post-match statistics, final lineups not yet published, and later injury updates must not leak into historical training rows.

## Mentality and psychology

The system cannot directly observe a team's private mental state. It may estimate measurable proxies such as recent performance trends, recovery after conceding, performance after losses, coaching changes and schedule pressure. Such features must be labeled as estimates and tested for incremental predictive value.

## Coverage

Coverage is tracked per provider, country, competition, season, age category, event family and period. A competition is not considered fully covered merely because fixtures and final scores exist.

## Model promotion

A candidate must be compared with a baseline on chronological holdouts. Evaluate probability quality (log loss, multiclass Brier score and calibration), event-count errors (MAE/RMSE), and performance by competition and coverage segment. Do not promote a model solely because accuracy increased on one split.

## Odds

Odds are optional external observations, never invented. Store bookmaker, market, selection, decimal price, timestamp and freshness. Do not mix stale and current prices.
