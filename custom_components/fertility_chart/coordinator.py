"""Hold the chart in memory, save changes permanently, and tell entities about them."""

from __future__ import annotations

import asyncio
import json
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import override

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from custom_components.fertility_chart.chart import (
    ChartCsv,
    ChartImportError,
    ChartStore,
    ChartValidationError,
    Cycle,
    CycleBuilder,
    Observation,
    Outlook,
    OutlookRules,
    ReviewItem,
    Revision,
    RuleOptions,
)
from custom_components.fertility_chart.const import (
    COLORS,
    CONF_ALLOWED_USERS,
    CONF_COLORS,
    CONF_COUNT_DAYS,
    CONF_SLUG,
    DOMAIN,
    EVENT_CYCLE_STARTED,
    EVENT_DAY_SAVED,
    EXPORT_FOLDER,
    IMPORT_FOLDER,
    LOGGER,
    RULE_SWITCHES,
)

type ChartConfigEntry = ConfigEntry[ChartCoordinator]


@dataclass(frozen=True, slots=True)
class ChartState:
    """The whole chart as of a date."""

    cycles: tuple[Cycle, ...]
    review: tuple[ReviewItem, ...]
    outlook: Outlook

    @property
    def today(self) -> date:
        """Return the date that the chart was calculated for."""
        return self.outlook.day

    @property
    def current(self) -> Cycle | None:
        """Return the cycle that today falls in."""
        return next((c for c in reversed(self.cycles) if c.start <= self.today), None)


class ChartFiles:
    """Blocking file work beside the database. Call it from a worker thread."""

    def __init__(self, store: ChartStore) -> None:
        self._store = store
        self._root = store.path.parent

    @property
    def csv_path(self) -> Path:
        """Return the CSV copy that is refreshed after every save."""
        return self._store.path.with_suffix(".csv")

    def write_csv(self, cycles: tuple[Cycle, ...]) -> None:
        """Replace the CSV copy."""
        self._write(self.csv_path, ChartCsv.write(cycles))

    def export(self, cycles: tuple[Cycle, ...], stamp: str) -> tuple[Path, Path]:
        """Write a dated CSV and a JSON file holding every revision."""
        folder = self._root / EXPORT_FOLDER
        folder.mkdir(exist_ok=True)
        base = f"{self._store.path.stem}-{stamp}"
        csv_path, json_path = folder / f"{base}.csv", folder / f"{base}.json"
        self._write(csv_path, ChartCsv.write(cycles))
        self._write(json_path, json.dumps(self._store.dump(), ensure_ascii=False, indent=1))
        return csv_path, json_path

    def read_import(self, filename: str) -> str:
        """Read a file from the import folder and nowhere else."""
        folder = self._root / IMPORT_FOLDER
        path = folder / filename
        if Path(filename).name != filename or not path.is_file():
            raise ChartImportError(f"{filename} is not in {folder}")
        try:
            return path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError) as err:
            raise ChartImportError(f"{filename} cannot be read: {err}") from err

    @staticmethod
    def _write(path: Path, text: str) -> None:
        """Write a private file so that readers never see half of it."""
        partial = path.with_name(f"{path.name}.tmp")
        partial.unlink(missing_ok=True)
        partial.touch(mode=0o600)
        partial.write_text(text, encoding="utf-8", newline="")
        partial.replace(path)


