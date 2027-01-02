"""The outlook: missing days, fertility, the menses estimate, and concerns."""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from datetime import date, timedelta

import pytest
from hypothesis import given
from hypothesis import strategies as st

from custom_components.fertility_chart.chart import (
    Concern,
    CycleBuilder,
    Fertility,
    MensesEstimate,
    Observation,
    Outlook,
    OutlookRules,
    RuleOptions,
)

START = date(2024, 6, 1)
OPTIONS = RuleOptions()
DRY = Observation(type="0", frequency="AD")
FLOW = Observation(menses="M")
MUCUS = Observation(type="8")
PEAK = Observation(type="10K", peak="P")
BROKEN = Observation(type="?")
GAP = Observation()


class Chart:
    """Build a chart and read its outlook."""

    @staticmethod
    def current(*observations: Observation) -> dict[date, Observation]:
        """Return the current cycle's days; an empty observation leaves a day out."""
        days = {START + timedelta(days=n): o for n, o in enumerate(observations)}
        return {day: o for day, o in days.items() if not o.is_empty}

    @staticmethod
    def read(
        days: Mapping[date, Observation], cycle_day: int, earlier: Sequence[int] = ()
    ) -> Outlook:
        """Return the outlook on a cycle day, after earlier cycles of the given lengths."""
        starts = [START]
        for length in reversed(earlier):
            starts.append(starts[-1] - timedelta(days=length))
        cycles = CycleBuilder(OPTIONS).build(days, starts)
        return OutlookRules(OPTIONS).read(cycles, START + timedelta(days=cycle_day - 1))


class TestFertility:
    """What the rules say about a day."""

    @pytest.mark.parametrize(
        ("observations", "expected"),
        [
            pytest.param([FLOW], Fertility.FERTILE, id="bleeding"),
            pytest.param([FLOW, DRY], Fertility.INFERTILE_AT_END_OF_DAY, id="dry"),
            pytest.param([FLOW, DRY, MUCUS], Fertility.FERTILE, id="mucus"),
            pytest.param([FLOW, DRY, PEAK, DRY, DRY, DRY], Fertility.FERTILE, id="third-day"),
            pytest.param(
                [FLOW, DRY, PEAK, DRY, DRY, DRY, DRY],
                Fertility.INFERTILE_AT_END_OF_DAY,
                id="fourth-day",
            ),
            pytest.param(
                [FLOW, DRY, Observation(type="8", peak="Y")], Fertility.MARKED_YELLOW, id="yellow"
            ),
            pytest.param([FLOW, DRY, PEAK, GAP], Fertility.FERTILE, id="open-day-in-count"),
            pytest.param([FLOW, DRY, MUCUS, GAP, GAP], Fertility.FERTILE, id="not-shown-over"),
            pytest.param([FLOW, DRY, GAP], Fertility.UNCLEAR, id="open-day-after-dry"),
            pytest.param([FLOW, DRY, GAP, DRY], Fertility.UNCLEAR, id="dry-after-open-day"),
            pytest.param([FLOW, DRY, BROKEN, DRY], Fertility.UNCLEAR, id="dry-after-unreadable"),
            pytest.param([GAP], Fertility.UNCLEAR, id="nothing"),
        ],
    )
    def test_rules(self, observations: list[Observation], expected: Fertility) -> None:
        """Only a dry day after recorded days is called infertile, and only at its end."""
        outlook = Chart.read(Chart.current(*observations), len(observations))

        assert outlook.fertility is expected

    # Static: mutmut runs the suite twice in one process, and Hypothesis rejects a new instance.
    @staticmethod
    @given(st.lists(st.sampled_from([DRY, FLOW, MUCUS, PEAK, BROKEN, GAP]), min_size=1, max_size=9))
    def test_a_count_is_never_infertile(observations: list[Observation]) -> None:
        """No day within three days of mucus at Peak is called infertile."""
        outlook = Chart.read(Chart.current(*observations), len(observations))

        if PEAK in observations[-4:]:
            assert outlook.fertility is Fertility.FERTILE


