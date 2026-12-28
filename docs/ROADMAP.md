# Engineering roadmap

## Phase 1 — Data and event foundation
- Define canonical entities and event taxonomy.
- Build provider adapters with request budgets and retries.
- Normalize fixtures, results, events and team/player statistics.
- Measure coverage and missingness by competition and season.
- Build reproducible historical dataset snapshots.

## Phase 2 — Baselines and first event models
- Establish leakage-safe chronological splits.
- Build transparent baselines for 1X2, goals and corners.
- Compare statistical and tree-based candidates.
- Calibrate probabilities and quantify uncertainty.
- Record experiment metadata and artifacts.

## Phase 3 — Expanded event intelligence
- Add shots, cards, fouls, possession and player events where data supports them.
- Add half-level and time-bin targets where event timestamps exist.
- Test contextual features such as weather, availability and rest only when historical timestamps are reliable.

## Phase 4 — Daily prediction and settlement
- Collect upcoming fixtures and fresh observations within provider budgets.
- Generate pre-match predictions once per relevant data/model update.
- Settle predictions against verified results.
- Monitor calibration, coverage drift and model degradation.

## Phase 5 — Public application
- Publish precomputed JSON snapshots.
- Build the mobile-first PWA with Statistics and AI Predictions.
- Use Firebase for distribution/storage, not model training.
- Cache public data locally and minimize database reads/writes.

## Resource guardrails
- Persist API usage counters and enforce per-provider daily limits.
- Batch requests and avoid polling on every page visit.
- Skip non-essential jobs before free quotas are exhausted.
- Never assume free tiers provide unlimited compute, storage or bandwidth.
