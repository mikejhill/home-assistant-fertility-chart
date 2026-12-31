"""Setup, entities, midnight, backup, and data safety across the entry's life."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from unittest.mock import AsyncMock, patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
    async_fire_time_changed,
)

from custom_components.fertility_chart import async_setup
from custom_components.fertility_chart.backup import async_post_backup, async_pre_backup
from custom_components.fertility_chart.chart import ChartStore
from custom_components.fertility_chart.const import EVENT_DAY_SAVED
from custom_components.fertility_chart.coordinator import ChartCoordinator
from custom_components.fertility_chart.diagnostics import async_get_config_entry_diagnostics

TODAY = date(2024, 1, 20)


class States:
    """Read the chart's entity states."""

    @staticmethod
    def of(hass: HomeAssistant, *keys: str) -> list[str]:
        """Return states by key."""
        found: list[str] = []
        for key in keys:
            domain = "binary_sensor" if key == "logged_today" else "sensor"
            state = hass.states.get(f"{domain}.test_chart_{key}")
            assert state is not None, key
            found.append(state.state)
        return found


class TestCards:
    """The card script reaches the browser."""

    async def test_script_address_changes_with_its_contents(
        self, hass: HomeAssistant, config_entry: MockConfigEntry
    ) -> None:
        """An update is not hidden by the copy that a browser keeps."""
        addresses: list[str] = []
        config_entry.add_to_hass(hass)
        with (
            patch.object(Path, "read_bytes", side_effect=[b"old", b"new"]),
            patch(
                "custom_components.fertility_chart.add_extra_js_url",
                side_effect=lambda _hass, url: addresses.append(url),
            ),
            patch.object(hass, "http", AsyncMock(), create=True),
        ):
            await async_setup(hass, {})
            await async_setup(hass, {})

        assert addresses[0].startswith("/fertility_chart/fertility-chart.js?v=")
        assert addresses[0] != addresses[1]


class TestEntities:
    """States follow the chart."""

    async def test_empty_chart_has_unknown_states(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Nothing is guessed before the first cycle."""
        assert States.of(hass, "logged_today", "cycle_day", "day_type") == [
            "off", "unknown", "unknown",
        ]  # fmt: skip

    async def test_states_update_with_each_save(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """A save changes every sensor and fires an event without chart contents."""
        events = async_capture_events(hass, EVENT_DAY_SAVED)
        await chart.start_cycle(date(2024, 1, 1), source="test")
        await chart.save_day(date(2024, 1, 15), {"type": "10KL", "peak": "P"}, source="test")
        await chart.save_day(TODAY, {"type": "0"}, source="test")
        await hass.async_block_till_done()

        assert States.of(
            hass, "logged_today", "cycle_day", "cycle_start", "day_type", "stamp",
            "final_peak_day", "days_post_peak",
        ) == ["on", "20", "2024-01-01", "normal", "green", "15", "5"]  # fmt: skip
        assert [set(e.data) for e in events] == [{"config_entry_id", "date"}] * 2

    async def test_midnight_starts_a_new_day(
        self, hass: HomeAssistant, chart: ChartCoordinator, freezer: FrozenDateTimeFactory
    ) -> None:
        """Local midnight, not UTC midnight, moves the chart on."""
        await chart.start_cycle(TODAY, source="test")
        await chart.save_day(TODAY, {"menses": "H"}, source="test")
        freezer.move_to("2024-01-21T05:00:02+00:00")
        async_fire_time_changed(hass)
        await hass.async_block_till_done()

        assert States.of(hass, "logged_today", "cycle_day", "day_type") == ["off", "2", "unknown"]


class TestSafety:
    """The database outlives reloads, removal, and backups."""

    async def test_removing_and_adding_the_chart_keeps_the_data(
        self, hass: HomeAssistant, chart: ChartCoordinator, config_entry: MockConfigEntry
    ) -> None:
        """A chart with the same name opens the same file."""
        await chart.start_cycle(TODAY, source="test")
        await chart.save_day(TODAY, {"type": "0"}, source="test")
        await hass.config_entries.async_remove(config_entry.entry_id)
        again = MockConfigEntry(
            domain=config_entry.domain, title="Test Chart", data={"slug": "test_chart"}
        )
        again.add_to_hass(hass)

        assert await hass.config_entries.async_setup(again.entry_id)

        assert again.runtime_data.observation(TODAY).type == "0"

    async def test_lost_database_stops_setup(
        self, hass: HomeAssistant, chart: ChartCoordinator, config_entry: MockConfigEntry
    ) -> None:
        """An empty chart never takes the place of a lost one."""
        await hass.config_entries.async_unload(config_entry.entry_id)
        chart.store.path.unlink()

        assert not await hass.config_entries.async_setup(config_entry.entry_id)

        assert config_entry.state is ConfigEntryState.SETUP_ERROR
        assert not chart.store.path.exists()

    async def test_backup_includes_a_consistent_copy(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """The hook leaves a complete, current copy beside the database."""
        await chart.start_cycle(TODAY, source="test")
        await async_pre_backup(hass)
        await async_post_backup(hass)

        assert ChartStore(chart.store.snapshot_path).load_starts() == {TODAY}

    async def test_csv_copy_follows_every_save(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """The readable copy is current after a save."""
        await chart.start_cycle(TODAY, source="test")
        await chart.save_day(TODAY, {"notes": "hello"}, source="test")

        assert "2024-01-20,2024-01-20,,,,,,,hello,1," in chart.files.csv_path.read_text("utf-8")

    async def test_unwritable_csv_does_not_fail_the_save(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """The database is the record; the copy is a convenience."""
        await chart.start_cycle(TODAY, source="test")
        chart.files.csv_path.unlink()
        chart.files.csv_path.mkdir()

        await chart.save_day(TODAY, {"type": "0"}, source="test")

        assert chart.observation(TODAY).type == "0"

    async def test_diagnostics_have_no_chart_contents(
        self, hass: HomeAssistant, chart: ChartCoordinator, config_entry: MockConfigEntry
    ) -> None:
        """Diagnostics can be shared in a public issue."""
        await chart.start_cycle(TODAY, source="test")
        await chart.save_day(TODAY, {"notes": "secret"}, source="test")

        result = await async_get_config_entry_diagnostics(hass, config_entry)

        assert result == {
            "cycles": 1,
            "days": 1,
            "review_items": 0,
            "restricted_to_users": False,
        }
