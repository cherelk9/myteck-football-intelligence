# Local models and offline application

## Current executable baseline
- Elo: expected home/away strength with a 55-point home advantage.
- Independent Poisson goal model: expected goals, 1X2 contribution, over/under 2.5 and both teams to score.
- Blended 1X2: 65% Elo strength signal and 35% Poisson scoreline signal.
- User-entered ratings and per-match goal averages are inputs, not verified historical facts.

## Local persistence
The PWA uses browser IndexedDB (not SQLite) for saved analyses. Data remains on the current browser/device and is not synchronized to Render. Clearing Safari website data or removing the browser's local storage can remove it. IndexedDB is used because it is available to iOS Safari PWA without a separate SQLite WASM/OPFS dependency.

## Important model boundary
No historical match dataset or trained CatBoost artifact was present in the repository when this baseline was added. Therefore this release does not claim to train CatBoost or publish certified predictions. CatBoost and event-specific models require governed historical data, chronological training/validation, calibration and stored model artifacts before promotion.

## PWA installation
On iPhone, open the site in Safari, tap Share, select Add to Home Screen, then Add. The service worker caches the app shell and same-origin static assets after they have been visited online. Offline functionality depends on having opened the app while connected at least once.
