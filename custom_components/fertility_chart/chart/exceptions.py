"""Errors raised by the chart package."""

from __future__ import annotations


class ChartError(Exception):
    """Base class for every chart error."""


class ChartValidationError(ChartError):
    """The request is not valid for this chart."""


class ChartImportError(ChartError):
    """An import file cannot be applied; nothing was saved."""


class ChartStorageError(ChartError):
    """The chart database is missing, damaged, or unreadable."""
