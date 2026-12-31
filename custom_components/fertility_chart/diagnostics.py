"""Diagnostics that never include chart contents."""

from __future__ import annotations

from homeassistant.core import HomeAssistant

from custom_components.fertility_chart.const import CONF_ALLOWED_USERS, CONF_STICKY_IS_PEAK_TYPE
from custom_components.fertility_chart.coordinator import ChartConfigEntry


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant,  # noqa: ARG001 - HA signature
    entry: ChartConfigEntry,
) -> dict[str, int | bool]:
    """Return counts and settings only."""
    state = entry.runtime_data.data
    return {
        "cycles": len(state.cycles),
        "days": sum(len(cycle.days) for cycle in state.cycles),
        "review_items": len(state.review),
        "restricted_to_users": bool(entry.options.get(CONF_ALLOWED_USERS)),
        "sticky_is_peak_type": bool(entry.options.get(CONF_STICKY_IS_PEAK_TYPE)),
    }
