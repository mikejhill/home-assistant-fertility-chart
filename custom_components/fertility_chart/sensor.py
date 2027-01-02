"""Sensors for the current cycle."""

from __future__ import annotations

from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import date
from typing import Final, override

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from custom_components.fertility_chart.chart import DayType, Fertility, Stamp
from custom_components.fertility_chart.coordinator import (
    ChartConfigEntry,
    ChartCoordinator,
    ChartState,
)
from custom_components.fertility_chart.entity import ChartEntity

PARALLEL_UPDATES: Final = 0


@dataclass(frozen=True, kw_only=True)
class ChartSensorDescription(SensorEntityDescription):
    """A sensor and how to read it from the chart."""

    value: Callable[[ChartState], int | str | date | None]
    details: Callable[[ChartState], Mapping[str, object]] | None = None


SENSORS: Final = (
    ChartSensorDescription(
        key="cycle_day",
        value=lambda s: s.outlook.cycle_day,
    ),
    ChartSensorDescription(
        key="cycle_start",
        device_class=SensorDeviceClass.DATE,
        value=lambda s: s.outlook.cycle_start,
    ),
    ChartSensorDescription(
        key="day_type",
        device_class=SensorDeviceClass.ENUM,
        options=[day_type.value for day_type in DayType],
        value=lambda s: s.outlook.entry.day_type if s.outlook.entry else None,
    ),
    ChartSensorDescription(
        key="stamp",
        device_class=SensorDeviceClass.ENUM,
        options=[stamp.value for stamp in Stamp],
        value=lambda s: (
            s.outlook.entry.stamp.stamp if s.outlook.entry and s.outlook.entry.stamp else None
        ),
    ),
    ChartSensorDescription(
        key="final_peak_day",
        value=lambda s: s.current.final_peak_day if s.current else None,
    ),
    ChartSensorDescription(
        key="days_post_peak",
        value=lambda s: s.current.days_post_peak if s.current else None,
    ),
    ChartSensorDescription(
        key="fertility",
        device_class=SensorDeviceClass.ENUM,
        options=[fertility.value for fertility in Fertility],
        value=lambda s: s.outlook.fertility,
    ),
    ChartSensorDescription(
        key="menses_earliest",
        device_class=SensorDeviceClass.DATE,
        value=lambda s: s.outlook.menses.earliest if s.outlook.menses else None,
    ),
    ChartSensorDescription(
        key="menses_latest",
        device_class=SensorDeviceClass.DATE,
        value=lambda s: s.outlook.menses.latest if s.outlook.menses else None,
    ),
    ChartSensorDescription(
        key="missing_days",
        value=lambda s: len(s.outlook.missing_days) if s.current else None,
        details=lambda s: {"dates": [day.isoformat() for day in s.outlook.missing_days]},
    ),
    ChartSensorDescription(
        key="concerns",
        value=lambda s: len(s.outlook.concerns) if s.current else None,
        details=lambda s: {"items": [concern.value for concern in s.outlook.concerns]},
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,  # noqa: ARG001 - HA signature
    entry: ChartConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the sensors."""
    async_add_entities(ChartSensor(entry.runtime_data, description) for description in SENSORS)


class ChartSensor(ChartEntity, SensorEntity):
    """One value of the current cycle."""

    _unrecorded_attributes = frozenset({"dates", "items"})

    def __init__(self, coordinator: ChartCoordinator, description: ChartSensorDescription) -> None:
        self.entity_description = description
        self._value = description.value
        self._details = description.details
        super().__init__(coordinator, description.key)

    @override
    def _read_chart(self, state: ChartState) -> None:
        """Set the value for today."""
        self._attr_native_value = self._value(state)
        if self._details is not None:
            self._attr_extra_state_attributes = dict(self._details(state))
