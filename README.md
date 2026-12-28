# Myteck Football Intelligence

An independent, football-only machine-learning research and prediction project.

## Product scope

The first release focuses on two public application areas:

- **Statistics**: team, player, competition and match statistics.
- **AI predictions**: match outcomes and match events, including goals, corners, shots, cards and period-specific events.

The system is built around our own reproducible datasets, trained models, chronological evaluation, calibration and prediction history. Data providers are sources of observations, not the decision-making brain.

## Engineering principles

1. Never fabricate missing statistics, odds, injuries, lineups or weather observations.
2. Preserve provider provenance, observation time and data coverage.
3. Prevent temporal leakage: a prediction may only use information available before kickoff.
4. Evaluate with chronological holdouts and walk-forward validation.
5. Publish a model only after it passes documented quality gates.
6. Keep model training separate from public application reads.
7. Use cached, precomputed public snapshots to reduce Render resource consumption and database traffic.
8. Keep secrets out of Git and never commit API keys or service-account files.
9. Support all available football levels and regions, including youth and lower divisions, while displaying actual data coverage.
10. Track resource usage, batch writes, deduplicate ingestion, and pause nonessential jobs before approaching free-tier limits.

## Initial event families

- Match result: home win, draw, away win.
- Goals: totals, team goals, half-time and second-half goals, score distributions.
- Corners: match totals, team totals and period totals.
- Shots: total shots, shots on target, blocked shots and period splits.
- Discipline: yellow/red cards, fouls and offsides.
- Possession and passing: only where providers supply reliable observations.
- Player events: goals, shots, cards and assists, only where player-level data exists.

## Repository layout

- `src/myteck_football/`: application and ML packages.
- `data/`: dataset contracts and data governance documentation; raw datasets are not committed.
- `configs/`: non-secret project configuration.
- `tests/`: automated tests.
- `.github/workflows/`: quality checks and later scheduled pipelines.
- `scripts/monitor_render.py`: low-noise HTTP health monitor for a deployed Render service.

## Local development

Python 3.11 or newer is recommended.

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
pytest
```

## Current status

This repository currently contains the engineering foundation and event taxonomy. No model is yet certified for production, no live predictions are claimed, and no external provider credentials are stored here.

The Render project has been created, but a dedicated application service and live health URL have not yet been provisioned. See [Render monitoring](docs/RENDER_MONITORING.md), [DATA_GOVERNANCE.md](DATA_GOVERNANCE.md), and [docs/ROADMAP.md](docs/ROADMAP.md).
