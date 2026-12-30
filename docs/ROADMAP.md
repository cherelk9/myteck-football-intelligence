# Engineering roadmap

## Active delivery priorities

1. **Prediction integrity:** strengthen 1X2, goals and BTTS estimates and preserve the six ticket
   categories. Add provenance, model versioning, probability calibration and chronological
   evaluation. Elo remains a fallback; no candidate model is promoted automatically.
2. **Event coverage:** expose only markets supported by real observations. Publish coverage and
   missingness by competition/season; refuse to invent probabilities for unavailable markets.
3. **Results and Bilan:** move from a browser-only ledger toward an idempotent durable ledger, while
   preserving existing local records. Settle only against verified results and report ROI only when
   real odds and stakes are known.
4. **Laboratory:** keep scenario simulation separate from research training. Enforce pre-kickoff
   feature construction, chronological splits, baseline comparison and review-only artifacts.
5. **Notifications:** retain local/browser fallback; implement server push only with subscription
   storage, expiry/unsubscribe handling, VAPID configuration and a deduplicated delivery worker.
6. **Real bookmaker odds:** add API-Football behind the `APISPORTS_KEY` Render secret, with a
   persistent daily request budget, provider fixture IDs, timestamped price history and explicit
   stale/unavailable states. Existing CSV prices are historical fallback, never live prices.

See [FEATURE_HARDENING.md](./FEATURE_HARDENING.md) for the implementation contract and release gates.

## Resource guardrails

- Separate user-facing reads from collection, training and settlement jobs.
- Batch provider calls; persist usage counters and enforce quotas before requests.
- Cache precomputed snapshots; never trigger expensive collection on scroll or page render.
- Deduplicate writes and make settlement idempotent.
- Skip non-essential background work before free quotas are exhausted.
- Never assume free tiers provide unlimited compute, storage or bandwidth.
