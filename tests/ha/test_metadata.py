"""Translations, icons, action descriptions, and versions agree with the code."""

from __future__ import annotations

import json
import re
import tomllib
from pathlib import Path
from typing import Final

import yaml

from custom_components.fertility_chart.chart import (
    Concern,
    DayType,
    Fertility,
    Observation,
    Stamp,
    StampReason,
)
from custom_components.fertility_chart.const import (
    COLORS,
    CONF_ALLOWED_USERS,
    CONF_COLORS,
    CONF_COUNT_DAYS,
    RULE_SWITCHES,
)
from custom_components.fertility_chart.outlook_text import CONCERNS, FERTILITY, STAMPS
from custom_components.fertility_chart.sensor import SENSORS
from custom_components.fertility_chart.services import ACTIONS

ROOT: Final = Path(__file__).resolve().parents[2]
INTEGRATION: Final = ROOT / "custom_components" / "fertility_chart"


class TestMetadata:
    """Files that Home Assistant reads beside the code."""

    def test_translations_match_strings(self) -> None:
        """English is the source text."""
        strings = (INTEGRATION / "strings.json").read_text(encoding="utf-8")

        assert (INTEGRATION / "translations" / "en.json").read_text(encoding="utf-8") == strings

    def test_every_action_and_sensor_is_described(self) -> None:
        """No action, field, sensor, or state is without text and an icon."""
        strings = json.loads((INTEGRATION / "strings.json").read_text(encoding="utf-8"))
        icons = json.loads((INTEGRATION / "icons.json").read_text(encoding="utf-8"))
        services = yaml.safe_load((INTEGRATION / "services.yaml").read_text(encoding="utf-8"))

        assert set(ACTIONS) == set(services) == set(strings["services"]) == set(icons["services"])
        for name, service in services.items():
            assert set(service["fields"]) == set(strings["services"][name]["fields"])
        assert {s.key for s in SENSORS} == set(strings["entity"]["sensor"])
        assert {s.key for s in SENSORS} == set(icons["entity"]["sensor"])
        assert set(strings["entity"]["sensor"]["day_type"]["state"]) == set(DayType)
        assert set(strings["entity"]["sensor"]["stamp"]["state"]) == set(Stamp)
        assert set(strings["entity"]["sensor"]["fertility"]["state"]) == set(Fertility)

    def test_every_outlook_value_has_words(self) -> None:
        """Notifications and cards never show a bare key."""
        assert set(FERTILITY) == set(Fertility)
        assert set(STAMPS) == set(Stamp)
        assert set(CONCERNS) == set(Concern)

    def test_every_option_is_described(self) -> None:
        """No option is without a label, an explanation, or a name for each choice."""
        strings = json.loads((INTEGRATION / "strings.json").read_text(encoding="utf-8"))
        form = strings["options"]["step"]["init"]
        options = {CONF_COLORS, *RULE_SWITCHES, CONF_COUNT_DAYS, CONF_ALLOWED_USERS}

        assert set(form["data"]) == set(form["data_description"]) == options
        assert set(strings["selector"][CONF_COLORS]["options"]) == set(COLORS)

    def test_versions_match(self) -> None:
        """The card's cache key changes with every release."""
        manifest = json.loads((INTEGRATION / "manifest.json").read_text(encoding="utf-8"))
        project = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))

        assert manifest["version"] == project["project"]["version"]

    def test_card_knows_every_field_and_day_type(self) -> None:
        """The cards check the same names, in the same order, as the Python code."""
        source = (ROOT / "frontend" / "src" / "chart" / "models.ts").read_text(encoding="utf-8")
        fields = re.search(r"observation = z\.object\(\{(.*?)\}\)", source, re.DOTALL)

        for name, expected in (("dayType", DayType), ("stamp", Stamp), ("reason", StampReason)):
            values = re.search(rf"{name} = z\.enum\(\[(.*?)\]\)", source, re.DOTALL)
            assert values is not None, name
            assert re.findall(r'"(\w+)"', values.group(1)) == list(expected)
        assert fields is not None
        assert re.findall(r"(\w+): z\.", fields.group(1)) == list(Observation.field_names())
