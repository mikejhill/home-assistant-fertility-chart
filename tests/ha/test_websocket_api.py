"""Commands behind the cards."""

from __future__ import annotations

import json
from datetime import date

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.fertility_chart.const import CONF_ALLOWED_USERS
from custom_components.fertility_chart.coordinator import ChartCoordinator


class TestCommands:
    """A card's session."""

    async def test_record_and_read_back(
        self, hass: HomeAssistant, chart: ChartCoordinator, hass_ws_client: WebSocketGenerator
    ) -> None:
        """Starting, saving, reading, and live updates work together."""
        client = await hass_ws_client(hass)

        async def ask(command: str, **data: str | int | dict[str, str]) -> dict[str, object]:
            """Send a command and return the reply."""
            await client.send_json_auto_id({"type": f"fertility_chart/{command}", **data})
            reply = await client.receive_json()
            while reply["type"] == "event":
                reply = await client.receive_json()
            assert reply["success"], reply
            result = reply["result"]
            return {str(key): value for key, value in (result or {}).items()}

        await ask("subscribe")
        await ask("start_cycle", date="2024-01-01")
        await ask("save_day", date="2024-01-20", changes={"type": "10KL", "peak": "P"})
        overview = await ask("overview")
        page = await ask("cycles", limit=1)
        day = await ask("day", date="2024-01-20")

        assert overview["today"] == "2024-01-20"
        assert overview["cycles"] == [
            {
                "start": "2024-01-01",
                "length": 20,
                "menses_days": 0,
                "intercourse_count": 0,
                "peak_days": 1,
                "final_peak_day": 20,
                "days_post_peak": 0,
            }
        ]
        assert overview["colors"] == "stamps"
        assert page["total"] == 1
        assert '"stamp": "white_baby", "stamp_reason": "peak_day"' in json.dumps(page)
        assert day["observation"] == chart.observation(date(2024, 1, 20)).as_dict()

    async def test_errors_and_access(
        self,
        hass: HomeAssistant,
        chart: ChartCoordinator,
        config_entry: MockConfigEntry,
        hass_ws_client: WebSocketGenerator,
    ) -> None:
        """Mistakes are explained, and a restricted chart looks absent to others."""
        client = await hass_ws_client(hass)
        await client.send_json_auto_id(
            {"type": "fertility_chart/save_day", "date": "2024-01-20", "changes": {"x": "0"}}
        )
        assert (await client.receive_json())["error"]["code"] == "invalid_format"
        await client.send_json_auto_id(
            {"type": "fertility_chart/save_day", "date": "2024-01-20", "changes": {"notes": "x"}}
        )
        assert (await client.receive_json())["error"]["code"] == "invalid_request"

        hass.config_entries.async_update_entry(config_entry, options={CONF_ALLOWED_USERS: ["x"]})
        await hass.config_entries.async_reload(config_entry.entry_id)
        for command in ("overview", "subscribe"):
            await client.send_json_auto_id({"type": f"fertility_chart/{command}"})
            assert (await client.receive_json())["error"][
                "message"
            ] == "No chart is available to you"

    async def test_storage_failure(
        self, hass: HomeAssistant, chart: ChartCoordinator, hass_ws_client: WebSocketGenerator
    ) -> None:
        """A lost database is reported as such."""
        chart.store.path.unlink()
        client = await hass_ws_client(hass)

        await client.send_json_auto_id(
            {"type": "fertility_chart/start_cycle", "date": "2024-01-20"}
        )

        assert (await client.receive_json())["error"]["code"] == "storage_failed"
