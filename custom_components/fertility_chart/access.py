"""Find a chart for a request and check that the user may use it."""

from __future__ import annotations

from homeassistant.core import HomeAssistant

from custom_components.fertility_chart.chart.exceptions import ChartValidationError
from custom_components.fertility_chart.const import DOMAIN
from custom_components.fertility_chart.coordinator import ChartCoordinator


class ChartAccess:
    """Resolve charts for actions and cards."""

    @staticmethod
    def available(hass: HomeAssistant, user_id: str | None) -> list[ChartCoordinator]:
        """Return the loaded charts that the user may use."""
        charts = [e.runtime_data for e in hass.config_entries.async_loaded_entries(DOMAIN)]
        return [c for c in charts if isinstance(c, ChartCoordinator) and c.allows(user_id)]

    @classmethod
    def resolve(
        cls, hass: HomeAssistant, entry_id: str | None, user_id: str | None
    ) -> ChartCoordinator:
        """Return the named chart, or the only one when none is named."""
        charts = cls.available(hass, user_id)
        if entry_id is not None:
            charts = [c for c in charts if c.config_entry.entry_id == entry_id]
        if not charts:
            raise ChartValidationError("No chart is available to you")
        if len(charts) > 1:
            raise ChartValidationError("Choose a chart; there is more than one")
        return charts[0]
