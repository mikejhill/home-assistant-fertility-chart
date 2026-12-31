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

EVENT_DAY_SAVED: Final = f"{DOMAIN}_day_saved"
EVENT_CYCLE_STARTED: Final = f"{DOMAIN}_cycle_started"

IMPORT_FOLDER: Final = "import"
EXPORT_FOLDER: Final = "export"
