"""Say what the chart means for one day: open days, fertility, menses, and concerns.

Fertility follows the published charting rules. The menses dates are an estimate from the chart's
own past cycles, and the concerns compare the chart with published limits. ``docs/outlook.md``
names every source. Where the record is not enough, the answer says so.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping, Sequence
from datetime import date, timedelta
from itertools import pairwise
from typing import Final

from custom_components.fertility_chart.chart.model import (
    ChartDay,
    Concern,
    Cycle,
    Fertility,
    MensesEstimate,
    Observation,
    Outlook,
    RuleOptions,
    Stamp,
    StampReason,
)
from custom_components.fertility_chart.chart.stamps import StampRules

# FIGO System 1: 24 to 38 days between periods, and up to 8 days of bleeding.
SHORTEST_CYCLE: Final = 24
LONGEST_CYCLE: Final = 38
LONGEST_MENSES: Final = 8

# The estimate uses recent cycles and skips long breaks such as a pregnancy.
RECENT_CYCLES: Final = 12
FEWEST_CYCLES: Final = 3
LONGEST_USED_CYCLE: Final = 90

_DRY: Final = Observation(type="0")
_FERTILE: Final = frozenset({Stamp.RED, Stamp.GREEN_BABY, Stamp.WHITE_BABY, Stamp.YELLOW_BABY})


class OutlookRules:
    """Read a chart as of one day."""

    def __init__(self, options: RuleOptions) -> None:
        self._stamps = StampRules(options)
        self._count_days = options.count_days

    def read(self, cycles: Iterable[Cycle], day: date) -> Outlook:
        """Return the outlook for a day. Nothing recorded after that day is used."""
        known = [cycle for cycle in cycles if cycle.start <= day]
        if not known:
            return Outlook(day=day)
        current = known[-1]
        recorded = {d.day: d for d in current.days if d.day <= day}
        estimate = self._estimate(known, recorded)
        return Outlook(
            day=day,
            cycle_start=current.start,
            entry=recorded.get(day),
            missing_days=self._missing(current.start, recorded, day),
            fertility=self._fertility(current.start, recorded, day),
            menses=estimate,
            concerns=tuple(self._concerns(known, recorded, estimate, day)),
        )

    @staticmethod
    def _missing(start: date, recorded: Mapping[date, ChartDay], day: date) -> tuple[date, ...]:
        """Return the cycle's unrecorded days before the given day."""
        days = (start + timedelta(days=n) for n in range((day - start).days))
        return tuple(d for d in days if d not in recorded)

    def _fertility(self, start: date, recorded: Mapping[date, ChartDay], day: date) -> Fertility:
        """Return what the published rules say about a day."""
        entry = recorded.get(day)
        own = entry.stamp.stamp if entry and entry.stamp else None
        if own in _FERTILE or self._is_in_count(recorded, day):
            return Fertility.FERTILE
        if own is Stamp.YELLOW:
            return Fertility.MARKED_YELLOW
        if own is Stamp.GREEN:
            return (
                Fertility.INFERTILE_AT_END_OF_DAY
                if self._has_every_day(start, recorded, day)
                else Fertility.UNCLEAR
            )

        # Nothing readable today: a fertile time lasts until a day shows that it is over.
        earlier = [d.stamp.stamp for d in recorded.values() if d.day < day and d.stamp]
        return Fertility.FERTILE if earlier and earlier[-1] in _FERTILE else Fertility.UNCLEAR

    def _is_in_count(self, recorded: Mapping[date, ChartDay], day: date) -> bool:
        """Return whether even a dry day would be inside a count."""
        days = {d: entry.observation for d, entry in recorded.items()}
        stamp = self._stamps.stamp({**days, day: _DRY}).get(day)
        return stamp is not None and stamp.stamp is Stamp.GREEN_BABY

    def _has_every_day(self, start: date, recorded: Mapping[date, ChartDay], day: date) -> bool:
        """Return whether no unrecorded or unreadable day could have started a count."""
        nearby = (day - timedelta(days=n) for n in range(1, self._count_days + 1))
        return all(
            (entry := recorded.get(d)) is not None and entry.stamp is not None
            for d in nearby
            if d >= start
        )

    @staticmethod
    def _estimate(
        cycles: Sequence[Cycle], recorded: Mapping[date, ChartDay]
    ) -> MensesEstimate | None:
        """Return when menses began in recent cycles, applied to this cycle."""
        start = cycles[-1].start
        finished = [(cycle, (after.start - cycle.start).days) for cycle, after in pairwise(cycles)]
        recent = [item for item in finished if item[1] <= LONGEST_USED_CYCLE][-RECENT_CYCLES:]

        # After Peak, the time from Peak to menses varies less than the whole cycle.
        peaks = [d.cycle_day for d in recorded.values() if "P" in d.observation.peak]
        after_peak = [n - c.final_peak_day for c, n in recent if c.final_peak_day is not None]
        if peaks and len(after_peak) >= FEWEST_CYCLES:
            days, offset, from_peak = after_peak, peaks[-1], True
        else:
            days, offset, from_peak = [length for _, length in recent], 0, False
        if len(days) < FEWEST_CYCLES:
            return None
        return MensesEstimate(
            earliest=start + timedelta(days=offset + min(days)),
            latest=start + timedelta(days=offset + max(days)),
            from_peak=from_peak,
            cycles=len(days),
        )

    @staticmethod
    def _concerns(
        cycles: Sequence[Cycle],
        recorded: Mapping[date, ChartDay],
        estimate: MensesEstimate | None,
        day: date,
    ) -> Iterable[Concern]:
        """Yield what is worth raising with a practitioner or doctor."""
        current = cycles[-1]
        reasons = [d.stamp.reason for d in recorded.values() if d.stamp]
        if reasons.count(StampReason.FLOW) > LONGEST_MENSES:
            yield Concern.LONG_MENSES
        if StampReason.OTHER_BLEEDING in reasons:
            yield Concern.OTHER_BLEEDING
        if estimate is not None and day > estimate.latest:
            yield Concern.LATE_MENSES
        if (day - current.start).days + 1 > LONGEST_CYCLE:
            yield Concern.LONG_CYCLE
        if len(cycles) > 1 and (current.start - cycles[-2].start).days < SHORTEST_CYCLE:
            yield Concern.SHORT_CYCLE
