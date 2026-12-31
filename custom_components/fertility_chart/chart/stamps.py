"""Work out each day's stamp from the published Creighton Model charting rules.

A stamp describes what was recorded: bleeding, dry, or mucus. The baby on a green or yellow stamp
marks a day inside a count. ``docs/charting-rules.md`` names the source of each rule and lists what
the rules leave to a practitioner. Where a record can be read two ways, the count is started.
"""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping, Sequence
from datetime import date, timedelta
from enum import StrEnum
from itertools import takewhile
from typing import Final

from custom_components.fertility_chart.chart.model import (
    DayStamp,
    Observation,
    RuleOptions,
    Stamp,
    StampReason,
)
from custom_components.fertility_chart.chart.rules import PEAK_TYPE, PEAK_TYPE_WITH_STICKY

_BLEEDING: Final = re.compile(r"[HMLB]")
_LIGHT: Final = re.compile(r"L|^B$")
_MUCUS: Final = re.compile(r"6|8|10|[BCGKLPRY]")
_DRY: Final = re.compile(r"0|2W?|4")
_MARKED_COUNT: Final = re.compile(r"[1-3]")
_LONG_MUCUS_RUN: Final = 3


class _Kind(StrEnum):
    """What a day's record shows, before its place in the cycle is known."""

    BLEEDING = "bleeding"
    MUCUS = "mucus"
    DRY = "dry"


class StampRules:
    """Give the days of one cycle their stamps."""

    def __init__(self, options: RuleOptions) -> None:
        """Take the user's choices. Every default is the published rule."""
        self._options = options
        self._peak_type = PEAK_TYPE_WITH_STICKY if options.sticky_is_peak_type else PEAK_TYPE

    def stamp(self, days: Mapping[date, Observation]) -> dict[date, DayStamp]:
        """Return the stamp of every day that has enough recorded to give it one."""
        ordered = sorted(days)
        flow = frozenset(takewhile(lambda day: self._bleeds(days[day]), ordered))
        counts = self._counts(days, ordered, flow)
        stamps: dict[date, DayStamp] = {}
        for day in ordered:
            stamp = self._stamp_day(days[day], self._count_reason(day, days[day], counts))
            if stamp is not None:
                unusual = stamp.stamp is Stamp.RED and day not in flow
                stamps[day] = DayStamp(Stamp.RED, StampReason.OTHER_BLEEDING) if unusual else stamp
        return stamps

    def lacks_mucus_record(self, observation: Observation) -> bool:
        """Return whether a light, very light, or brown bleeding day has no mucus observation."""
        return bool(_LIGHT.search(observation.menses)) and not observation.type

    def is_peak_without_peak_mucus(self, observation: Observation) -> bool:
        """Return whether P is marked on a day without peak-type mucus."""
        return "P" in observation.peak and not self._is_peak_type(observation)

    @staticmethod
    def _bleeds(observation: Observation) -> bool:
        """Return whether bleeding is recorded."""
        return _BLEEDING.search(observation.menses) is not None

    def _is_peak_type(self, observation: Observation) -> bool:
        """Return whether clear, stretchy, or lubricative mucus is recorded."""
        return self._peak_type.search(observation.type) is not None

    def _kind(self, observation: Observation) -> _Kind | None:
        """Return what the day shows, or None when the record does not say."""
        if self._bleeds(observation):
            return _Kind.BLEEDING
        if "P" in observation.peak or _MUCUS.search(observation.type):
            return _Kind.MUCUS
        return _Kind.DRY if _DRY.fullmatch(observation.type) else None

    def _counts(
        self, days: Mapping[date, Observation], ordered: Sequence[date], flow: frozenset[date]
    ) -> dict[date, StampReason]:
        """Return the days that a count starts after, with the reason for each count."""
        options = self._options
        counts: dict[date, StampReason] = {}
        if options.count_after_mucus:
            counts |= dict.fromkeys(self._mucus_run_ends(days, ordered), StampReason.COUNT_MUCUS)
        for day in ordered:
            observation = days[day]
            if options.count_after_bleeding and self._bleeds(observation) and day not in flow:
                counts[day] = StampReason.COUNT_BLEEDING
            if options.count_after_peak_type and self._is_peak_type(observation):
                counts[day] = StampReason.COUNT_PEAK_TYPE
            if "P" in observation.peak:
                counts[day] = StampReason.COUNT_PEAK
        return counts

    def _mucus_run_ends(
        self, days: Mapping[date, Observation], ordered: Sequence[date]
    ) -> Iterable[date]:
        """Yield the last day of each run of three or more mucus days before Peak.

        An unrecorded day inside a run counts as mucus, because nobody knows that it was dry.
        """
        last_peak = max((day for day in ordered if "P" in days[day].peak), default=date.max)
        run: list[date] = []
        for day in [*ordered, None]:
            if day is not None and day < last_peak and self._is_unmarked_mucus(days[day]):
                run.append(day)
                continue
            if run and (run[-1] - run[0]).days + 1 >= _LONG_MUCUS_RUN:
                yield run[-1]
            run = []

    @staticmethod
    def _is_unmarked_mucus(observation: Observation) -> bool:
        """Return whether mucus is recorded that the user did not mark as yellow."""
        return _MUCUS.search(observation.type) is not None and "Y" not in observation.peak

    def _count_reason(
        self, day: date, observation: Observation, counts: Mapping[date, StampReason]
    ) -> StampReason | None:
        """Return the reason of the latest count that the day falls in."""
        for distance in range(1, self._options.count_days + 1):
            reason = counts.get(day - timedelta(days=distance))
            if reason is not None:
                return reason
        # The user's own count wins over a calculation that disagrees with it.
        return StampReason.COUNT_MARKED if _MARKED_COUNT.search(observation.peak) else None

    def _stamp_day(self, observation: Observation, count: StampReason | None) -> DayStamp | None:
        """Return the stamp for one day."""
        kind = self._kind(observation)
        if kind is None:
            return None
        if kind is _Kind.BLEEDING:
            return DayStamp(Stamp.RED, StampReason.FLOW)
        if "Y" in observation.peak:
            return self._yellow(observation, count)
        if kind is _Kind.MUCUS:
            return DayStamp(Stamp.WHITE_BABY, self._mucus_reason(observation))
        if count is not None:
            return DayStamp(Stamp.GREEN_BABY, count)
        return DayStamp(Stamp.GREEN, StampReason.DRY)

    def _mucus_reason(self, observation: Observation) -> StampReason:
        """Return which kind of mucus day this is."""
        if "P" in observation.peak:
            return StampReason.PEAK_DAY
        peak_type = self._is_peak_type(observation)
        return StampReason.PEAK_TYPE_MUCUS if peak_type else StampReason.OTHER_MUCUS

    def _yellow(self, observation: Observation, count: StampReason | None) -> DayStamp:
        """Return the stamp for a day that the user marked with Y."""
        if self._is_peak_type(observation):
            return DayStamp(Stamp.YELLOW_BABY, StampReason.PEAK_TYPE_MUCUS)
        if count is not None:
            return DayStamp(Stamp.YELLOW_BABY, count)
        return DayStamp(Stamp.YELLOW, StampReason.MARKED_YELLOW)
