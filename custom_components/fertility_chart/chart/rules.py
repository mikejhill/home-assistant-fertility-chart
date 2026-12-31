"""Rules that turn a day's observations into a day type."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Final

from custom_components.fertility_chart.chart.model import DayType, Observation

PEAK_TYPE: Final = re.compile(r"10|K|L")
PEAK_TYPE_WITH_STICKY: Final = re.compile(r"6|8|10|K|L")

_RECOGNIZED: Final[dict[str, re.Pattern[str]]] = {
    "type": re.compile(r"(0|2W?|4|6|8|10(DL|SL|WL)?)[BCGKLPRY]*"),
    "frequency": re.compile(r"x[123]|AD"),
    "menses": re.compile(r"(H|M|L|VL)B?|B"),
    "pain": re.compile(r"RAP|LAP"),
    "intercourse": re.compile(r"I|\(I\)|\[I\]|\[\(I\)\]"),
    "peak": re.compile(r"P|Y?[123]|Y"),
}


@dataclass(frozen=True, slots=True)
class DayRule:
    """Assign a day type when a field contains a pattern."""

    field: str
    pattern: re.Pattern[str]
    day_type: DayType


class RuleSet:
    """Ordered day rules; the first match wins."""

    def __init__(self, *, sticky_is_peak_type: bool) -> None:
        """Choose whether 6 (sticky) and 8 (tacky) mucus count as peak-type."""
        self._rules: tuple[DayRule, ...] = (
            DayRule("peak", re.compile(r"P"), DayType.PEAK),
            DayRule("menses", re.compile(r"[HMLB]"), DayType.MENSES),
            DayRule("peak", re.compile(r"Y[1-3]"), DayType.YELLOW_PLUS),
            DayRule("peak", re.compile(r"[1-3]"), DayType.PEAK_PLUS),
            DayRule("peak", re.compile(r"Y"), DayType.YELLOW),
            DayRule(
                "type",
                PEAK_TYPE_WITH_STICKY if sticky_is_peak_type else PEAK_TYPE,
                DayType.PEAK_TYPE,
            ),
            DayRule("type", re.compile(r"6|8"), DayType.OTHER_MUCUS),
            DayRule("type", re.compile(r"[0-4]"), DayType.NORMAL),
        )

    def classify(self, observation: Observation) -> DayType | None:
        """Return the day type, or None when no rule matches."""
        values = observation.as_dict()
        for rule in self._rules:
            if rule.pattern.search(values[rule.field]):
                return rule.day_type
        return None

    @staticmethod
    def unrecognized_fields(observation: Observation) -> tuple[str, ...]:
        """Return the fields whose text is not a known code."""
        values = observation.as_dict()
        return tuple(
            name
            for name, pattern in _RECOGNIZED.items()
            if values[name] and not pattern.fullmatch(values[name])
        )