class TestDays:
    """Missing days and the day's own record."""

    def test_missing_days_end_before_the_day(self) -> None:
        """The day itself is still open, so it is not missing."""
        outlook = Chart.read(Chart.current(FLOW, GAP, DRY, GAP), 4)

        assert outlook.missing_days == (date(2024, 6, 2),)
        assert outlook.entry is None
        assert outlook.cycle_day == 4

    def test_later_records_are_not_used(self) -> None:
        """Yesterday is read as it was yesterday."""
        outlook = Chart.read(Chart.current(FLOW, DRY, PEAK), 2)

        assert outlook.fertility is Fertility.INFERTILE_AT_END_OF_DAY

    def test_before_the_first_cycle_there_is_no_outlook(self) -> None:
        """A day without a cycle has nothing to say."""
        outlook = Chart.read({}, 0)

        assert outlook == Outlook(day=date(2024, 5, 31))
        assert outlook.cycle_day is None
        assert outlook.is_menses_expected is None


class TestMensesEstimate:
    """Dates taken from the chart's own cycles."""

    def test_range_of_recent_cycles(self) -> None:
        """The shortest and longest recent cycles give the range."""
        outlook = Chart.read({}, 28, [30, 27, 29])

        assert outlook.menses == MensesEstimate(
            earliest=date(2024, 6, 28), latest=date(2024, 7, 1), from_peak=False, cycles=3
        )
        assert outlook.is_menses_expected is True
        assert Chart.read({}, 27, [30, 27, 29]).is_menses_expected is False

    def test_two_cycles_are_too_few(self) -> None:
        """No estimate is better than one from almost nothing."""
        assert Chart.read({}, 5, [28, 29]).menses is None

    def test_long_breaks_and_old_cycles_are_left_out(self) -> None:
        """A pregnancy, or a cycle from years ago, does not widen the range."""
        outlook = Chart.read({}, 5, [40, *[28] * 12, 300])

        assert outlook.menses is not None
        assert outlook.menses.earliest == outlook.menses.latest == date(2024, 6, 29)
        assert outlook.menses.cycles == 12

    def test_after_peak_the_time_since_peak_decides(self) -> None:
        """Once Peak is marked, past times from Peak to menses are used."""
        days = Chart.current(FLOW, DRY, PEAK)
        for length, after_peak in ((30, 12), (29 + 30, 13), (28 + 29 + 30, 14)):
            own = {30: 30, 59: 29, 87: 28}[length]
            days[START - timedelta(days=length) + timedelta(days=own - after_peak - 1)] = PEAK

        outlook = Chart.read(days, 5, [28, 29, 30])

        assert outlook.menses == MensesEstimate(
            earliest=date(2024, 6, 16), latest=date(2024, 6, 18), from_peak=True, cycles=3
        )


class TestConcerns:
    """What to raise with a practitioner or doctor."""

    def test_ordinary_cycle_has_none(self) -> None:
        """Eight days of flow and day 38 are inside the published limits."""
        assert Chart.read(Chart.current(*[FLOW] * 8), 38, [24, 38]).concerns == ()

    @pytest.mark.parametrize(
        ("observations", "cycle_day", "earlier", "expected"),
        [
            pytest.param([FLOW] * 9, 9, [], Concern.LONG_MENSES, id="long-menses"),
            pytest.param([FLOW, DRY, FLOW], 3, [], Concern.OTHER_BLEEDING, id="other-bleeding"),
            pytest.param([], 30, [28, 27, 28], Concern.LATE_MENSES, id="late"),
            pytest.param([], 39, [], Concern.LONG_CYCLE, id="long-cycle"),
            pytest.param([], 1, [23], Concern.SHORT_CYCLE, id="short-cycle"),
        ],
    )
    def test_each_limit(
        self,
        observations: list[Observation],
        cycle_day: int,
        earlier: list[int],
        expected: Concern,
    ) -> None:
        """One day past a limit raises its concern."""
        outlook = Chart.read(Chart.current(*observations), cycle_day, earlier)

        assert outlook.concerns == (expected,)
