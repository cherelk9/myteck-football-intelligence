# Feature hardening plan

This document is the implementation contract for the next Myteck Football Intelligence iterations.
It deliberately separates features that can work with the current public historical dataset from
features that require a provider credential or durable server-side storage.

## Current constraints verified in the repository

- The production prediction baseline is Elo + Poisson. Research CatBoost training exists in
  `src/myteck_football/training.py`, but its artifacts are explicitly research-only and are not
  promoted to production.
- The event laboratory estimates only markets for which the loaded historical observations
  provide usable samples. Unsupported markets must remain unavailable; never fabricate a
  probability to fill a card.
- The results endpoint reads the historical provider feed. The ticket ledger and celebration
  state are stored in browser localStorage, so they do not synchronize across devices.
- The service worker can display a received push event, but there is no complete server-side
  subscription registry and delivery worker yet. Local/browser notifications are not equivalent
  to guaranteed push delivery.
- The existing public CSV odds source is historical/periodic data, not a verified live bookmaker
  feed. The application must expose source and freshness metadata.

## Delivery sequence

### 1. Prediction integrity
- Keep the six ticket categories: Grandes affiches, Prudent, Équilibré, Match nul, Mixte and Buts.
- Give each pick a stable fixture/market identifier, model version, generation timestamp, source
  timestamp and probability.
- Keep 1X2, goals and BTTS as separate markets; add calibration and sample coverage metadata.
- Do not call a pick safe or high-confidence until walk-forward evaluation and calibration support
  that wording.
- Keep Elo as a transparent fallback; compare any candidate model against the current baseline
  before promotion.

### 2. Event market coverage
- Maintain a market capability matrix by competition, season, provider and observation type.
- A market is calculable only when its underlying historical sample is present and sufficiently
  complete. Missing first-half, player or advanced event data must produce an explicit unavailable
  status.
- Add market-specific validation and out-of-time evaluation before exposing a new event estimate.

### 3. Results and ticket ledger
- Introduce a durable server-side prediction/ticket ledger only after a storage provider and schema
  are selected. Preserve existing local records during migration.
- Use idempotent writes keyed by ticket, fixture and market; reconcile local pending records without
  duplicates.
- Settle only from verified final scores and verified event statistics. Keep unknown markets pending.
- Track settled count, wins, losses, void/pending, hit rate, profit/return only when the actual odds
  and stake are known, and breakdowns by ticket category/model version.
- Do not infer historical odds or profit from current prices.

### 4. Research laboratory
- Separate scenario simulation from model training in both UI and API.
- Keep chronological train/validation/test splits; features for a match must use only information
  available before kickoff.
- Report baseline comparison, accuracy, log loss, Brier score, calibration error, sample size,
  date windows and per-competition coverage.
- Store experiment artifacts as review-only. Never promote a model automatically.

### 5. Notifications
- Preserve the current service-worker notification display and local notification fallback.
- Add push only after a server-side subscription store, subscription expiry handling, unsubscribe
  path, VAPID secret configuration and a delivery worker exist.
- Deduplicate by event ID and respect user preferences. Push delivery is best-effort, not guaranteed.
- Do not poll high-cost data feeds from the browser or increase provider/database quotas for alerts.

### 6. Real bookmaker odds
- API-Football is the planned first provider. The secret must be configured in Render environment
  variables as `APISPORTS_KEY`; never commit it or paste it into chat.
- The free allowance is limited. Enforce a persistent daily request budget before any provider call,
  batch fixture discovery, cache by fixture/market/bookmaker and avoid requests from page renders.
- Resolve fixtures with provider IDs and normalized team names; do not rely on fuzzy name matching
  alone when storing prices.
- Persist bookmaker, market, selection, decimal price, provider fixture ID, observed timestamp and
  retrieval timestamp.
- Label prices as fresh, stale, historical or unavailable. CSV prices remain a fallback only and
  must never be presented as live.
- A missing API key means the API adapter stays disabled and the UI explains how to configure it.

## Release gates

- No production deployment directly from an experimental branch.
- Run web typecheck/lint/build and Python tests before merge.
- Test provider timeout, quota exhaustion, missing API key, stale odds, duplicate settlement,
  offline local history and push unsubscribe.
- Keep current application features and local records intact during each migration.
