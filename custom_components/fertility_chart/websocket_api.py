"""WebSocket commands used by the cards."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from functools import wraps
from typing import Any, Final

import probatio as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import VolDictType

from custom_components.fertility_chart.access import ChartAccess
from custom_components.fertility_chart.chart import (
    ChartError,
    ChartValidationError,
    Cycle,
    Observation,
)
from custom_components.fertility_chart.const import DOMAIN
from custom_components.fertility_chart.coordinator import ChartCoordinator
from custom_components.fertility_chart.outlook_text import OutlookText

# Home Assistant types WebSocket messages as dict[str, Any].
type Message = dict[str, Any]
type Command = Callable[[ChartCoordinator, Message], Awaitable[object]]

_ENTRY: Final[VolDictType] = {vol.Optional("entry_id"): cv.string}
# Nested, because the message's own "type" would collide with the Type field.
_CHANGES: Final = vol.Schema({vol.Optional(name): cv.string for name in Observation.field_names()})


class ChartJson:
    """Shape chart data for the cards."""

    @staticmethod
    def summary(cycle: Cycle) -> dict[str, object]:
        """Return a cycle's summary."""
        return {
            "start": cycle.start.isoformat(),
            "length": cycle.length,
            "menses_days": cycle.menses_days,
            "intercourse_count": cycle.intercourse_count,
            "peak_days": cycle.peak_days,
            "final_peak_day": cycle.final_peak_day,
            "days_post_peak": cycle.days_post_peak,
        }

    @classmethod
    def cycle(cls, cycle: Cycle) -> dict[str, object]:
        """Return a cycle's summary and days."""
        days = [
            {
                "date": d.day.isoformat(),
                "cycle_day": d.cycle_day,
                "day_type": d.day_type,
                "stamp": d.stamp.stamp if d.stamp else None,
                "stamp_reason": d.stamp.reason if d.stamp else None,
                **d.observation.as_dict(),
            }
            for d in cycle.days
        ]
        return {**cls.summary(cycle), "days": days}


class ChartCommands:
    """Implementations of the card commands."""

    @staticmethod
    async def overview(chart: ChartCoordinator, msg: Message) -> object:  # noqa: ARG004 - shared signature
        """Return today, every cycle summary, and the review list."""
        state = chart.data
        return {
            "entry_id": chart.config_entry.entry_id,
            "title": chart.config_entry.title,
            "colors": chart.colors,
            "today": state.today.isoformat(),
            "outlook": OutlookText.json(state.outlook),
            "cycles": [ChartJson.summary(cycle) for cycle in reversed(state.cycles)],
            "review": [
                {"date": item.day.isoformat(), "field": item.field, "value": item.value}
                for item in state.review
            ],
        }

    @staticmethod
    async def cycles(chart: ChartCoordinator, msg: Message) -> object:
        """Return a page of cycles with their days, newest first."""
        newest_first = chart.data.cycles[::-1]
        page = newest_first[msg["offset"] : msg["offset"] + msg["limit"]]
        return {"total": len(newest_first), "cycles": [ChartJson.cycle(c) for c in page]}

    @staticmethod
    async def day(chart: ChartCoordinator, msg: Message) -> object:
        """Return a day's record and every earlier version."""
        return {
            "observation": chart.observation(msg["date"]).as_dict(),
            "history": [
                {
                    "recorded_at": revision.recorded_at,
                    "source": revision.source,
                    "observation": revision.observation.as_dict() if revision.observation else None,
                }
                for revision in await chart.history(msg["date"])
            ],
        }

    @staticmethod
    async def save_day(chart: ChartCoordinator, msg: Message) -> object:
        """Save the given fields of a day."""
        await chart.save_day(msg["date"], msg["changes"], source="card")
        return None

    @staticmethod
    async def start_cycle(chart: ChartCoordinator, msg: Message) -> object:
        """Begin a cycle."""
        await chart.start_cycle(msg["date"], source="card")
        return None


class ChartWebSocket:
    """Register the card commands with access checks and error translation."""

    @classmethod
    def register(cls, hass: HomeAssistant) -> None:
        """Register every command."""
        date: VolDictType = {vol.Required("date"): cv.date}
        page: VolDictType = {
            vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)),
            vol.Optional("limit", default=6): vol.All(int, vol.Range(min=1, max=50)),
        }
        cls._add(hass, "overview", ChartCommands.overview, {})
        cls._add(hass, "cycles", ChartCommands.cycles, page)
        cls._add(hass, "day", ChartCommands.day, date)
        changes = {vol.Required("changes"): _CHANGES}
        cls._add(hass, "save_day", ChartCommands.save_day, {**date, **changes})
        cls._add(hass, "start_cycle", ChartCommands.start_cycle, date)
        cls._add_subscribe(hass)

    @classmethod
    def _add(cls, hass: HomeAssistant, name: str, command: Command, schema: VolDictType) -> None:
        """Register one request-and-reply command."""

        @wraps(command)
        async def handle(hass: HomeAssistant, connection: ActiveConnection, msg: Message) -> None:
            try:
                chart = ChartAccess.resolve(hass, msg.get("entry_id"), connection.user.id)
                connection.send_result(msg["id"], await command(chart, msg))
            except ChartValidationError as err:
                connection.send_error(msg["id"], "invalid_request", str(err))
            except ChartError as err:
                connection.send_error(msg["id"], "storage_failed", str(err))

        full: VolDictType = {vol.Required("type"): f"{DOMAIN}/{name}", **_ENTRY, **schema}
        websocket_api.async_register_command(
            hass, websocket_api.websocket_command(full)(websocket_api.async_response(handle))
        )

    @staticmethod
    def _add_subscribe(hass: HomeAssistant) -> None:
        """Register the command that tells a card when to reload."""

        @callback
        def subscribe(hass: HomeAssistant, connection: ActiveConnection, msg: Message) -> None:
            """Send an event after every change to the chart."""
            try:
                chart = ChartAccess.resolve(hass, msg.get("entry_id"), connection.user.id)
            except ChartValidationError as err:
                connection.send_error(msg["id"], "invalid_request", str(err))
                return

            @callback
            def changed() -> None:
                connection.send_event(msg["id"], {"today": chart.data.today.isoformat()})

            connection.subscriptions[msg["id"]] = chart.async_add_listener(changed)
            connection.send_result(msg["id"])

        full: VolDictType = {vol.Required("type"): f"{DOMAIN}/subscribe", **_ENTRY}
        websocket_api.async_register_command(hass, websocket_api.websocket_command(full)(subscribe))
