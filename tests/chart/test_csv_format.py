"""CSV export and import."""

from __future__ import annotations

from datetime import date, timedelta

import pytest
from hypothesis import given
from hypothesis import strategies as st

from custom_components.fertility_chart.chart.csv_format import ChartCsv
from custom_components.fertility_chart.chart.cycles import CycleBuilder
from custom_components.fertility_chart.chart.exceptions import ChartImportError
from custom_components.fertility_chart.chart.model import Observation
from custom_components.fertility_chart.chart.rules import RuleSet

START = date(2024, 1, 1)
HEADER = "date,cycle_start,type,frequency,menses,pain,intercourse,peak,notes\n"
TEXT = st.text(st.characters(exclude_categories=["Cs", "Cc"]), max_size=30)


class TestRoundTrip:
    """What is exported can be imported again."""

    # Static: mutmut runs the suite twice in one process, and Hypothesis rejects a new instance.
    @staticmethod
    @given(st.lists(st.tuples(TEXT, TEXT), min_size=1, max_size=20))
    def test_export_then_import_is_lossless(rows: list[tuple[str, str]]) -> None:
        """Any text survives, including separators and quotes."""
        days = {
            START + timedelta(days=i): Observation.from_mapping({"type": f"0{a}", "notes": b})
            for i, (a, b) in enumerate(rows)
        }
        cycles = CycleBuilder(RuleSet(sticky_is_peak_type=False)).build(days, [START])

        imported = ChartCsv.read(ChartCsv.write(cycles))

        assert imported.days == days
        assert imported.starts == {START}


class TestRejection:
    """A file with any mistake is refused, with the reason."""

    @pytest.mark.parametrize(
        ("body", "message"),
        [
            ("", "no days"),
            ("2024-13-01,2024-01-01,0,,,,,,\n", "Line 2"),
            ("2023-12-31,2024-01-01,0,,,,,,\n", "before its cycle start"),
            ("2024-01-01,2024-01-01,0,,,,,,\n" * 2, "appears twice"),
            ("2024-01-01,2024-01-01,,,,,,,\n", "nothing recorded"),
            (
                "2024-01-05,2024-01-01,0,,,,,,\n2024-01-06,2024-01-02,0,,,,,,\n",
                "falls in 2024-01-02",
            ),
        ],
    )
    def test_bad_rows(self, body: str, message: str) -> None:
        """Each mistake is named."""
        with pytest.raises(ChartImportError, match=message):
            ChartCsv.read(HEADER + body)

    def test_missing_columns(self) -> None:
        """Another program's CSV is refused."""
        with pytest.raises(ChartImportError, match="Missing columns: cycle_start"):
            ChartCsv.read("date,type\n2024-01-01,0\n")
