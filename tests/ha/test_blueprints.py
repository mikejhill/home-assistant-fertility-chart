"""The automation blueprints, running against a real chart."""

from __future__ import annotations

import asyncio
import shutil
from collections.abc import AsyncIterator
from datetime import datetime, timedelta
from pathlib import Path
from typing import Final

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.fertility_chart.coordinator import ChartCoordinator

BLUEPRINTS: Final = Path(__file__).resolve().parents[2] / "blueprints" / "automation"
TODAY: Final = "2024-01-20"


class Home:
    """A home with a chart, a phone, a person, and one automation."""

    def __init__(
        self, hass: HomeAssistant, chart: ChartCoordinator, freezer: FrozenDateTimeFactory
    ) -> None:
        self._hass = hass
        self._freezer = freezer
        self.chart = chart
        self.sent: list[ServiceCall] = async_mock_service(hass, "notify", "mobile_app_test_phone")

    async def start(self, blueprint: str, inputs: dict[str, object], *, began: int = 5) -> None:
        """Set up an automation from a blueprint, some days into a cycle."""
        folder = Path(self._hass.config.path("blueprints", "automation"))
        await self._hass.async_add_executor_job(
            lambda: (folder.mkdir(parents=True), shutil.copy(BLUEPRINTS / blueprint, folder))
        )
        entry = MockConfigEntry(domain="mobile_app")
        entry.add_to_hass(self._hass)
        phone = dr.async_get(self._hass).async_get_or_create(
            config_entry_id=entry.entry_id, identifiers={("mobile_app", "x")}, name="Test Phone"
        )
        self._hass.states.async_set("zone.home", "0", {"longitude": -75.0, "latitude": 40.0})
        self.move("home", -75.0)
        self._hass.states.async_set("script.bedtime", "off")
        await self.chart.start_cycle(dt_util.now().date() - timedelta(days=began), source="test")
        use = {
            "path": blueprint,
            "input": {
                "chart": self.chart.config_entry.entry_id,
                "phones": [phone.id],
                "dashboard": "/fertility",
                **inputs,
            },
        }
        assert await async_setup_component(
            self._hass, "automation", {"automation": {"alias": "Test", "use_blueprint": use}}
        )
        await self._hass.async_block_till_done()

    def move(self, place: str, longitude: float) -> None:
        """Put the person somewhere."""
        self._hass.states.async_set("person.test", place, {"longitude": longitude})

    async def bedtime(self) -> None:
        """Run the bedtime script."""
        for state in ("off", "on"):
            self._hass.states.async_set("script.bedtime", state)
        await self._hass.async_block_till_done()

    async def at(self, moment: str) -> None:
        """Move the clock to a local time."""
        when = datetime.fromisoformat(moment).replace(tzinfo=dt_util.get_default_time_zone())
        self._freezer.move_to(when)
        async_fire_time_changed(self._hass, when)
        await self._settle()

    @staticmethod
    async def _settle() -> None:
        """Let automations run up to their next delay, which async_block_till_done would await."""
        for _ in range(200):
            await asyncio.sleep(0)

    async def press(self, kind: str, reply: str | None = None) -> None:
        """Press a button of the last notification."""
        action = next(
            button["action"]
            for button in self.sent[-1].data["data"]["actions"]
            if button["action"].startswith(kind)
        )

        @callback
        def press() -> None:
            self._hass.bus.async_fire(
                "mobile_app_notification_action",
                {"action": action, **({} if reply is None else {"reply_text": reply})},
            )

        press()
        if kind == "FC_LATER":
            await self._settle()
        else:
            await self._hass.async_block_till_done()


@pytest.fixture
async def home(
    hass: HomeAssistant, chart: ChartCoordinator, frozen_time: FrozenDateTimeFactory
) -> AsyncIterator[Home]:
    """A home without an automation yet. Its timers stop with the test."""
    yield Home(hass, chart, frozen_time)
    await hass.services.async_call(
        "automation", "turn_off", {"entity_id": "automation.test"}, blocking=True
    )


REMINDER: Final[dict[str, object]] = {"person": "person.test", "bedtime": ["script.bedtime"]}


