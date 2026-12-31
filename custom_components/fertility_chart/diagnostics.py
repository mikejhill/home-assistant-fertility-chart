"""Diagnostics that never include chart contents."""

from __future__ import annotations

from typing import Final

from homeassistant.core import HomeAssistant

from custom_components.fertility_chart.const import (
    CONF_ALLOWED_USERS,
    CONF_COLORS,
    CONF_COUNT_DAYS,
    RULE_SWITCHES,
)
from custom_components.fertility_chart.coordinator import ChartConfigEntry

SETTINGS: Final = (*RULE_SWITCHES, CONF_COUNT_DAYS, CONF_COLORS)


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant,  # noqa: ARG001 - HA signature
    entry: ChartConfigEntry,
) -> dict[str, int | bool | str]:
    """Return counts and settings only."""
    state = entry.runtime_data.data
    return {
        "cycles": len(state.cycles),
        "days": sum(len(cycle.days) for cycle in state.cycles),
        "review_items": len(state.review),
        "restricted_to_users": bool(entry.options.get(CONF_ALLOWED_USERS)),
        **{key: entry.options[key] for key in SETTINGS if key in entry.options},
    }
