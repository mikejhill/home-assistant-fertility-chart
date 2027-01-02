"""Actions for automations, scripts, and maintenance."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, Coroutine
from datetime import timedelta
from typing import Final

import probatio as vol
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util

from custom_components.fertility_chart.access import ChartAccess
from custom_components.fertility_chart.chart import (
    ChartError,
    ChartImportError,
    ChartValidationError,
    Observation,
    QuickEntry,
)
from custom_components.fertility_chart.const import DOMAIN
from custom_components.fertility_chart.coordinator import ChartCoordinator
from custom_components.fertility_chart.outlook_text import OutlookText

type Action = Callable[[ChartCoordinator, ServiceCall], Awaitable[ServiceResponse]]

_ENTRY: Final = {vol.Optional("config_entry_id"): cv.string}
_DATE: Final = {vol.Required("date"): cv.date}


class ChartActions:
    """Implementations of every action."""

    @staticmethod
    async def log_day(chart: ChartCoordinator, call: ServiceCall) -> None:
        """Change the given fields of a day; today by default."""
        changes = {name: call.data[name] for name in Observation.field_names() if name in call.data}
        if not changes:
            raise ChartValidationError("Give at least one field to record")
        await chart.save_day(call.data.get("date", dt_util.now().date()), changes, source="action")

    @staticmethod
    async def log_text(chart: ChartCoordinator, call: ServiceCall) -> ServiceResponse:
        """Record a short typed text, such as a reply to a notification."""
        fields = QuickEntry.read(call.data["text"])
        day = call.data.get("date", dt_util.now().date())
        await chart.save_day(day, fields, source="action")
        return {"date": day.isoformat(), "recorded": " ".join(fields.values())}

    @staticmethod
    async def clear_day(chart: ChartCoordinator, call: ServiceCall) -> None:
        """Empty a day and keep its earlier versions."""
        await chart.clear_day(call.data["date"], source="action")

    @staticmethod
    async def get_status(chart: ChartCoordinator, call: ServiceCall) -> ServiceResponse:
        """Return what the chart says about a day; today by default."""
        day = call.data.get("date", dt_util.now().date())
        previous = chart.outlook(day - timedelta(days=1))
        return OutlookText.status(chart.outlook(day), previous)

    @staticmethod
    async def start_cycle(chart: ChartCoordinator, call: ServiceCall) -> None:
        """Begin a cycle; today by default."""
        await chart.start_cycle(call.data.get("date", dt_util.now().date()), source="action")

    @staticmethod
    async def remove_cycle_start(chart: ChartCoordinator, call: ServiceCall) -> None:
        """Join a cycle to the one before it."""
        await chart.remove_cycle_start(call.data["date"], source="action")

    @staticmethod
    async def import_chart(chart: ChartCoordinator, call: ServiceCall) -> ServiceResponse:
        """Import a CSV file from the import folder."""
        changed = await chart.import_file(call.data["filename"], overwrite=call.data["overwrite"])
        return {"days_changed": changed}

    @staticmethod
    async def export_chart(chart: ChartCoordinator, call: ServiceCall) -> ServiceResponse:  # noqa: ARG004 - shared signature
        """Export the chart and its full history."""
        csv_path, json_path = await chart.export()
        return {"csv": str(csv_path), "json": str(json_path)}


ACTIONS: Final[dict[str, tuple[Action, vol.Schema, SupportsResponse]]] = {
    "log_day": (
        ChartActions.log_day,
        vol.Schema(
            {
                **_ENTRY,
                vol.Optional("date"): cv.date,
                **{vol.Optional(name): cv.string for name in Observation.field_names()},
            }
        ),
        SupportsResponse.NONE,
    ),
    "log_text": (
        ChartActions.log_text,
        vol.Schema({**_ENTRY, vol.Optional("date"): cv.date, vol.Required("text"): cv.string}),
        SupportsResponse.OPTIONAL,
    ),
    "clear_day": (ChartActions.clear_day, vol.Schema({**_ENTRY, **_DATE}), SupportsResponse.NONE),
    "get_status": (
        ChartActions.get_status,
        vol.Schema({**_ENTRY, vol.Optional("date"): cv.date}),
        SupportsResponse.ONLY,
    ),
    "start_cycle": (
        ChartActions.start_cycle,
        vol.Schema({**_ENTRY, vol.Optional("date"): cv.date}),
        SupportsResponse.NONE,
    ),
    "remove_cycle_start": (
        ChartActions.remove_cycle_start,
        vol.Schema({**_ENTRY, **_DATE}),
        SupportsResponse.NONE,
    ),
    "import_chart": (
        ChartActions.import_chart,
        vol.Schema(
            {
                **_ENTRY,
                vol.Required("filename"): cv.string,
                vol.Optional("overwrite", default=False): cv.boolean,
            }
        ),
        SupportsResponse.OPTIONAL,
    ),
    "export_chart": (
        ChartActions.export_chart,
        vol.Schema(_ENTRY),
        SupportsResponse.OPTIONAL,
    ),
}


class ChartServices:
    """Register the actions and translate chart errors."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def register(self) -> None:
        """Register every action."""
        for name, (action, schema, response) in ACTIONS.items():
            self._hass.services.async_register(
                DOMAIN, name, self._handler(action), schema=schema, supports_response=response
            )

    def _handler(
        self, action: Action
    ) -> Callable[[ServiceCall], Coroutine[object, object, ServiceResponse]]:
        """Resolve the chart, run the action, and translate errors."""

        async def handle(call: ServiceCall) -> ServiceResponse:
            try:
                chart = ChartAccess.resolve(
                    self._hass, call.data.get("config_entry_id"), call.context.user_id
                )
                return await action(chart, call)
            except (ChartValidationError, ChartImportError) as err:
                raise ServiceValidationError(
                    translation_domain=DOMAIN,
                    translation_key="invalid_request",
                    translation_placeholders={"error": str(err)},
                ) from err
            except (ChartError, OSError) as err:
                raise HomeAssistantError(
                    translation_domain=DOMAIN,
                    translation_key="storage_failed",
                    translation_placeholders={"error": str(err)},
                ) from err

        return handle