class TestBedtimeReminder:
    """One question at the end of the day."""

    async def test_bedtime_asks_with_details_and_buttons(self, home: Home) -> None:
        """The notification says what is open and offers three answers."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        for day in (15, 16, 17, 19):
            date = dt_util.now().date().replace(day=day)
            await home.chart.save_day(date, {"type": "8"}, source="test")

        await home.bedtime()

        (sent,) = home.sent
        assert sent.data["title"] == "Sat, Jan 20 · Cycle Day 6"
        assert sent.data["message"] == (
            "Nothing is recorded for this day yet. The day before: mucus. "
            "Also missing this cycle: 1 (Jan 18). Fertile."
        )
        assert sent.data["data"]["visibility"] == "private"
        assert sent.data["data"]["url"] == f"/fertility?day={TODAY}"
        assert [b["title"] for b in sent.data["data"]["actions"]] == [
            "Dry, All Day",
            "Type It",
            "Later",
        ]

    async def test_recorded_day_stays_silent(self, home: Home) -> None:
        """Nobody is asked about a day that is done."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.chart.save_day(dt_util.now().date(), {"type": "0"}, source="test")

        await home.bedtime()
        await home.at("2024-01-20T23:00:00")

        assert home.sent == []

    async def test_after_midnight_it_asks_about_the_evening_before(self, home: Home) -> None:
        """A late bedtime belongs to the day that just ended."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.at("2024-01-21T01:20:00")

        await home.bedtime()
        await home.press("FC_DRY")

        assert home.chart.observation(dt_util.now().date() - timedelta(days=1)).type == "0"
        assert home.chart.observation(dt_util.now().date()).is_empty

    async def test_latest_hour_covers_a_missed_bedtime(self, home: Home) -> None:
        """At home, one fixed hour is the safety net."""
        await home.start("bedtime_reminder.yaml", REMINDER)

        await home.at("2024-01-20T22:00:00")
        assert home.sent == []
        await home.at("2024-01-20T23:00:00")

        assert len(home.sent) == 1

    async def test_a_second_bedtime_asks_again_only_after_a_while(self, home: Home) -> None:
        """A script that runs twice does not ask twice, and neither does the fixed hour."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.bedtime()
        await home.at("2024-01-20T21:10:00")
        await home.bedtime()
        await home.at("2024-01-20T23:00:00")
        assert len(home.sent) == 1

        await home.at("2024-01-21T00:30:00")
        await home.bedtime()

        assert len(home.sent) == 2

    @pytest.mark.parametrize(
        ("longitude", "offset", "moment"),
        [
            pytest.param(-118.2, None, "2024-01-21T01:00:00", id="west-by-location"),
            pytest.param(-118.2, -28800000, "2024-01-21T01:00:00", id="west-by-sensor"),
            pytest.param(2.3, 3600000, "2024-01-20T16:00:00", id="east-by-sensor"),
        ],
    )
    async def test_travel_uses_the_local_evening(
        self,
        hass: HomeAssistant,
        home: Home,
        freezer: FrozenDateTimeFactory,
        longitude: float,
        offset: int | None,
        moment: str,
    ) -> None:
        """Away from home it is 22:00 there that counts, and the date there."""
        if moment.startswith("2024-01-20"):
            freezer.move_to("2024-01-20T20:30:00+00:00")
        await home.start("bedtime_reminder.yaml", {**REMINDER, "time_zone": ["sensor.zone"]})
        if offset is not None:
            hass.states.async_set("sensor.zone", "Zone", {"utc_offset": offset})
        home.move("not_home", longitude)
        await home.bedtime()
        assert home.sent == []

        await home.at(moment)

        assert len(home.sent) == 1
        assert home.sent[0].data["data"]["url"].endswith(TODAY)

    async def test_dry_button_records_the_day(self, home: Home) -> None:
        """One tap is enough, and the notification says what was saved."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.bedtime()

        await home.press("FC_DRY")

        recorded = home.chart.observation(dt_util.now().date())
        assert (recorded.type, recorded.frequency) == ("0", "AD")
        assert home.sent[-1].data["title"] == "Recorded for Sat, Jan 20"
        assert home.sent[-1].data["message"] == "Dry, all day"
        assert home.sent[-1].data["data"]["actions"] == []

    async def test_dry_button_keeps_an_entry_made_elsewhere(self, home: Home) -> None:
        """An old notification cannot overwrite a record."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.bedtime()
        await home.chart.save_day(dt_util.now().date(), {"type": "10K"}, source="test")

        await home.press("FC_DRY")

        assert home.chart.observation(dt_util.now().date()).type == "10K"
        assert home.sent[-1].data["message"] == "This day was recorded already."

    async def test_typed_answer_is_recorded(self, home: Home) -> None:
        """Codes and words can be typed into the notification."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.bedtime()

        await home.press("FC_TYPE", "stretchy clear twice")

        assert home.chart.observation(dt_util.now().date()).type == "10K"
        assert home.sent[-1].data["message"] == "10K x2"

    async def test_unreadable_answer_asks_again(self, home: Home) -> None:
        """Nothing is saved, and the buttons come back."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.bedtime()

        await home.press("FC_TYPE", "hello")

        assert home.chart.observation(dt_util.now().date()).is_empty
        assert home.sent[-1].data["message"].startswith("That could not be read")
        assert len(home.sent[-1].data["data"]["actions"]) == 3

    async def test_later_asks_again(self, home: Home) -> None:
        """The same question returns after the chosen time."""
        await home.start("bedtime_reminder.yaml", REMINDER)
        await home.bedtime()
        await home.press("FC_LATER")
        assert len(home.sent) == 1

        await home.at("2024-01-20T21:31:00")

        assert len(home.sent) == 2


