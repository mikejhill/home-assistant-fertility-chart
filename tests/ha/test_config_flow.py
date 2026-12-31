"""Creating a chart and changing its options."""

from __future__ import annotations

from datetime import date

from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry, MockUser

from custom_components.fertility_chart.chart import Stamp
from custom_components.fertility_chart.const import (
    CONF_ALLOWED_USERS,
    CONF_COLORS,
    CONF_COUNT_DAYS,
    CONF_STICKY_IS_PEAK_TYPE,
    DOMAIN,
)
from custom_components.fertility_chart.coordinator import ChartCoordinator


class TestCreate:
    """The user step."""

    async def test_name_creates_a_chart(self, hass: HomeAssistant) -> None:
        """A bad name is explained, then a good one creates the database."""
        form = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
        flow_id = form["flow_id"]

        rejected = await hass.config_entries.flow.async_configure(flow_id, {"name": "  "})
        created = await hass.config_entries.flow.async_configure(flow_id, {"name": "My Chart"})
        await hass.async_block_till_done()

        assert rejected["errors"] == {"name": "invalid_name"}
        assert created["type"] is FlowResultType.CREATE_ENTRY
        assert created["result"].runtime_data.store.path.name == "my_chart.db"
        assert created["result"].runtime_data.store.path.is_file()

    async def test_same_name_is_refused(
        self, hass: HomeAssistant, config_entry: MockConfigEntry
    ) -> None:
        """Two entries never share a database."""
        config_entry.add_to_hass(hass)

        result = await hass.config_entries.flow.async_init(
            DOMAIN, context={"source": SOURCE_USER}, data={"name": "test chart"}
        )

        assert result["type"] is FlowResultType.ABORT


class TestOptions:
    """The options step."""

    async def test_options_apply_after_reload(
        self,
        hass: HomeAssistant,
        chart: ChartCoordinator,
        config_entry: MockConfigEntry,
        hass_admin_user: MockUser,
    ) -> None:
        """Rules and access change without a restart."""
        await chart.start_cycle(date(2024, 1, 1), source="test")
        await chart.save_day(date(2024, 1, 10), {"type": "8C"}, source="test")
        await chart.save_day(date(2024, 1, 14), {"type": "0"}, source="test")
        form = await hass.config_entries.options.async_init(config_entry.entry_id)
        await hass.config_entries.options.async_configure(
            form["flow_id"],
            {
                CONF_COLORS: "day_types",
                CONF_STICKY_IS_PEAK_TYPE: True,
                CONF_COUNT_DAYS: 4.0,
                CONF_ALLOWED_USERS: [hass_admin_user.id],
            },
        )
        await hass.async_block_till_done()

        reloaded = config_entry.runtime_data
        assert reloaded is not chart
        assert reloaded.colors == "day_types"
        assert [d.stamp.stamp for d in reloaded.data.cycles[0].days if d.stamp] == [
            Stamp.WHITE_BABY,
            Stamp.GREEN_BABY,
        ]
        assert reloaded.allows(hass_admin_user.id)
        assert reloaded.allows(None)
        assert not reloaded.allows("someone else")
