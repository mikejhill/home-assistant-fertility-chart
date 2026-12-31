"""Constants for the Fertility Chart integration."""

from __future__ import annotations

import logging
from typing import Final

DOMAIN: Final = "fertility_chart"
LOGGER: Final = logging.getLogger(__package__)

CONF_CREATED: Final = "created"
CONF_SLUG: Final = "slug"
CONF_ALLOWED_USERS: Final = "allowed_users"
CONF_STICKY_IS_PEAK_TYPE: Final = "sticky_is_peak_type"
CONF_COUNT_AFTER_PEAK_TYPE: Final = "count_after_peak_type"
CONF_COUNT_AFTER_MUCUS: Final = "count_after_mucus"
CONF_COUNT_AFTER_BLEEDING: Final = "count_after_bleeding"
CONF_COUNT_DAYS: Final = "count_days"
CONF_CHECK_RECORDS: Final = "check_records"
CONF_COLORS: Final = "colors"

RULE_SWITCHES: Final = (
    CONF_STICKY_IS_PEAK_TYPE,
    CONF_COUNT_AFTER_PEAK_TYPE,
    CONF_COUNT_AFTER_MUCUS,
    CONF_COUNT_AFTER_BLEEDING,
    CONF_CHECK_RECORDS,
)
COLORS: Final = ("stamps", "day_types")
MAX_COUNT_DAYS: Final = 7

EVENT_DAY_SAVED: Final = f"{DOMAIN}_day_saved"
EVENT_CYCLE_STARTED: Final = f"{DOMAIN}_cycle_started"

IMPORT_FOLDER: Final = "import"
EXPORT_FOLDER: Final = "export"
