"""The Fertility Chart integration: a permanent, local fertility chart."""

from __future__ import annotations

from hashlib import sha256
from pathlib import Path
from typing import Final

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from custom_components.fertility_chart.chart import ChartStorageError, ChartStore
from custom_components.fertility_chart.const import CONF_CREATED, DOMAIN
from custom_components.fertility_chart.coordinator import ChartConfigEntry, ChartCoordinator
from custom_components.fertility_chart.services import ChartServices
from custom_components.fertility_chart.websocket_api import ChartWebSocket

PLATFORMS: Final = [Platform.BINARY_SENSOR, Platform.SENSOR]
CONFIG_SCHEMA: Final = cv.config_entry_only_config_schema(DOMAIN)
CARD_FILE: Final = "fertility-chart.js"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:  # noqa: ARG001 - HA signature
    """Register actions, card commands, and the card script once."""
    ChartServices(hass).register()
    ChartWebSocket.register(hass)
    url = f"/{DOMAIN}/{CARD_FILE}"
    path = Path(__file__).parent / "frontend" / CARD_FILE
    await hass.http.async_register_static_paths(
        [StaticPathConfig(url, str(path), cache_headers=True)]
    )
    # Browsers keep the script for a month, so its address has to change with its contents.
    content = await hass.async_add_executor_job(path.read_bytes)
    add_extra_js_url(hass, f"{url}?v={sha256(content).hexdigest()[:12]}")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ChartConfigEntry) -> bool:
    """Open the chart database and set up platforms."""
    coordinator = ChartCoordinator(hass, entry)
    try:
        await hass.async_add_executor_job(
            _open_store, coordinator.store, entry.data.get(CONF_CREATED, False)
        )
        if not entry.data.get(CONF_CREATED):
            hass.config_entries.async_update_entry(entry, data={**entry.data, CONF_CREATED: True})
    except ChartStorageError as err:
        raise ConfigEntryError(
            translation_domain=DOMAIN,
            translation_key="storage_failed",
            translation_placeholders={"error": str(err)},
        ) from err
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    entry.async_on_unload(coordinator.track_midnight())
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ChartConfigEntry) -> bool:
    """Unload platforms. The database stays, also when the chart is removed."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


def _open_store(store: ChartStore, created: bool) -> None:  # noqa: FBT001 - executor job
    """Create the database once. A database that goes missing later is an error, not a new chart."""
    if not created and not store.path.exists():
        store.create()
    store.verify()
