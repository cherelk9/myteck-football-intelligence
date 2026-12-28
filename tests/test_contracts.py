from datetime import datetime, timezone

import pytest

from myteck_football.contracts import EventObservation
from myteck_football.events import MatchPeriod
from myteck_football.providers.base import RequestBudget


def test_event_observation_requires_timezone_aware_timestamp():
    with pytest.raises(ValueError, match="timezone-aware"):
        EventObservation(
            match_id="match-1",
            event_type="corner",
            source="test-provider",
            observed_at=datetime(2026, 1, 1),
        )


def test_event_observation_preserves_period_and_source():
    item = EventObservation(
        match_id="match-1",
        event_type="corner",
        source="test-provider",
        observed_at=datetime(2026, 1, 1, tzinfo=timezone.utc),
        period=MatchPeriod.FIRST_HALF,
        minute=23,
        verified=True,
    )
    assert item.period is MatchPeriod.FIRST_HALF
    assert item.source == "test-provider"


def test_request_budget_blocks_requests_before_quota_exhaustion():
    budget = RequestBudget(provider="sample", daily_limit=100, used_today=98)
    assert budget.remaining == 2
    assert budget.can_request(2)
    assert not budget.can_request(3)
