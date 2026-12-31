"""Stamps, checked against the published charting instructions that docs/charting-rules.md cites."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Final

import pytest
from hypothesis import given
from hypothesis import strategies as st

from custom_components.fertility_chart.chart.cycles import CycleBuilder
from custom_components.fertility_chart.chart.model import (
    MIN_COUNT_DAYS,
    Observation,
    RuleOptions,
    Stamp,
    StampReason,
)
from custom_components.fertility_chart.chart.stamps import StampRules

START: Final = date(2024, 1, 1)
# One letter per day, so that a test reads like a row of the chart.
DAYS: Final = {
    "H": Observation(menses="H"),
    "B": Observation(menses="B", type="0", frequency="AD"),
    "0": Observation(type="0", frequency="AD"),
    "6": Observation(type="6C", frequency="x1"),
    "k": Observation(type="10K", frequency="x1"),
    "P": Observation(type="10KL", frequency="x2", peak="P"),
    "y": Observation(type="6C", frequency="x1", peak="Y"),
    "Y": Observation(type="10K", frequency="x1", peak="Y"),
    "1": Observation(type="0", frequency="AD", peak="1"),
    "?": Observation(type="00"),
}
LETTERS: Final = {
    Stamp.RED: "r", Stamp.GREEN: "g", Stamp.GREEN_BABY: "G", Stamp.WHITE_BABY: "W",
    Stamp.YELLOW: "y", Stamp.YELLOW_BABY: "Y",
}  # fmt: skip


class Row:
    """A cycle written as one letter per day; ``.`` is a day without a record."""

    @staticmethod
    def days(row: str) -> dict[date, Observation]:
        """Return the observations of a row."""
        return {START + timedelta(days=i): DAYS[c] for i, c in enumerate(row) if c != "."}

    @classmethod
    def stamps(cls, row: str, options: RuleOptions | None = None) -> str:
        """Return the stamps of a row, with a space for a day without one."""
        stamps = StampRules(options or RuleOptions()).stamp(cls.days(row))
        found = (stamps.get(START + timedelta(days=i)) for i in range(len(row)))
        return "".join(LETTERS[day.stamp] if day else " " for day in found)

    @classmethod
    def reason(cls, row: str) -> StampReason:
        """Return the reason for the stamp of the last day."""
        return (
            StampRules(RuleOptions())
            .stamp(cls.days(row))[START + timedelta(days=len(row) - 1)]
            .reason
        )


class TestPublishedRules:
    """The default rules."""

    @pytest.mark.parametrize(
        ("row", "stamps"),
        [
            pytest.param("HHB00000", "rrrggggg", id="dry days before Peak are green"),
            pytest.param("H066P0000", "rgWWWGGGg", id="the count after Peak is three full days"),
            pytest.param("H0600", "rgWgg", id="one day of other mucus starts no count"),
            pytest.param("H06600", "rgWWgg", id="two days of other mucus start no count"),
            pytest.param("H066600000", "rgWWWGGGgg", id="three days of other mucus start a count"),
            pytest.param("H0k0000", "rgWGGGg", id="one day of peak-type mucus starts a count"),
            pytest.param("H00B00000", "rggrGGGgg", id="unusual bleeding starts a count"),
            pytest.param("HP66600000", "rWWWWggggg", id="other mucus after Peak starts no count"),
            pytest.param("HP0P0000", "rWGWGGGg", id="a later Peak starts the count again"),
            pytest.param("HB0k0B0000", "rrgWGrGGGg", id="the latest count decides"),
        ],
    )
    def test_row(self, row: str, stamps: str) -> None:
        """Each row shows one published rule."""
        assert Row.stamps(row) == stamps

    @pytest.mark.parametrize(
        ("row", "reason"),
        [
            ("H", StampReason.FLOW),
            ("H0B", StampReason.OTHER_BLEEDING),
            ("H0", StampReason.DRY),
            ("H6", StampReason.OTHER_MUCUS),
            ("Hk", StampReason.PEAK_TYPE_MUCUS),
            ("HP", StampReason.PEAK_DAY),
            ("HP0", StampReason.COUNT_PEAK),
            ("Hk0", StampReason.COUNT_PEAK_TYPE),
            ("H6660", StampReason.COUNT_MUCUS),
            ("H0B0", StampReason.COUNT_BLEEDING),
            ("H1", StampReason.COUNT_MARKED),
            ("Hy", StampReason.MARKED_YELLOW),
        ],
    )
    def test_reason(self, row: str, reason: StampReason) -> None:
        """Every stamp says which rule led to it."""
        assert Row.reason(row) is reason


class TestDoubt:
    """Records that can be read two ways never shorten a count."""

    @pytest.mark.parametrize(
        ("row", "stamps"),
        [
            pytest.param("H?", "r ", id="an unknown code gets no stamp"),
            pytest.param("H06.600", "rgW WGG", id="an unrecorded day continues a run of mucus"),
            pytest.param("HP0.00", "rWG Gg", id="an unrecorded day still counts"),
            pytest.param("H010", "rgGg", id="the user's own count is kept"),
            pytest.param("HY0", "rYG", id="peak-type mucus starts a count even when marked yellow"),
        ],
    )
    def test_row(self, row: str, stamps: str) -> None:
        """The cautious reading wins."""
        assert Row.stamps(row) == stamps


class TestYellow:
    """Yellow is the user's own mark and never a calculation."""

    def test_only_a_marked_day_is_yellow(self) -> None:
        """Y makes a mucus day yellow, with a baby inside a count, and starts no count."""
        assert Row.stamps("Hyyy0Pyyyy") == "ryyygWYYYy"


