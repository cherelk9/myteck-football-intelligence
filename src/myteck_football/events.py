"""Canonical football event taxonomy and match-period definitions."""

from enum import StrEnum


class MatchPeriod(StrEnum):
    FIRST_HALF = "first_half"
    SECOND_HALF = "second_half"
    EXTRA_FIRST_HALF = "extra_first_half"
    EXTRA_SECOND_HALF = "extra_second_half"
    PENALTY_SHOOTOUT = "penalty_shootout"
    FULL_MATCH = "full_match"
    UNKNOWN = "unknown"


class EventFamily(StrEnum):
    RESULT = "result"
    GOALS = "goals"
    CORNERS = "corners"
    SHOTS = "shots"
    DISCIPLINE = "discipline"
    POSSESSION = "possession"
    PASSING = "passing"
    DEFENDING = "defending"
    PLAYER = "player"
    MATCH_CONTEXT = "match_context"


EVENT_CATALOG: dict[EventFamily, tuple[str, ...]] = {
    EventFamily.RESULT: (
        "match_result_1x2",
        "half_time_result_1x2",
        "second_half_result_1x2",
    ),
    EventFamily.GOALS: (
        "home_goals",
        "away_goals",
        "total_goals",
        "first_half_total_goals",
        "second_half_total_goals",
        "home_first_half_goals",
        "away_first_half_goals",
        "both_teams_to_score",
        "first_team_to_score",
        "exact_score",
        "goal_time_bucket",
    ),
    EventFamily.CORNERS: (
        "home_corners",
        "away_corners",
        "total_corners",
        "first_half_home_corners",
        "first_half_away_corners",
        "first_half_total_corners",
        "second_half_home_corners",
        "second_half_away_corners",
        "second_half_total_corners",
        "most_corners_team",
        "first_team_to_corner",
    ),
    EventFamily.SHOTS: (
        "home_shots",
        "away_shots",
        "total_shots",
        "home_shots_on_target",
        "away_shots_on_target",
        "total_shots_on_target",
        "blocked_shots",
        "shots_by_period",
        "expected_goals",
    ),
    EventFamily.DISCIPLINE: (
        "home_yellow_cards",
        "away_yellow_cards",
        "total_yellow_cards",
        "home_red_cards",
        "away_red_cards",
        "total_red_cards",
        "total_fouls",
        "offsides",
        "penalties_awarded",
    ),
    EventFamily.POSSESSION: (
        "home_possession",
        "away_possession",
        "possession_by_period",
        "dangerous_attacks",
    ),
    EventFamily.PASSING: (
        "passes_attempted",
        "passes_completed",
        "pass_completion_rate",
        "crosses",
        "accurate_crosses",
    ),
    EventFamily.DEFENDING: (
        "tackles",
        "interceptions",
        "clearances",
        "goalkeeper_saves",
        "duels_won",
    ),
    EventFamily.PLAYER: (
        "player_to_score",
        "player_to_assist",
        "player_shots",
        "player_shots_on_target",
        "player_to_receive_card",
    ),
    EventFamily.MATCH_CONTEXT: (
        "lineup_strength",
        "player_availability",
        "rest_days",
        "travel_load",
        "weather_conditions",
        "pitch_conditions",
        "estimated_team_momentum",
    ),
}


def events_for_family(family: EventFamily) -> tuple[str, ...]:
    """Return the canonical event targets in a family."""
    return EVENT_CATALOG[family]
