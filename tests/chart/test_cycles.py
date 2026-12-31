"""Cycle grouping, summaries, and the review list."""

from __future__ import annotations

from datetime import date, timedelta

from hypothesis import given
from hypothesis import strategies as st

from custom_components.fertility_chart.chart.cycles import CycleBuilder
from custom_components.fertility_chart.chart.model import Observation, ReviewItem
from custom_components.fertility_chart.chart.rules import RuleSet

START = date(2024, 1, 1)
BUILDER = CycleBuilder(RuleSet(sticky_is_peak_type=False))
DRY = Observation(type="0", frequency="AD")


class ChartFactory:
    """Build invented charts."""

    # Static: mutmut runs the suite twice in one process, and Hypothesis rejects a new instance.
    @staticmethod
    def days(*observations: Observation) -> dict[date, Observation]:
        """Return consecutive days from START."""
        return {START + timedelta(days=i): o for i, o in enumerate(observations)}


class TestSummary:
    """Calculated values of a cycle."""

    def test_typical_cycle(self) -> None:
        """Every summary value follows from the days."""
        peak = Observation(type="10KL", peak="P")
        days = ChartFactory.days(
            Observation(menses="H"), Observation(menses="B", type="0"), DRY,
            Observation(type="10K", intercourse="I"), peak, Observation(type="0", peak="1"),
            peak, Observation(type="0", peak="1"), DRY, Observation(menses="VL"),
        )  # fmt: skip

        (cycle,) = BUILDER.build(days, [START])

        assert (cycle.length, cycle.menses_days, cycle.intercourse_count) == (10, 2, 1)
        assert (cycle.peak_days, cycle.final_peak_day, cycle.days_post_peak) == (2, 7, 3)

    def test_no_peak_leaves_post_peak_blank(self) -> None:
        """Without a Peak day, nothing is counted from it."""
        (cycle,) = BUILDER.build(ChartFactory.days(DRY, DRY), [START])

        assert cycle.final_peak_day is None
        assert cycle.days_post_peak is None

    def test_cycles_longer_than_100_days_are_kept_whole(self) -> None:
        """There is no column limit."""
        (cycle,) = BUILDER.build(ChartFactory.days(*[DRY] * 250), [START])

        assert cycle.length == 250

    def test_unrecorded_first_day_means_no_leading_menses(self) -> None:
        """Menses days count only from day 1."""
        days = {START + timedelta(days=1): Observation(menses="H")}

        (cycle,) = BUILDER.build(days, [START])

        assert (cycle.length, cycle.menses_days) == (2, 0)

    # Static: mutmut runs the suite twice in one process, and Hypothesis rejects a new instance.
    @staticmethod
    @given(st.sets(st.integers(0, 300), min_size=1), st.sets(st.integers(1, 300)))
    def test_every_day_lands_in_exactly_one_cycle(days: set[int], starts: set[int]) -> None:
        """Splitting into cycles neither loses nor repeats a day."""
        chart = {START + timedelta(days=n): DRY for n in days}

        cycles = BUILDER.build(chart, [START, *(START + timedelta(days=n) for n in starts)])

        assert [d.day for c in cycles for d in c.days] == sorted(chart)


class TestReview:
    """Items a person should check."""

    def test_gaps_and_unknown_codes_are_listed_newest_first(self) -> None:
        """A gap appears once, at its first missing day."""
        days = {
            START: Observation(type="zz"),
            START + timedelta(days=4): Observation(type="0", frequency="x9"),
        }

        items = BUILDER.review(BUILDER.build(days, [START]))

        assert items == (
            ReviewItem(START + timedelta(days=4), "frequency", "x9"),
            ReviewItem(START + timedelta(days=1), "missing", ""),
            ReviewItem(START, "type", "zz"),
        )
