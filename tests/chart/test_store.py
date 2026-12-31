"""Permanent storage: nothing saved is ever lost, changed, or silently replaced."""

from __future__ import annotations

import sqlite3
from contextlib import closing
from datetime import date
from pathlib import Path

import pytest

from custom_components.fertility_chart.chart.exceptions import ChartStorageError
from custom_components.fertility_chart.chart.model import Observation
from custom_components.fertility_chart.chart.store import ChartStore

DAY = date(2024, 1, 1)


@pytest.fixture
def store(tmp_path: Path) -> ChartStore:
    """An empty chart database."""
    chart = ChartStore(tmp_path / "charts" / "test.db")
    chart.create()
    return chart


class TestAppend:
    """Saving and reading back."""

    def test_latest_version_wins_and_all_versions_stay(self, store: ChartStore) -> None:
        """Edits and clears add revisions."""
        first, second = Observation(type="0"), Observation(type="10K", notes='a "b", ü\nc')
        for observation in (first, second, None):
            store.append(source="card", days={DAY: observation})

        assert store.load_days() == {}
        assert [r.observation for r in store.history(DAY)] == [None, second, first]

    def test_cycle_starts_can_be_removed_and_added_again(self, store: ChartStore) -> None:
        """The latest decision about a start date applies."""
        for active in (True, False, True):
            store.append(source="card", starts={DAY: active})

        assert store.load_starts() == {DAY}
        assert len(store.dump()["cycle_revision"]) == 3

    def test_a_failed_save_leaves_nothing_behind(self, store: ChartStore) -> None:
        """Days and starts of one save are applied together or not at all."""
        with closing(sqlite3.connect(store.path)) as connection:
            connection.execute("DROP TABLE cycle_revision")

        with pytest.raises(ChartStorageError):
            store.append(source="card", days={DAY: Observation(type="0")}, starts={DAY: True})

        assert store.load_days() == {}


class TestPermanence:
    """Protection against loss."""

    @pytest.mark.parametrize("table", ["day_revision", "cycle_revision"])
    @pytest.mark.parametrize("statement", ["DELETE FROM {}", "UPDATE {} SET source = 'x'"])
    def test_database_rejects_rewriting_history(
        self, store: ChartStore, table: str, statement: str
    ) -> None:
        """Even direct SQL cannot delete or change a revision."""
        store.append(source="card", days={DAY: Observation(type="0")}, starts={DAY: True})

        with (
            closing(sqlite3.connect(store.path)) as connection,
            pytest.raises(sqlite3.IntegrityError, match="permanent"),
        ):
            connection.execute(statement.format(table))

    def test_create_never_replaces_a_database(self, store: ChartStore) -> None:
        """An existing chart is safe from a second create."""
        with pytest.raises(ChartStorageError, match="already exists"):
            store.create()

    def test_missing_database_is_an_error(self, tmp_path: Path) -> None:
        """A lost file is reported, not recreated."""
        store = ChartStore(tmp_path / "gone.db")

        with pytest.raises(ChartStorageError, match="missing"):
            store.verify()
        with pytest.raises(ChartStorageError):
            store.load_days()
        assert not store.path.exists()

    def test_damaged_database_is_an_error(self, store: ChartStore) -> None:
        """A file that is not a database is reported."""
        store.path.write_bytes(b"not a database" * 100)

        with pytest.raises(ChartStorageError):
            store.verify()

    def test_newer_format_is_refused(self, store: ChartStore) -> None:
        """A downgrade does not touch a newer database."""
        with closing(sqlite3.connect(store.path)) as connection:
            connection.execute("PRAGMA user_version=99")

        with pytest.raises(ChartStorageError, match="format 99"):
            store.verify()

    def test_snapshot_is_a_complete_chart(self, store: ChartStore) -> None:
        """The backup copy opens on its own and is refreshed."""
        store.snapshot()
        store.append(source="card", days={DAY: Observation(type="0")})
        store.snapshot()

        copy = ChartStore(store.snapshot_path)
        copy.verify()
        assert copy.load_days() == store.load_days()

    def test_files_are_private(self, store: ChartStore) -> None:
        """Only the owner of the process can read the database."""
        assert store.path.stat().st_mode & 0o077 == 0
