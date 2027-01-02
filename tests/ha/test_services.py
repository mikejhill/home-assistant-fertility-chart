"""Actions: recording, cycles, import, and export."""

from __future__ import annotations

import asyncio
import json
from datetime import date
from pathlib import Path

import pytest
from homeassistant.core import Context, HomeAssistant, ServiceResponse
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from pytest_homeassistant_custom_component.common import MockConfigEntry, MockUser

from custom_components.fertility_chart.const import CONF_ALLOWED_USERS, DOMAIN
from custom_components.fertility_chart.coordinator import ChartCoordinator

TODAY = date(2024, 1, 20)
CSV = (
    "date,cycle_start,type,frequency,menses,pain,intercourse,peak,notes\n"
    "2024-01-01,2024-01-01,,,H,,,,\n"
    "2024-01-02,2024-01-01,0,AD,,,,,ok\n"
)


class Actions:
    """Call the integration's actions."""

    @staticmethod
    async def call(
        hass: HomeAssistant, name: str, data: dict[str, str | bool], *, response: bool = False
    ) -> ServiceResponse:
        """Call an action and wait for it."""
        return await hass.services.async_call(
            DOMAIN, name, data, blocking=True, return_response=response
        )


class TestLogDay:
    """Recording a day."""

    async def test_only_given_fields_change(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Other fields stay, and an empty value clears its field."""
        await Actions.call(hass, "start_cycle", {"date": "2024-01-01"})
        await Actions.call(hass, "log_day", {"type": "10K", "notes": "x"})
        await Actions.call(hass, "log_day", {"frequency": "x1", "notes": ""})

        assert {k: v for k, v in chart.observation(TODAY).as_dict().items() if v} == {
            "type": "10K",
            "frequency": "x1",
        }

    async def test_saving_the_same_values_adds_no_version(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Repeated taps do not fill the history."""
        await Actions.call(hass, "start_cycle", {})
        for _ in range(3):
            await Actions.call(hass, "log_day", {"type": "0"})

        assert len(await chart.history(TODAY)) == 1

    @pytest.mark.parametrize(
        ("action", "data", "message"),
        [
            ("log_day", {"type": "0", "date": "2024-01-21"}, "future"),
            ("log_day", {"type": "0", "date": "2023-12-31"}, "Start a cycle"),
            ("log_day", {}, "at least one field"),
            ("log_day", {"type": "0" * 101}, "longer than 100"),
            ("start_cycle", {"date": "2024-01-01"}, "already starts"),
            ("start_cycle", {"date": "2024-02-01"}, "future"),
            ("remove_cycle_start", {"date": "2024-01-05"}, "No cycle starts"),
            ("import_chart", {"filename": "../secrets.yaml"}, "is not in"),
        ],
    )
    async def test_mistakes_are_explained(
        self,
        hass: HomeAssistant,
        chart: ChartCoordinator,
        action: str,
        data: dict[str, str | bool],
        message: str,
    ) -> None:
        """A bad request changes nothing and says why."""
        await chart.start_cycle(date(2024, 1, 1), source="test")

        with pytest.raises(ServiceValidationError) as caught:
            await Actions.call(hass, action, data)

        assert message in str((caught.value.translation_placeholders or {})["error"])
        assert chart.store.load_days() == {}


class TestCycles:
    """Joining cycles."""

    async def test_joining_keeps_every_day(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """A cycle that was split by mistake becomes one."""
        for start in ("2024-01-01", "2024-01-10"):
            await Actions.call(hass, "start_cycle", {"date": start})
            await Actions.call(hass, "log_day", {"date": start, "type": "0"})

        await Actions.call(hass, "remove_cycle_start", {"date": "2024-01-10"})

        (cycle,) = chart.data.cycles
        assert [d.cycle_day for d in cycle.days] == [1, 10]

    async def test_first_cycle_with_days_cannot_be_joined(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Days are never left without a cycle."""
        await Actions.call(hass, "start_cycle", {})
        await Actions.call(hass, "log_day", {"type": "0"})

        with pytest.raises(ServiceValidationError):
            await Actions.call(hass, "remove_cycle_start", {"date": "2024-01-20"})


class TestFiles:
    """Import and export."""

    @staticmethod
    def place(chart: ChartCoordinator, text: str) -> None:
        """Put a file in the import folder."""
        folder: Path = chart.store.path.parent / "import"
        folder.mkdir(exist_ok=True)
        (folder / "chart.csv").write_text(text, encoding="utf-8")

    @staticmethod
    def read(path: object) -> str:
        """Read an exported file."""
        return Path(str(path)).read_text(encoding="utf-8")

    async def test_import_is_complete_and_repeatable(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """The second import finds nothing to change."""
        self.place(chart, CSV)

        first = await Actions.call(hass, "import_chart", {"filename": "chart.csv"}, response=True)
        second = await Actions.call(hass, "import_chart", {"filename": "chart.csv"}, response=True)

        assert (first, second) == ({"days_changed": 2}, {"days_changed": 0})
        assert chart.observation(date(2024, 1, 2)).notes == "ok"

    async def test_import_replaces_different_days_only_when_told(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Conflicts stop the import; overwriting keeps the earlier version."""
        await chart.start_cycle(date(2024, 1, 1), source="test")
        await chart.save_day(date(2024, 1, 1), {"menses": "L"}, source="test")
        self.place(chart, CSV)

        with pytest.raises(ServiceValidationError):
            await Actions.call(hass, "import_chart", {"filename": "chart.csv"})
        assert len(chart.store.load_days()) == 1

        await Actions.call(hass, "import_chart", {"filename": "chart.csv", "overwrite": True})
        assert [r.source for r in await chart.history(date(2024, 1, 1))] == ["import", "test"]

    async def test_future_days_are_refused(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """A wrong year in a file is caught."""
        self.place(chart, CSV.replace("2024-01-02", "2025-01-02"))

        with pytest.raises(ServiceValidationError):
            await Actions.call(hass, "import_chart", {"filename": "chart.csv"})

    async def test_unreadable_file_is_refused(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Text in another encoding is not guessed."""
        self.place(chart, "")
        (chart.store.path.parent / "import" / "chart.csv").write_bytes(b"\xff\xfe\x00")

        with pytest.raises(ServiceValidationError):
            await Actions.call(hass, "import_chart", {"filename": "chart.csv"})

    async def test_export_holds_every_version(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """The JSON file is a full copy of the record."""
        await Actions.call(hass, "start_cycle", {})
        for code in ("0", "10K"):
            await Actions.call(hass, "log_day", {"type": code})

        result = await Actions.call(hass, "export_chart", {}, response=True)

        assert result is not None
        texts = {kind: await asyncio.to_thread(self.read, result[kind]) for kind in ("json", "csv")}
        exported = json.loads(texts["json"])
        assert [row["type"] for row in exported["day_revision"]] == ["0", "10K"]
        assert "10K" in texts["csv"]


class TestAccess:
    """Who may use the actions."""

    async def test_other_users_are_refused(
        self,
        hass: HomeAssistant,
        chart: ChartCoordinator,
        config_entry: MockConfigEntry,
        hass_admin_user: MockUser,
    ) -> None:
        """A restricted chart is closed even to other administrators."""
        hass.config_entries.async_update_entry(
            config_entry, options={CONF_ALLOWED_USERS: ["someone else"]}
        )
        await hass.config_entries.async_reload(config_entry.entry_id)

        with pytest.raises(ServiceValidationError):
            await hass.services.async_call(
                DOMAIN,
                "start_cycle",
                {},
                blocking=True,
                context=Context(user_id=hass_admin_user.id),
            )

    async def test_two_charts_need_a_choice(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """An action never guesses between charts."""
        other = MockConfigEntry(domain=DOMAIN, title="Other", data={"slug": "other"})
        other.add_to_hass(hass)
        await hass.config_entries.async_setup(other.entry_id)

        with pytest.raises(ServiceValidationError):
            await Actions.call(hass, "start_cycle", {})
        await Actions.call(hass, "start_cycle", {"config_entry_id": other.entry_id})

        assert chart.data.cycles == ()
        assert len(other.runtime_data.data.cycles) == 1

    async def test_storage_failure_is_reported(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """A save that did not reach the disk is an error, and memory stays true to the disk."""
        chart.store.path.unlink()

        with pytest.raises(HomeAssistantError):
            await Actions.call(hass, "start_cycle", {})

        assert chart.data.cycles == ()


class TestQuickActions:
    """Actions made for notifications."""

    async def test_typed_text_is_recorded(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """A reply fills its fields and answers with the codes."""
        await Actions.call(hass, "start_cycle", {"date": "2024-01-01"})

        response = await Actions.call(
            hass, "log_text", {"date": "2024-01-19", "text": "stretchy clear twice"}, response=True
        )

        assert response == {"date": "2024-01-19", "recorded": "10K x2"}
        assert chart.observation(date(2024, 1, 19)).type == "10K"

    async def test_unknown_text_changes_nothing(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """A reply that cannot be read is an error."""
        await Actions.call(hass, "start_cycle", {"date": "2024-01-01"})

        with pytest.raises(ServiceValidationError):
            await Actions.call(hass, "log_text", {"text": "dry hello"})

        assert chart.observation(TODAY).is_empty

    async def test_cleared_day_keeps_its_versions(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Clearing adds a version instead of deleting."""
        await Actions.call(hass, "start_cycle", {"date": "2024-01-01"})
        await Actions.call(hass, "log_day", {"type": "8", "notes": "x"})

        await Actions.call(hass, "clear_day", {"date": TODAY.isoformat()})

        history = await chart.history(TODAY)
        assert chart.observation(TODAY).is_empty
        assert [revision.observation is None for revision in history] == [True, False]

    async def test_status_describes_a_day(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Yesterday can be asked about after midnight. Notes and intercourse stay out."""
        assert chart.data.current is None
        await Actions.call(hass, "start_cycle", {"date": "2024-01-17"})
        await Actions.call(hass, "log_day", {"date": "2024-01-17", "menses": "M", "notes": "priv"})
        await Actions.call(hass, "log_day", {"date": "2024-01-19", "type": "0", "intercourse": "I"})

        status = await Actions.call(hass, "get_status", {"date": "2024-01-19"}, response=True)

        assert status == {
            "date": "2024-01-19",
            "cycle_day": 3,
            "recorded": True,
            "codes": "0",
            "stamp": "green",
            "stamp_text": "Dry",
            "previous": {
                "date": "2024-01-18", "recorded": False, "codes": "", "stamp": None,
                "stamp_text": None,
            },
            "fertility": "unclear",
            "fertility_text": "Not enough recorded to say",
            "missing_days": ["2024-01-18"],
            "menses": None,
            "menses_expected": None,
            "concerns": [],
        }  # fmt: skip

    async def test_outlook_entities_follow_the_chart(
        self, hass: HomeAssistant, chart: ChartCoordinator
    ) -> None:
        """Automations can use fertility, menses dates, missing days, and concerns."""
        for start in ("2023-10-01", "2023-10-29", "2023-11-26", "2023-12-24"):
            await Actions.call(hass, "start_cycle", {"date": start})
        await Actions.call(hass, "log_day", {"type": "10K"})
        await hass.async_block_till_done()

        states = {
            name: hass.states.get(f"{domain}.test_chart_{name}")
            for domain, name in (
                ("sensor", "fertility"),
                ("sensor", "menses_earliest"),
                ("sensor", "menses_latest"),
                ("sensor", "missing_days"),
                ("sensor", "concerns"),
                ("binary_sensor", "menses_expected"),
            )
        }

        assert {name: state.state for name, state in states.items() if state} == {
            "fertility": "fertile",
            "menses_earliest": "2024-01-21",
            "menses_latest": "2024-01-21",
            "missing_days": "27",
            "concerns": "0",
            "menses_expected": "off",
        }
        assert chart.data.outlook.menses is not None
