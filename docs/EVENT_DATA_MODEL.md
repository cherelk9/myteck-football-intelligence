# Canonical event data model

## Observation versus prediction

An observation is a fact reported by a source (for example, a corner recorded in minute 23). A prediction is a model output created before the match. These must never share the same table or be confused in the user interface.

## Event observation

The initial Python contract records:

- canonical match ID;
- normalized event type;
- source/provider;
- timezone-aware observation timestamp;
- match period;
- team and player identifiers when known;
- minute and second when supplied;
- value and provider event ID;
- verification flag and additional source metadata.

## Coverage registry

Coverage is recorded by provider, competition, season and event family. This is essential because a provider may supply full-time scores but not corners, lineups or half-time statistics for the same competition.

## Future storage design

Large raw datasets and training matrices should not be stored as individual Firestore documents. Keep immutable dataset snapshots in a suitable file/object store when available, and use Firebase for compact metadata and precomputed public snapshots. The final storage choice must be tested against free-tier quotas and data licensing.
