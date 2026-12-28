"""Validated, provider-neutral contracts for football observations."""

from dataclasses import dataclass
from datetime import datetime
from typing import Any

from myteck_football.events import MatchPeriod


def _require_text(name: str, value: str) -> None:
    if not value or not value.strip():
        raise ValueError(f"{name} must be a non-empty string")


@dataclass(frozen=True, slots=True)
class EventObservation:
    """One observed match event, retaining source and temporal provenance."""

    match_id: str
    event_type: str
    source: str
    observed_at: datetime
    period: MatchPeriod = MatchPeriod.UNKNOWN
    team_id: str | None = None
    player_id: str | None = None
    minute: int | None = None
    second: int | None = None
    value: float | str | None = None
    provider_event_id: str | None = None
    verified: bool = False
    metadata: dict[str, Any] | None = None

    def __post_init__(self) -> None:
        for name in ("match_id", "event_type", "source"):
            _require_text(name, getattr(self, name))
        if self.minute is not None and self.minute < 0:
            raise ValueError("minute cannot be negative")
        if self.second is not None and not 0 <= self.second <= 59:
            raise ValueError("second must be between 0 and 59")
        if self.observed_at.tzinfo is None:
            raise ValueError("observed_at must be timezone-aware")


@dataclass(frozen=True, slots=True)
class CoverageRecord:
    """Describes what a provider actually covers for a competition segment."""

    provider: str
    competition_id: str
    season: str
    event_family: str
    available: bool
    checked_at: datetime
    notes: str = ""

    def __post_init__(self) -> None:
        for name in ("provider", "competition_id", "season", "event_family"):
            _require_text(name, getattr(self, name))
        if self.checked_at.tzinfo is None:
            raise ValueError("checked_at must be timezone-aware")
