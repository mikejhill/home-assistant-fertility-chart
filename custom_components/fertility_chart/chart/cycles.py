"""Group recorded days into cycles and calculate each cycle's summary."""

from __future__ import annotations

from bisect import bisect_right
from collections.abc import Iterable, Mapping
from datetime import date, timedelta
from itertools import takewhile

from custom_components.fertility_chart.chart.model import (
    ChartDay,
    Cycle,
    DayType,
    Observation,
    ReviewItem,
    RuleOptions,
)
from custom_components.fertility_chart.chart.rules import RuleSet
from custom_components.fertility_chart.chart.stamps import StampRules


class CycleBuilder:
    """Build cycles from daily observations and cycle start dates."""

    def __init__(self, options: RuleOptions) -> None:
        self._rules = RuleSet(sticky_is_peak_type=options.sticky_is_peak_type)
        self._stamps = StampRules(options)
        self._check_records = options.check_records

    def build(self, days: Mapping[date, Observation], starts: Iterable[date]) -> tuple[Cycle, ...]:
        """Return every cycle, oldest first. Days before the first start are left out."""
        ordered_starts = sorted(starts)
        grouped: dict[date, dict[date, Observation]] = {start: {} for start in ordered_starts}
        for day in sorted(days):
            position = bisect_right(ordered_starts, day)
            if position == 0:
                continue
            grouped[ordered_starts[position - 1]][day] = days[day]
        return tuple(
            self._summarize(start, self._chart_days(start, members))
            for start, members in grouped.items()
        )

    def _chart_days(self, start: date, days: Mapping[date, Observation]) -> tuple[ChartDay, ...]:
        """Return a cycle's days with everything that the rules say about them."""
        stamps = self._stamps.stamp(days)
        return tuple(
            ChartDay(
                day=day,
                cycle_day=(day - start).days + 1,
                observation=observation,
                day_type=self._rules.classify(observation),
                stamp=stamps.get(day),
            )
            for day, observation in days.items()
        )

    def review(self, cycles: Iterable[Cycle]) -> tuple[ReviewItem, ...]:
        """Return unknown codes, unrecorded days, and records that break a rule, newest first."""
        items: list[ReviewItem] = []
        previous: date | None = None
        for cycle in cycles:
            for chart_day in cycle.days:
                items.extend(self._missing(previous, chart_day.day))
                values = chart_day.observation.as_dict()
                items.extend(
                    ReviewItem(chart_day.day, name, values[name])
                    for name in self._rules.unrecognized_fields(chart_day.observation)
                )
                items.extend(self._rule_items(chart_day))
                previous = chart_day.day
        return tuple(sorted(items, key=lambda item: item.day, reverse=True))

    def _rule_items(self, chart_day: ChartDay) -> Iterable[ReviewItem]:
        """Yield what the published rules expect and the record does not have."""
        if not self._check_records:
            return
        if self._stamps.lacks_mucus_record(chart_day.observation):
            yield ReviewItem(chart_day.day, "no_mucus_record", chart_day.observation.menses)
        if self._stamps.is_peak_without_peak_mucus(chart_day.observation):
            yield ReviewItem(chart_day.day, "peak_without_mucus", chart_day.observation.type)

    @staticmethod
    def _missing(previous: date | None, current: date) -> Iterable[ReviewItem]:
        """Return one item for the first day of a gap between two recorded days."""
        if previous is None or (current - previous).days == 1:
            return ()
        return (ReviewItem(previous + timedelta(days=1), "missing", ""),)

    @staticmethod
    def _summarize(start: date, days: tuple[ChartDay, ...]) -> Cycle:
        """Calculate a cycle's summary from its days."""
        length = max((d.cycle_day for d in days if d.day_type is not None), default=0)
        peaks = [d.cycle_day for d in days if d.day_type is DayType.PEAK]
        by_number = {d.cycle_day: d.day_type for d in days}
        leading = takewhile(lambda n: by_number.get(n) is DayType.MENSES, range(1, length + 1))
        final_peak = peaks[-1] if peaks else None
        return Cycle(
            start=start,
            days=days,
            length=length,
            menses_days=sum(1 for _ in leading),
            intercourse_count=sum(1 for d in days if d.observation.intercourse),
            peak_days=len(peaks),
            final_peak_day=final_peak,
            days_post_peak=None if final_peak is None else length - final_peak,
        )
