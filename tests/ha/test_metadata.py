"""Translations, icons, action descriptions, and versions agree with the code."""

from __future__ import annotations

import json
import re
import tomllib
from pathlib import Path
from typing import Final

import yaml

from custom_components.fertility_chart.chart import DayType, Observation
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

    def test_versions_match(self) -> None:
        """The card's cache key changes with every release."""
        manifest = json.loads((INTEGRATION / "manifest.json").read_text(encoding="utf-8"))
        project = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))

        assert manifest["version"] == project["project"]["version"]

    def test_card_knows_every_field_and_day_type(self) -> None:
        """The cards check the same names, in the same order, as the Python code."""
        source = (ROOT / "frontend" / "src" / "chart" / "models.ts").read_text(encoding="utf-8")
        day_types = re.search(r"dayType = z\.enum\(\[(.*?)\]\)", source, re.DOTALL)
        fields = re.search(r"observation = z\.object\(\{(.*?)\}\)", source, re.DOTALL)

        assert day_types is not None
        assert fields is not None
        assert re.findall(r'"(\w+)"', day_types.group(1)) == list(DayType)
        assert re.findall(r"(\w+): z\.", fields.group(1)) == list(Observation.field_names())
