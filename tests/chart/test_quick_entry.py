"""Typed replies become fields, or are refused."""

from __future__ import annotations

import pytest

from custom_components.fertility_chart.chart import ChartValidationError, QuickEntry


class TestQuickEntry:
    """Codes and plain words."""

    @pytest.mark.parametrize(
        ("text", "expected"),
        [
            ("10KL x2", {"type": "10KL", "frequency": "x2"}),
            ("0 ad", {"type": "0", "frequency": "AD"}),
            ("Dry, all day", {"type": "0", "frequency": "AD"}),
            ("stretchy clear lubricative twice", {"type": "10KL", "frequency": "x2"}),
            ("very light 2w X1", {"menses": "VL", "type": "2W", "frequency": "x1"}),
            ("light", {"menses": "L"}),
            ("LB rap", {"menses": "LB", "pain": "RAP"}),
            ("10k peak", {"type": "10K", "peak": "P"}),
            ("2", {"type": "2"}),
        ],
    )
    def test_reads(self, text: str, expected: dict[str, str]) -> None:
        """Case, commas, and order do not matter."""
        assert QuickEntry.read(text) == expected

    @pytest.mark.parametrize("text", ["", "hello", "clear", "1", "dry 10", "10 dr"])
    def test_refuses(self, text: str) -> None:
        """Unknown, ambiguous, or repeated text is never guessed."""
        with pytest.raises(ChartValidationError):
            QuickEntry.read(text)
