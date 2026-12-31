"""The chart's CSV format: one row per recorded day, readable without Home Assistant."""

from __future__ import annotations

import csv
import io
from bisect import bisect_right
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import date
from typing import Final

from custom_components.fertility_chart.chart.exceptions import (
    ChartImportError,
    ChartValidationError,
)
from custom_components.fertility_chart.chart.model import Cycle, Observation

_KEYS: Final = ("date", "cycle_start")
_CALCULATED: Final = ("cycle_day", "day_type", "stamp")


@dataclass(frozen=True, slots=True)
class ImportedChart:
    """Days and cycle starts read from a file."""

    days: Mapping[date, Observation]
    starts: frozenset[date]


class ChartCsv:
    """Write and read chart CSV files. Calculated columns are ignored when reading."""

    @staticmethod
    def write(cycles: Iterable[Cycle]) -> str:
        """Return the whole chart as CSV text."""
        output = io.StringIO()
        writer = csv.writer(output, lineterminator="\r\n")
        writer.writerow((*_KEYS, *Observation.field_names(), *_CALCULATED))
        for cycle in cycles:
            for day in cycle.days:
                writer.writerow(
                    (
                        day.day.isoformat(),
                        cycle.start.isoformat(),
                        *day.observation.as_dict().values(),
                        day.cycle_day,
                        day.day_type or "",
                        "" if day.stamp is None else day.stamp.stamp,
                    )
                )
        return output.getvalue()

    @classmethod
    def read(cls, text: str) -> ImportedChart:
        """Parse a file completely, or fail with the line that is wrong."""
        reader = csv.DictReader(io.StringIO(text.removeprefix("\ufeff"), newline=""))
        missing = {*_KEYS, *Observation.field_names()} - set(reader.fieldnames or ())
        if missing:
            raise ChartImportError(f"Missing columns: {', '.join(sorted(missing))}")
        days: dict[date, Observation] = {}
        named: dict[date, date] = {}
        for row in reader:
            try:
                day, start = (date.fromisoformat(row[key] or "") for key in _KEYS)
                observation = Observation.from_mapping({k: v or "" for k, v in row.items() if k})
            except (ValueError, ChartValidationError) as err:
                raise ChartImportError(f"Line {reader.line_num}: {err}") from err
            cls._check(day, start, days, observation, reader.line_num)
            days[day] = observation
            named[day] = start
        if not days:
            raise ChartImportError("The file has no days")
        cls._check_cycles(named)
        return ImportedChart(days, frozenset(named.values()))

    @staticmethod
    def _check(
        day: date,
        start: date,
        days: Mapping[date, Observation],
        observation: Observation,
        line: int,
    ) -> None:
        """Reject rows that contradict themselves or an earlier row."""
        if day < start:
            raise ChartImportError(f"Line {line}: the day is before its cycle start")
        if day in days:
            raise ChartImportError(f"Line {line}: {day} appears twice")
        if observation.is_empty:
            raise ChartImportError(f"Line {line}: {day} has nothing recorded")

    @staticmethod
    def _check_cycles(named: Mapping[date, date]) -> None:
        """Reject a file whose days name a cycle other than the one they fall in."""
        starts = sorted(set(named.values()))
        for day, start in named.items():
            actual = starts[bisect_right(starts, day) - 1]
            if start != actual:
                raise ChartImportError(f"{day} names cycle {start} but falls in {actual}")