class TestOptions:
    """Each choice changes its own rule and no other."""

    @pytest.mark.parametrize(
        ("options", "row", "stamps"),
        [
            (RuleOptions(sticky_is_peak_type=True), "H0600", "rgWGG"),
            (RuleOptions(count_after_peak_type=False), "H0k00P0", "rgWggWG"),
            (RuleOptions(count_after_mucus=False), "H06660P0", "rgWWWgWG"),
            (RuleOptions(count_after_bleeding=False), "H0B0P0", "rgrgWG"),
            (RuleOptions(count_days=4), "HP00000", "rWGGGGg"),
        ],
    )
    def test_choice(self, options: RuleOptions, row: str, stamps: str) -> None:
        """The count after Peak stays in every case."""
        assert Row.stamps(row, options) == stamps

    def test_records_are_checked_only_when_chosen(self) -> None:
        """Light bleeding needs a mucus record, and Peak needs peak-type mucus."""
        days = {
            START: Observation(menses="VL"),
            START + timedelta(days=1): Observation(menses="H"),
            START + timedelta(days=2): Observation(menses="L", type="0"),
            START + timedelta(days=3): Observation(type="8C", peak="P"),
        }

        def review(options: RuleOptions) -> list[tuple[int, str]]:
            """Return the day number and kind of each item."""
            builder = CycleBuilder(options)
            items = builder.review(builder.build(days, [START]))
            return [((item.day - START).days, item.field) for item in items]

        assert review(RuleOptions()) == [(3, "peak_without_mucus"), (0, "no_mucus_record")]
        assert review(RuleOptions(sticky_is_peak_type=True)) == [(0, "no_mucus_record")]
        assert review(RuleOptions(check_records=False)) == []


class TestProperties:
    """What must hold for any chart."""

    # Static: mutmut runs the suite twice in one process, and Hypothesis rejects a new instance.
    @staticmethod
    @given(st.text(alphabet="".join(DAYS) + ".", max_size=60))
    def test_no_plain_green_or_yellow_follows_peak_type_mucus(row: str) -> None:
        """For three days after any peak-type mucus or Peak, no day looks uncounted."""
        stamps = Row.stamps(row)

        for index, letter in enumerate(row):
            if letter in "kPY":
                assert not set(stamps[index : index + 1 + MIN_COUNT_DAYS]) & {"g", "y"}