ALERTS: Final[dict[str, object]] = {
    "menses_expected": "binary_sensor.test_chart_menses_expected",
    "fertility": "sensor.test_chart_fertility",
    "concerns": "sensor.test_chart_concerns",
}


class TestAlerts:
    """News from the chart."""

    async def test_fertile_time_begins_and_ends_once(self, home: Home) -> None:
        """Each change is told one time."""
        await home.start("chart_alerts.yaml", ALERTS)
        for day in (15, 16, 17, 18, 19):
            await home.chart.save_day(
                dt_util.now().date().replace(day=day), {"type": "0"}, source="test"
            )
        today = dt_util.now().date()
        assert home.sent == []

        await home.chart.save_day(today, {"type": "0"}, source="test")
        await home.chart.save_day(today, {"type": "10K"}, source="test")
        await home.chart.save_day(today, {"frequency": "x2"}, source="test")
        await home.chart.save_day(today, {"type": "0"}, source="test")

        await home.chart.hass.async_block_till_done()
        assert [call.data["message"] for call in home.sent] == [
            "Fertile from today's record on, by the charting rules.",
            "The fertile time ends at the end of the day, if it stays dry.",
        ]

    async def test_menses_expected_waits_for_the_morning(self, home: Home) -> None:
        """The date changes at midnight, and the phone stays quiet until eight."""
        today = dt_util.now().date()
        for days_ago in (27 + 84, 27 + 56, 27 + 28):
            await home.chart.start_cycle(today - timedelta(days=days_ago), source="test")
        await home.start("chart_alerts.yaml", ALERTS, began=27)

        await home.at("2024-01-21T00:00:01")
        assert home.sent == []
        await home.at("2024-01-21T08:00:00")

        (sent,) = home.sent
        assert sent.data["message"] == (
            "Menses can be expected from Jan 21 to Jan 21, going by 3 recent cycles."
        )

    async def test_new_concern_is_told_in_words(self, home: Home) -> None:
        """A concern says what to ask about."""
        await home.start("chart_alerts.yaml", ALERTS)
        today = dt_util.now().date()
        first = today - timedelta(days=5)
        await home.chart.save_day(first, {"menses": "M"}, source="test")
        await home.chart.save_day(first + timedelta(days=1), {"type": "0"}, source="test")

        await home.chart.save_day(first + timedelta(days=3), {"menses": "L"}, source="test")
        await home.chart.hass.async_block_till_done()

        assert any(
            "Bleeding was recorded after the first flow" in c.data["message"] for c in home.sent
        )
