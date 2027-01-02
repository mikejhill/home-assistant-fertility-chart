"""Put the outlook into words for notifications and cards."""

from __future__ import annotations

from typing import Final

from homeassistant.util.json import JsonObjectType, JsonValueType

from custom_components.fertility_chart.chart import ChartDay, Concern, Fertility, Outlook, Stamp

FERTILITY: Final = {
    Fertility.FERTILE: "Fertile",
    Fertility.INFERTILE_AT_END_OF_DAY: "Infertile at the end of the day, if it stays dry",
    Fertility.MARKED_YELLOW: "Marked yellow; follow your practitioner",
    Fertility.UNCLEAR: "Not enough recorded to say",
}

STAMPS: Final = {
    Stamp.RED: "Bleeding",
    Stamp.GREEN: "Dry",
    Stamp.GREEN_BABY: "Dry, in a count",
    Stamp.WHITE_BABY: "Mucus",
    Stamp.YELLOW: "Marked yellow",
    Stamp.YELLOW_BABY: "Marked yellow, in a count",
}

CONCERNS: Final = {
    Concern.LONG_MENSES: "The flow lasted more than 8 days.",
    Concern.OTHER_BLEEDING: (
        "Bleeding was recorded after the first flow. If it is a new period, start a new cycle."
    ),
    Concern.LATE_MENSES: "Menses are later than in any recent cycle.",
    Concern.LONG_CYCLE: "This cycle is longer than 38 days.",
    Concern.SHORT_CYCLE: "The last cycle was shorter than 24 days.",
}


class OutlookText:
    """Describe an outlook without notes or intercourse."""

    @classmethod
    def json(cls, outlook: Outlook) -> JsonObjectType:
        """Return the outlook for a card or a template."""
        menses = outlook.menses
        fertility = outlook.fertility
        return {
            "fertility": fertility,
            "fertility_text": None if fertility is None else FERTILITY[fertility],
            "missing_days": [day.isoformat() for day in outlook.missing_days],
            "menses": None
            if menses is None
            else {
                "earliest": menses.earliest.isoformat(),
                "latest": menses.latest.isoformat(),
                "from_peak": menses.from_peak,
                "cycles": menses.cycles,
            },
            "menses_expected": outlook.is_menses_expected,
            "concerns": [
                {"key": concern.value, "text": CONCERNS[concern]} for concern in outlook.concerns
            ],
        }

    @classmethod
    def status(cls, outlook: Outlook, previous: Outlook) -> JsonObjectType:
        """Return a day, the day before it, and the outlook."""
        return {
            "date": outlook.day.isoformat(),
            "cycle_day": outlook.cycle_day,
            **cls._entry(outlook.entry),
            "previous": {"date": previous.day.isoformat(), **cls._entry(previous.entry)},
            **cls.json(outlook),
        }

    @staticmethod
    def _codes(entry: ChartDay | None) -> str:
        """Return a day's codes on one line, as recorded."""
        if entry is None:
            return ""
        o = entry.observation
        return " ".join(code for code in (o.type, o.frequency, o.menses, o.pain, o.peak) if code)

    @staticmethod
    def _entry(entry: ChartDay | None) -> dict[str, JsonValueType]:
        """Return whether a day is recorded, and its stamp in words."""
        stamp = entry.stamp.stamp if entry and entry.stamp else None
        return {
            "recorded": entry is not None,
            "codes": OutlookText._codes(entry),
            "stamp": stamp,
            "stamp_text": None if stamp is None else STAMPS[stamp],
        }