class ChartCoordinator(DataUpdateCoordinator[ChartState]):
    """The single writer of one chart. It never polls: saves and midnight update it."""

    config_entry: ChartConfigEntry

    def __init__(self, hass: HomeAssistant, entry: ChartConfigEntry) -> None:
        super().__init__(hass, LOGGER, config_entry=entry, name=entry.title)
        folder = Path(hass.config.path(DOMAIN))
        self.store = ChartStore(folder / f"{entry.data[CONF_SLUG]}.db")
        self.files = ChartFiles(self.store)
        options = self._rule_options(entry.options)
        self._builder = CycleBuilder(options)
        self._outlook = OutlookRules(options)
        self.colors: str = entry.options.get(CONF_COLORS, COLORS[0])
        self._allowed_users = frozenset[str](entry.options.get(CONF_ALLOWED_USERS, ()))
        self._days: dict[date, Observation] = {}
        self._starts: frozenset[date] = frozenset()
        self._lock = asyncio.Lock()

    @staticmethod
    def _rule_options(options: Mapping[str, object]) -> RuleOptions:
        """Return the chosen rules, with the published rule wherever nothing was chosen."""
        published = RuleOptions()
        days = options.get(CONF_COUNT_DAYS)
        return RuleOptions(
            # The form sends whole numbers as floats.
            count_days=int(days) if isinstance(days, int | float) else published.count_days,
            **{key: bool(options.get(key, getattr(published, key))) for key in RULE_SWITCHES},
        )

    @override
    async def _async_update_data(self) -> ChartState:
        """Load the chart from disk."""
        self._days = await self.hass.async_add_executor_job(self.store.load_days)
        self._starts = await self.hass.async_add_executor_job(self.store.load_starts)
        return self._state()

    def track_midnight(self) -> CALLBACK_TYPE:
        """Refresh the date-based entities once a day."""

        @callback
        def refresh(_now: datetime) -> None:
            self.async_set_updated_data(self._state())

        return async_track_time_change(self.hass, refresh, hour=0, minute=0, second=1)

    def allows(self, user_id: str | None) -> bool:
        """Return whether a user may use this chart. Automations have no user."""
        return user_id is None or not self._allowed_users or user_id in self._allowed_users

    def observation(self, day: date) -> Observation:
        """Return what is recorded for a day."""
        return self._days.get(day, Observation())

    def outlook(self, day: date) -> Outlook:
        """Return what the chart says about a day, without using later records."""
        return self._outlook.read(self.data.cycles, day)

    async def history(self, day: date) -> tuple[Revision, ...]:
        """Return every saved version of a day, newest first."""
        return await self.hass.async_add_executor_job(self.store.history, day)

    async def save_day(self, day: date, changes: Mapping[str, str], *, source: str) -> None:
        """Change the given fields of a day and keep the rest. An empty result clears the day."""
        async with self._lock:
            self._check_day(day)
            before = self.observation(day)
            after = Observation.from_mapping({**before.as_dict(), **changes})
            if after == before:
                return
            await self._commit(source, days={day: None if after.is_empty else after})
        self.hass.bus.async_fire(
            EVENT_DAY_SAVED,
            {"config_entry_id": self.config_entry.entry_id, "date": day.isoformat()},
        )

    async def clear_day(self, day: date, *, source: str) -> None:
        """Empty a day. Its earlier versions stay in the history."""
        await self.save_day(day, Observation().as_dict(), source=source)

    async def start_cycle(self, start: date, *, source: str) -> None:
        """Begin a new cycle on a date."""
        async with self._lock:
            if start > dt_util.now().date():
                raise ChartValidationError("A cycle cannot start in the future")
            if start in self._starts:
                raise ChartValidationError(f"A cycle already starts on {start}")
            await self._commit(source, starts={start: True})
        self.hass.bus.async_fire(
            EVENT_CYCLE_STARTED,
            {"config_entry_id": self.config_entry.entry_id, "date": start.isoformat()},
        )

    async def remove_cycle_start(self, start: date, *, source: str) -> None:
        """Join a cycle to the one before it. Recorded days are kept."""
        async with self._lock:
            if start not in self._starts:
                raise ChartValidationError(f"No cycle starts on {start}")
            if start == min(self._starts) and any(day >= start for day in self._days):
                raise ChartValidationError("The first cycle has no earlier cycle to join")
            await self._commit(source, starts={start: False})

    async def import_file(self, filename: str, *, overwrite: bool) -> int:
        """Add a CSV file's days, all or nothing. Return how many days changed."""
        text = await self.hass.async_add_executor_job(self.files.read_import, filename)
        imported = await self.hass.async_add_executor_job(ChartCsv.read, text)
        async with self._lock:
            if max(imported.days) > dt_util.now().date():
                raise ChartImportError("The file has days in the future")
            changed = {d: o for d, o in imported.days.items() if self._days.get(d) != o}
            conflicts = sorted(day for day in changed if day in self._days)
            if conflicts and not overwrite:
                raise ChartImportError(
                    f"{len(conflicts)} days are already recorded differently, "
                    f"starting with {conflicts[0]}"
                )
            starts = dict.fromkeys(imported.starts - self._starts, True)
            if changed or starts:
                await self._commit("import", days=changed, starts=starts)
        return len(changed)

    async def export(self) -> tuple[Path, Path]:
        """Write a dated CSV and JSON export."""
        stamp = dt_util.now().strftime("%Y%m%d-%H%M%S")
        async with self._lock:
            return await self.hass.async_add_executor_job(
                self.files.export, self.data.cycles, stamp
            )

    async def snapshot(self) -> None:
        """Refresh the consistent copy that backups include."""
        async with self._lock:
            await self.hass.async_add_executor_job(self.store.snapshot)

    def _check_day(self, day: date) -> None:
        """Reject days that cannot belong to the chart."""
        if day > dt_util.now().date():
            raise ChartValidationError("A day in the future cannot be recorded")
        if not self._starts or day < min(self._starts):
            raise ChartValidationError(f"Start a cycle on or before {day} first")

    async def _commit(
        self,
        source: str,
        *,
        days: Mapping[date, Observation | None] | None = None,
        starts: Mapping[date, bool] | None = None,
    ) -> None:
        """Save to disk first, then update memory and the CSV copy."""

        def write() -> None:
            self.store.append(source=source, days=days, starts=starts)

        await self.hass.async_add_executor_job(write)
        for day, observation in (days or {}).items():
            if observation is None:
                self._days.pop(day, None)
            else:
                self._days[day] = observation
        added = {start for start, active in (starts or {}).items() if active}
        removed = set(starts or {}) - added
        self._starts = (self._starts | added) - removed
        state = self._state()
        self.async_set_updated_data(state)
        try:
            await self.hass.async_add_executor_job(self.files.write_csv, state.cycles)
        except OSError:
            # The save itself succeeded, so report the stale copy without failing the save.
            LOGGER.exception("The CSV copy could not be updated")

    def _state(self) -> ChartState:
        """Calculate the chart for the current date."""
        cycles = self._builder.build(self._days, self._starts)
        outlook = self._outlook.read(cycles, dt_util.now().date())
        return ChartState(cycles, self._builder.review(cycles), outlook)
