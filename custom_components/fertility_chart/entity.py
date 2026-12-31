"""Base entity for a chart."""

from __future__ import annotations

from typing import override

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from custom_components.fertility_chart.const import DOMAIN
from custom_components.fertility_chart.coordinator import ChartCoordinator, ChartState


class ChartEntity(CoordinatorEntity[ChartCoordinator]):
    """An entity on the chart's service device."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: ChartCoordinator, key: str) -> None:
        super().__init__(coordinator)
        entry = coordinator.config_entry
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_translation_key = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
            entry_type=DeviceEntryType.SERVICE,
        )
        self._read_chart(coordinator.data)

    @callback
    @override
    def _handle_coordinator_update(self) -> None:
        """Read the new chart and publish the state."""
        self._read_chart(self.coordinator.data)
        super()._handle_coordinator_update()

    def _read_chart(self, state: ChartState) -> None:
        """Set the entity's value from the chart."""
        raise NotImplementedError
