"""Config flow: name a chart, then choose its rules and who may open it."""

from __future__ import annotations

from collections.abc import Mapping
from typing import override

import probatio as vol
from homeassistant.config_entries import (
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.const import CONF_NAME
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    TextSelector,
)
from homeassistant.util import slugify

from custom_components.fertility_chart.const import (
    CONF_ALLOWED_USERS,
    CONF_SLUG,
    CONF_STICKY_IS_PEAK_TYPE,
    DOMAIN,
)
from custom_components.fertility_chart.coordinator import ChartConfigEntry


class ChartConfigFlow(ConfigFlow, domain=DOMAIN):
    """Create a chart, or reopen one whose database is still in the config folder."""

    VERSION = 1

    @staticmethod
    @callback
    @override
    def async_get_options_flow(config_entry: ChartConfigEntry) -> ChartOptionsFlow:
        """Return the options flow."""
        return ChartOptionsFlow()

    @override
    async def async_step_user(
        self, user_input: Mapping[str, str] | None = None
    ) -> ConfigFlowResult:
        """Ask for the chart's name."""
        errors: dict[str, str] = {}
        if user_input is not None:
            name = user_input[CONF_NAME].strip()
            slug = slugify(name, separator="_") if name else ""
            if slug and slug != "unknown":
                await self.async_set_unique_id(slug)
                self._abort_if_unique_id_configured()
                return self.async_create_entry(title=name, data={CONF_SLUG: slug})
            errors[CONF_NAME] = "invalid_name"
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {vol.Required(CONF_NAME, default="Fertility Chart"): TextSelector()}
            ),
            errors=errors,
        )


class ChartOptionsFlow(OptionsFlowWithReload):
    """Change the rules and the allowed users."""

    async def async_step_init(
        self, user_input: Mapping[str, bool | list[str]] | None = None
    ) -> ConfigFlowResult:
        """Show and save the options."""
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        users = [
            SelectOptionDict(value=user.id, label=user.name or user.id)
            for user in await self.hass.auth.async_get_users()
            if user.is_active and not user.system_generated
        ]
        schema = vol.Schema(
            {
                vol.Required(CONF_STICKY_IS_PEAK_TYPE, default=False): BooleanSelector(),
                vol.Optional(CONF_ALLOWED_USERS, default=[]): SelectSelector(
                    SelectSelectorConfig(options=users, multiple=True)
                ),
            }
        )
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(schema, self.config_entry.options),
        )
