"""Fixtures for tests that run inside Home Assistant."""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.fertility_chart.const import CONF_SLUG, DOMAIN
from custom_components.fertility_chart.coordinator import ChartCoordinator


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Load the integration from custom_components."""


@pytest.fixture(autouse=True)
def private_config(hass: HomeAssistant, tmp_path: Path) -> Iterator[None]:
    """Give every test its own configuration folder."""
    original = hass.config.config_dir
    hass.config.config_dir = str(tmp_path)
    yield
    hass.config.config_dir = original


@pytest.fixture(autouse=True)
async def frozen_time(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> FrozenDateTimeFactory:
    """Pin now to 2024-01-20 21:00 in New York, which is already the next day in UTC."""
    await hass.config.async_set_time_zone("America/New_York")
    freezer.move_to("2024-01-21T02:00:00+00:00")
    return freezer


@pytest.fixture
def config_entry() -> MockConfigEntry:
    """A chart that has not been created yet."""
    return MockConfigEntry(
        domain=DOMAIN, title="Test Chart", unique_id="test_chart", data={CONF_SLUG: "test_chart"}
    )


@pytest.fixture
async def chart(hass: HomeAssistant, config_entry: MockConfigEntry) -> ChartCoordinator:
    """A loaded, empty chart."""
    config_entry.add_to_hass(hass)
    assert await async_setup_component(hass, DOMAIN, {})
    await hass.async_block_till_done()
    coordinator = config_entry.runtime_data
    assert isinstance(coordinator, ChartCoordinator)
    return coordinator
