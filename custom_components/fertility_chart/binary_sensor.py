"""Binary sensors: whether today is recorded, and whether menses are expected."""

from __future__ import annotations

from typing import Final, override

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from custom_components.fertility_chart.coordinator import ChartConfigEntry, ChartState
from custom_components.fertility_chart.entity import ChartEntity

PARALLEL_UPDATES: Final = 0


async def async_setup_entry(
    hass: HomeAssistant,  # noqa: ARG001 - HA signature
    entry: ChartConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the binary sensors."""
    async_add_entities(
        [
            LoggedTodaySensor(entry.runtime_data, "logged_today"),
            MensesExpectedSensor(entry.runtime_data, "menses_expected"),
        ]
    )


class LoggedTodaySensor(ChartEntity, BinarySensorEntity):
    """On when something is recorded for today."""

    @override
    def _read_chart(self, state: ChartState) -> None:
        """Set whether today has a record."""
        self._attr_is_on = state.outlook.entry is not None


class MensesExpectedSensor(ChartEntity, BinarySensorEntity):
    """On from the earliest estimated day until a new cycle starts."""

    @override
    def _read_chart(self, state: ChartState) -> None:
        """Set whether menses could begin by now."""
        self._attr_is_on = state.outlook.is_menses_expected
