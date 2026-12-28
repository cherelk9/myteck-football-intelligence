"""Provider adapter protocol and quota-aware request budget."""

from dataclasses import dataclass
from typing import Protocol

from myteck_football.contracts import CoverageRecord, EventObservation


@dataclass(frozen=True, slots=True)
class RequestBudget:
    """A local guardrail for a provider's configured request allowance."""

    provider: str
    daily_limit: int
    used_today: int = 0

    def __post_init__(self) -> None:
        if self.daily_limit < 0 or self.used_today < 0:
            raise ValueError("request counts cannot be negative")
        if self.used_today > self.daily_limit:
            raise ValueError("used_today cannot exceed daily_limit")

    @property
    def remaining(self) -> int:
        return self.daily_limit - self.used_today

    def can_request(self, cost: int = 1) -> bool:
        if cost < 0:
            raise ValueError("request cost cannot be negative")
        return cost <= self.remaining


class FootballDataProvider(Protocol):
    """Contract implemented by each source adapter."""

    name: str

    def get_coverage(self) -> list[CoverageRecord]:
        """Return verified coverage metadata, not assumed coverage."""

    def get_match_events(self, match_id: str) -> list[EventObservation]:
        """Return normalized observations for one match."""
