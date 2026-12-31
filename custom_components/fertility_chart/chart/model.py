"""Value objects of a fertility chart."""

from __future__ import annotations

from dataclasses import dataclass, fields
from datetime import date
from enum import StrEnum
from typing import Final

from custom_components.fertility_chart.chart.exceptions import ChartValidationError

MAX_CODE_LENGTH: Final = 100
MAX_NOTES_LENGTH: Final = 4000


class DayType(StrEnum):
    """What a day's observations add up to. The stored text never changes."""

    PEAK = "peak"
    MENSES = "menses"
    YELLOW_PLUS = "yellow_plus"
    PEAK_PLUS = "peak_plus"
    YELLOW = "yellow"
    PEAK_TYPE = "peak_type"
    OTHER_MUCUS = "other_mucus"
    NORMAL = "normal"


@dataclass(frozen=True, slots=True)
class Observation:
    """The seven fields recorded for one day, exactly as entered."""

    type: str = ""
    frequency: str = ""
    menses: str = ""
    pain: str = ""
    intercourse: str = ""
    peak: str = ""
    notes: str = ""

    @classmethod
    def field_names(cls) -> tuple[str, ...]:
        """Return the field names in chart order."""
        return tuple(field.name for field in fields(cls))

    @classmethod
    def from_mapping(cls, values: dict[str, str]) -> Observation:
        """Build an observation from raw text, trimming outer spaces and checking lengths."""
        cleaned = {name: values.get(name, "").strip() for name in cls.field_names()}
        for name, value in cleaned.items():
            limit = MAX_NOTES_LENGTH if name == "notes" else MAX_CODE_LENGTH
            if len(value) > limit:
                raise ChartValidationError(f"{name} is longer than {limit} characters")
        return cls(**cleaned)

    def as_dict(self) -> dict[str, str]:
        """Return the fields by name."""
        return {name: str(getattr(self, name)) for name in self.field_names()}

    @property
    def is_empty(self) -> bool:
        """Return whether nothing was recorded."""
        return not any(self.as_dict().values())


@dataclass(frozen=True, slots=True)
class ChartDay:
    """One recorded day in the context of its cycle."""

    day: date
    cycle_day: int
    observation: Observation
    day_type: DayType | None


@dataclass(frozen=True, slots=True)
class Cycle:
    """A cycle and its calculated summary."""

    start: date
    days: tuple[ChartDay, ...]
    length: int
    menses_days: int
    intercourse_count: int
    peak_days: int
    final_peak_day: int | None
    days_post_peak: int | None


@dataclass(frozen=True, slots=True)
class ReviewItem:
    """Something in the chart that a person should check."""

    day: date
    field: str
    value: str


@dataclass(frozen=True, slots=True)
class Revision:
    """One saved version of a day; ``observation`` is None when the day was cleared."""

    recorded_at: str
    source: str
    observation: Observation | None
