"""Day-type rules: precedence, the 6-and-8 setting, and code recognition."""

from __future__ import annotations

import pytest

from custom_components.fertility_chart.chart.model import DayType, Observation
from custom_components.fertility_chart.chart.rules import RuleSet


class TestClassify:
    """Classification of single days."""

    @pytest.mark.parametrize(
        ("observation", "expected"),
        [
            (Observation(peak="P", menses="H", type="10KL"), DayType.PEAK),
            (Observation(menses="VLB", type="10K", peak="1"), DayType.MENSES),
            (Observation(peak="Y2", type="8C"), DayType.YELLOW_PLUS),
            (Observation(peak="2", type="10KL"), DayType.PEAK_PLUS),
            (Observation(peak="Y", type="10C"), DayType.YELLOW),
            (Observation(type="10WL"), DayType.PEAK_TYPE),
            (Observation(type="6K"), DayType.PEAK_TYPE),
            (Observation(type="2W"), DayType.NORMAL),
            (Observation(type="0", frequency="AD"), DayType.NORMAL),
            (Observation(notes="P 10KL H"), None),
        ],
    )
    def test_first_matching_rule_wins(
        self, observation: Observation, expected: DayType | None
    ) -> None:
        """Rules apply in order, and notes never affect the result."""
        assert RuleSet(sticky_is_peak_type=False).classify(observation) is expected

    @pytest.mark.parametrize("code", ["6C", "8C", "8GC"])
    def test_sticky_setting_changes_only_cloudy_six_and_eight(self, code: str) -> None:
        """6 and 8 are peak-type only when the chart says so."""
        observation = Observation(type=code)

        assert RuleSet(sticky_is_peak_type=True).classify(observation) is DayType.PEAK_TYPE
        assert RuleSet(sticky_is_peak_type=False).classify(observation) is DayType.OTHER_MUCUS


class TestRecognition:
    """Detection of text that is not a known code."""

    def test_known_codes_pass(self) -> None:
        """Every documented code is recognized."""
        observation = Observation("10GCK", "x3", "VLB", "LAP", "[(I)]", "Y3", "anything")

        assert RuleSet.unrecognized_fields(observation) == ()

    def test_unknown_codes_are_named(self) -> None:
        """Typos and misplaced codes are reported by field."""
        observation = Observation("zz", "x9", "Q", "??", "II", "PP")

        assert RuleSet.unrecognized_fields(observation) == (
            "type",
            "frequency",
            "menses",
            "pain",
            "intercourse",
            "peak",
        )
