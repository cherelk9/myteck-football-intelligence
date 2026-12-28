from myteck_football.events import EVENT_CATALOG, EventFamily, MatchPeriod, events_for_family


def test_event_catalog_covers_core_match_event_families():
    assert EventFamily.GOALS in EVENT_CATALOG
    assert EventFamily.CORNERS in EVENT_CATALOG
    assert EventFamily.SHOTS in EVENT_CATALOG
    assert EventFamily.DISCIPLINE in EVENT_CATALOG


def test_corner_targets_include_match_and_half_periods():
    corners = events_for_family(EventFamily.CORNERS)
    assert "total_corners" in corners
    assert "first_half_total_corners" in corners
    assert "second_half_total_corners" in corners


def test_periods_are_explicit():
    assert MatchPeriod.FIRST_HALF.value == "first_half"
    assert MatchPeriod.SECOND_HALF.value == "second_half"
