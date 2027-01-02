"""Value objects of a fertility chart."""

from __future__ import annotations

from dataclasses import dataclass, fields
from datetime import date
from enum import StrEnum
from typing import Final

from custom_components.fertility_chart.chart.exceptions import ChartValidationError

MAX_CODE_LENGTH: Final = 100
MAX_NOTES_LENGTH: Final = 4000
MIN_COUNT_DAYS: Final = 3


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


class Stamp(StrEnum):
    """The stamp of a day. A baby marks mucus, or a day inside a count."""

    RED = "red"
    GREEN = "green"
    GREEN_BABY = "green_baby"
    WHITE_BABY = "white_baby"
    YELLOW = "yellow"
    YELLOW_BABY = "yellow_baby"


class StampReason(StrEnum):
    """Why a day has its stamp."""

    FLOW = "flow"
    OTHER_BLEEDING = "other_bleeding"
    DRY = "dry"
    PEAK_DAY = "peak_day"
    PEAK_TYPE_MUCUS = "peak_type_mucus"
    OTHER_MUCUS = "other_mucus"
    MARKED_YELLOW = "marked_yellow"
    COUNT_PEAK = "count_peak"
    COUNT_PEAK_TYPE = "count_peak_type"
    COUNT_MUCUS = "count_mucus"
    COUNT_BLEEDING = "count_bleeding"
    COUNT_MARKED = "count_marked"


class Fertility(StrEnum):
    """What the published rules say about a day."""

    FERTILE = "fertile"
    INFERTILE_AT_END_OF_DAY = "infertile_at_end_of_day"
    MARKED_YELLOW = "marked_yellow"
    UNCLEAR = "unclear"


class Concern(StrEnum):
    """Something to raise with a practitioner or doctor."""

    LONG_MENSES = "long_menses"
    OTHER_BLEEDING = "other_bleeding"
    LATE_MENSES = "late_menses"
    LONG_CYCLE = "long_cycle"
    SHORT_CYCLE = "short_cycle"


@dataclass(frozen=True, slots=True)
class DayStamp:
    """A stamp and the rule that led to it."""

    stamp: Stamp
    reason: StampReason


@dataclass(frozen=True, slots=True, kw_only=True)
class RuleOptions:
    """The rules that a user can change. Every default is the published rule."""

    sticky_is_peak_type: bool = False
    count_after_peak_type: bool = True
    count_after_mucus: bool = True
    count_after_bleeding: bool = True
    count_days: int = MIN_COUNT_DAYS
    check_records: bool = True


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
    stamp: DayStamp | None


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
class MensesEstimate:
    """When the next menses would begin if this cycle were like recent ones."""

    earliest: date
    latest: date
    from_peak: bool
    cycles: int


@dataclass(frozen=True, slots=True)
class Outlook:
    """What the chart says about one day. Before the first cycle it says nothing."""

    day: date
    cycle_start: date | None = None
    entry: ChartDay | None = None
    missing_days: tuple[date, ...] = ()
    fertility: Fertility | None = None
    menses: MensesEstimate | None = None
    concerns: tuple[Concern, ...] = ()

    @property
    def cycle_day(self) -> int | None:
        """Return the day's number in its cycle."""
        return None if self.cycle_start is None else (self.day - self.cycle_start).days + 1

    @property
    def is_menses_expected(self) -> bool | None:
        """Return whether menses could begin by now, or None without an estimate."""
        return None if self.menses is None else self.day >= self.menses.earliest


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
