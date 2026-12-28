# Football data provider and notification pipeline

## Free keyless fixture source
The upcoming calendar now uses the public open-matchday CSV repository:
- No API key, signup, or account is required.
- The integration currently checks 18 competitions: major European leagues and cups, plus Nigeria, Ghana, South Africa, Morocco, Algeria and Egypt.
- Files are refreshed by the source repository daily. Our server caches the merged calendar for 30 minutes and limits concurrent downloads to six.
- Match kick-off times use the source's fixed UTC+1 convention. When a time is missing, the UI displays the date only.
- The source does not currently list a Cameroon league. It must not be presented as complete worldwide coverage.

## Data rights and attribution
open-matchday's disclaimer grants informational, non-commercial use and requires public attribution. It disallows selling or sublicensing the dataset and warns that upstream provider terms also apply. This integration is therefore limited to informational, non-commercial use. Recheck the source's current terms before any monetization, paid access, or commercial redistribution:
- https://github.com/oladeeayo/open-matchday
- https://github.com/oladeeayo/open-matchday/blob/master/DISCLAIMER.md

## Other free sources
SportScore publishes a no-key REST API for live/recent football matches, match detail, team fixtures and standings. It requires a visible “Powered by SportScore” link and documents an approximate 10,000 requests/day/IP free allowance. The application now queries its live/recent match endpoint as a secondary source. It only displays active matches when the provider's own update timestamp is no more than 15 minutes old; stale or failed responses are discarded without breaking the fixture calendar:
- https://sportscore.com/developers/
- https://sportscore.com/developers/football-api/

## Quota and resilience
- No API key or user configuration is required for the current fixture calendar.
- Up to 18 CSV sources are fetched with concurrency capped at six; failed competitions are skipped rather than breaking the full feed.
- Server memory and Next.js fetch caching are used; Render Free may sleep and clear process memory on restart.
- The app must not add per-match polling loops or frequent refreshes. Keep the 30-minute client refresh and 30-minute source cache.
- The open dataset is updated daily, so requesting it every minute provides no freshness benefit.

## Model and ticket boundary
- The fixture calendar is now independent of API-Football and does not require APISPORTS_KEY.
- Fixture names and kick-off times alone are not training features. No probability, scoreline, odds, injuries, or statistics may be fabricated.
- Match-event, team-history and player statistics still need a separately validated ingestion pipeline and coverage checks.
- Ticket generation stays disabled until enough verified historical features exist and the models pass temporal validation and calibration.

## Notifications
The first pass detects newly observed fixtures and dispatches in-app/browser notifications while the PWA is open. It does not promise delivery while the app is closed. Background iOS web push still needs VAPID configuration, subscription registration, durable storage and a sender process.

## Automatic analysis endpoint (first operational baseline)
The application also reads the same 18 configured competitions' 2026/27 results and upcoming fixtures:
- Endpoint: `/api/football/intelligence`.
- It derives team W/D/L, goals for/against, last-five form, Elo, and per-match shots, shots on target, corners and cards only where those source fields are populated.
- Upcoming match estimates use a transparent Elo + Poisson baseline and team/league scoring rates. Matches are skipped unless both teams have at least two recorded results.
- It creates five informational ticket groups (prudent, balanced, draws, mixed, goals) from those estimates. These are not bookmaker coupons with guaranteed odds; bookmaker odds are attached from the source's odds_fixtures CSV where that file exists; coupons show a combined decimal price only when every selection has a real source price. Missing prices stay unavailable.
- The result is cached in process memory for 30 minutes. The source files are daily updated; do not poll more often than necessary.
- Missing statistics are kept null/unknown rather than coerced to zero.
- The baseline is not a trained CatBoost model, has not passed walk-forward validation, and must not be described as certified or reliable betting advice.
- The current feed is limited to the 18 explicitly configured competitions; it is not a full 147-league or Cameroon-wide feed.

## User-facing notifications
The browser dashboard now emits an in-app notification when the generated ticket signature changes. Browser notifications require permission and the PWA to be open/active for polling. True closed-app push is not yet configured; it needs a VAPID key pair, persistent subscription storage and a scheduled sender.
