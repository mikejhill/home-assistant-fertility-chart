"""Backup hooks: include a consistent copy of every chart in each backup."""

from __future__ import annotations

from homeassistant.core import HomeAssistant

from custom_components.fertility_chart.access import ChartAccess


async def async_pre_backup(hass: HomeAssistant) -> None:
    """Copy each chart, so a save during the backup cannot leave a torn file as the only copy."""
    for chart in ChartAccess.available(hass, user_id=None):
        await chart.snapshot()


async def async_post_backup(hass: HomeAssistant) -> None:
    """Do nothing; the copy stays for the next restore."""
