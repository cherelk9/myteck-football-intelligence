# Football data provider and notification pipeline

## Primary provider
The first live connector uses API-Football (API-Sports), free tier:
- 100 requests per day, with rate limits also applying per minute.
- Fixtures, events, statistics, lineups and standings endpoints are available on the API, but season/competition coverage is plan-dependent.
- Create a free account at https://www.api-football.com/ and store the API key only as the Render service environment variable APISPORTS_KEY.
- Never expose the key in browser code, Git, logs, or public JSON.

## Quota strategy
- Upcoming fixtures are fetched in one request using next=50.
- Server process cache is 20 minutes; the client refreshes every 30 minutes while the page is open.
- Do not add per-match polling loops. Use batch endpoints, provider remaining-quota headers, and stop refreshes after provider quota errors.
- Render Free may sleep and its in-memory cache resets on restart; the provider key is not persisted in the application filesystem.

## Current implementation boundary
- The API route and UI feed are wired, but the live feed remains disabled until APISPORTS_KEY is set on Render.
- The first pass displays scheduled fixtures and sends local in-app/browser notifications for newly observed fixtures while the PWA is open.
- Match-event and player statistics need targeted endpoints and coverage checks. Never assume that every competition provides corners, shots, cards, player metrics or half-time splits.
- Ticket generation is deliberately not enabled from fixture names alone. It needs verified historical features and a validated model output.

## Push notifications
iOS web push requires the app to be installed on the Home Screen (iOS/iPadOS 16.4+) and opened from that icon. Full background push additionally requires VAPID keys, server-side subscription registration, durable subscription storage and a sender process. The current implementation sends browser notifications from foreground polling; it does not yet promise delivery while the app is closed.
