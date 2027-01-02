"""Read a short typed reply, such as ``10KL x2`` or ``stretchy clear twice``, as a day's fields."""

from __future__ import annotations

import re
from typing import Final

from custom_components.fertility_chart.chart.exceptions import ChartValidationError

_PHRASES: Final = {"all day": "ad", "three times": "x3", "very light": "vl"}

_WORDS: Final = {
    "dry": "0",
    "damp": "2",
    "wet": "2W",
    "shiny": "4",
    "sticky": "6",
    "tacky": "8",
    "stretchy": "10",
    "once": "x1",
    "twice": "x2",
    "heavy": "H",
    "moderate": "M",
    "light": "L",
    "spotting": "VL",
    "peak": "P",
}

# Words that describe mucus. They follow a mucus code or word.
_DESCRIPTIONS: Final = {
    "brown": "B",
    "gummy": "G",
    "pasty": "P",
    "red": "R",
    "yellow": "Y",
    "cloudy": "C",
    "clear": "K",
    "lubricative": "L",
}

# No pattern reads 1, 2, or 3 as a day after Peak, because 2 also means damp.
_FIELDS: Final = (
    ("type", re.compile(r"(0|2W?|4|6|8|10(DL|SL|WL)?)[BCGKLPRY]*")),
    ("frequency", re.compile(r"x[123]|AD")),
    ("menses", re.compile(r"(H|M|L|VL)B?|B")),
    ("pain", re.compile(r"RAP|LAP")),
    ("peak", re.compile(r"P|Y")),
)


class QuickEntry:
    """Turn typed text into fields, or refuse it. Nothing is guessed."""

    @classmethod
    def read(cls, text: str) -> dict[str, str]:
        """Return the fields that the text names."""
        lowered = text.lower()
        for phrase, code in _PHRASES.items():
            lowered = lowered.replace(phrase, code)
        fields: dict[str, str] = {}
        for word in re.split(r"[\s,;+]+", lowered.strip()):
            if word in _DESCRIPTIONS and "type" in fields:
                fields["type"] += _DESCRIPTIONS[word]
                continue
            name, code = cls._field(word)
            if name in fields:
                raise ChartValidationError(f"“{text}” gives {name} twice")
            fields[name] = code
        return fields

    @staticmethod
    def _field(word: str) -> tuple[str, str]:
        """Return the field that a word belongs to, and its code."""
        code = _WORDS.get(word, word.upper())
        if re.fullmatch(r"X\d", code):
            code = code.lower()
        for name, pattern in _FIELDS:
            if pattern.fullmatch(code):
                return name, code
        raise ChartValidationError(f"“{word}” is not a code or word that the chart knows")
