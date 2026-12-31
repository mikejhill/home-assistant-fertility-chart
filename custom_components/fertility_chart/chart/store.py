"""Permanent chart storage: an append-only SQLite database.

Every save inserts a revision. Database triggers reject updates and deletes, so no code path,
including a future bug, can remove or rewrite what was recorded.
"""

from __future__ import annotations

import sqlite3
from collections.abc import Generator, Mapping
from contextlib import closing, contextmanager
from datetime import UTC, date, datetime
from pathlib import Path
from typing import Final

from custom_components.fertility_chart.chart.exceptions import ChartStorageError
from custom_components.fertility_chart.chart.model import Observation, Revision

SCHEMA_VERSION: Final = 1
_FIELDS: Final = Observation.field_names()
_SCHEMA: Final = """
CREATE TABLE day_revision (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day TEXT NOT NULL,
    type TEXT NOT NULL,
    frequency TEXT NOT NULL,
    menses TEXT NOT NULL,
    pain TEXT NOT NULL,
    intercourse TEXT NOT NULL,
    peak TEXT NOT NULL,
    notes TEXT NOT NULL,
    cleared INTEGER NOT NULL,
    source TEXT NOT NULL,
    recorded_at TEXT NOT NULL
) STRICT;
CREATE INDEX day_revision_day ON day_revision (day, id);
CREATE TABLE cycle_revision (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    start TEXT NOT NULL,
    removed INTEGER NOT NULL,
    source TEXT NOT NULL,
    recorded_at TEXT NOT NULL
) STRICT;
CREATE TRIGGER day_no_update BEFORE UPDATE ON day_revision
BEGIN SELECT RAISE(ABORT, 'chart history is permanent'); END;
CREATE TRIGGER day_no_delete BEFORE DELETE ON day_revision
BEGIN SELECT RAISE(ABORT, 'chart history is permanent'); END;
CREATE TRIGGER cycle_no_update BEFORE UPDATE ON cycle_revision
BEGIN SELECT RAISE(ABORT, 'chart history is permanent'); END;
CREATE TRIGGER cycle_no_delete BEFORE DELETE ON cycle_revision
BEGIN SELECT RAISE(ABORT, 'chart history is permanent'); END;
"""
_INSERT_DAY: Final = (
    "INSERT INTO day_revision (day, type, frequency, menses, pain, intercourse, peak, notes, "
    "cleared, source, recorded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
)
_INSERT_CYCLE: Final = (
    "INSERT INTO cycle_revision (start, removed, source, recorded_at) VALUES (?, ?, ?, ?)"
)


class ChartStore:
    """Read and append chart revisions. Every method blocks; call it from a worker thread."""

    def __init__(self, path: Path) -> None:
        self.path = path

    @property
    def snapshot_path(self) -> Path:
        """Return the consistent copy that is refreshed before each backup."""
        return self.path.with_suffix(".snapshot.db")

    def create(self) -> None:
        """Create an empty database, refusing to touch an existing file."""
        self.path.parent.mkdir(parents=True, exist_ok=True)
        try:
            self.path.touch(mode=0o600, exist_ok=False)
        except FileExistsError as err:
            raise ChartStorageError(f"{self.path.name} already exists") from err
        with self._connect() as connection:
            connection.executescript(f"BEGIN;{_SCHEMA}PRAGMA user_version={SCHEMA_VERSION};COMMIT;")

    def verify(self) -> None:
        """Fail loudly unless the database is present, intact, and of a known version."""
        if not self.path.is_file():
            raise ChartStorageError(f"{self.path.name} is missing; restore it from a backup")
        with self._connect() as connection:
            if connection.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                raise ChartStorageError(f"{self.path.name} is damaged; restore it from a backup")
            version = connection.execute("PRAGMA user_version").fetchone()[0]
        if version != SCHEMA_VERSION:
            raise ChartStorageError(
                f"{self.path.name} has format {version}; this release reads {SCHEMA_VERSION}"
            )

    def load_days(self) -> dict[date, Observation]:
        """Return the latest version of every day that is not cleared."""
        query = (
            f"SELECT day, cleared, {', '.join(_FIELDS)} FROM day_revision "  # noqa: S608 - constants
            "WHERE id IN (SELECT MAX(id) FROM day_revision GROUP BY day)"
        )
        with self._connect() as connection:
            return {
                date.fromisoformat(row[0]): Observation(*row[2:])
                for row in connection.execute(query)
                if not row[1]
            }

    def load_starts(self) -> frozenset[date]:
        """Return the cycle start dates in effect."""
        query = (
            "SELECT start, removed FROM cycle_revision "
            "WHERE id IN (SELECT MAX(id) FROM cycle_revision GROUP BY start)"
        )
        with self._connect() as connection:
            rows = connection.execute(query).fetchall()
        return frozenset(date.fromisoformat(start) for start, removed in rows if not removed)

    def append(
        self,
        *,
        source: str,
        days: Mapping[date, Observation | None] | None = None,
        starts: Mapping[date, bool] | None = None,
    ) -> None:
        """Save day versions (None clears) and cycle starts (False removes) all together."""
        now = datetime.now(UTC).isoformat(timespec="seconds")
        day_rows = [
            (
                day.isoformat(),
                *(observation or Observation()).as_dict().values(),
                int(observation is None),
                source,
                now,
            )
            for day, observation in (days or {}).items()
        ]
        start_rows = [
            (start.isoformat(), int(not active), source, now)
            for start, active in (starts or {}).items()
        ]
        with self._connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            connection.executemany(_INSERT_DAY, day_rows)
            connection.executemany(_INSERT_CYCLE, start_rows)
            connection.execute("COMMIT")

    def history(self, day: date) -> tuple[Revision, ...]:
        """Return every saved version of a day, newest first."""
        query = (
            f"SELECT recorded_at, source, cleared, {', '.join(_FIELDS)} FROM day_revision "  # noqa: S608 - constants
            "WHERE day = ? ORDER BY id DESC"
        )
        with self._connect() as connection:
            rows = connection.execute(query, (day.isoformat(),)).fetchall()
        return tuple(Revision(r[0], r[1], None if r[2] else Observation(*r[3:])) for r in rows)

    def dump(self) -> dict[str, list[dict[str, str | int]]]:
        """Return every row of every table, for a complete export."""
        result: dict[str, list[dict[str, str | int]]] = {}
        with self._connect() as connection:
            for table in ("day_revision", "cycle_revision"):
                cursor = connection.execute(f"SELECT * FROM {table} ORDER BY id")  # noqa: S608 - constants
                names = [column[0] for column in cursor.description]
                result[table] = [dict(zip(names, row, strict=True)) for row in cursor]
        return result

    def snapshot(self) -> None:
        """Write a consistent copy beside the database, replacing the previous copy."""
        partial = self.snapshot_path.with_suffix(".tmp")
        partial.unlink(missing_ok=True)
        partial.touch(mode=0o600)
        with self._connect() as source, closing(sqlite3.connect(partial)) as target:
            source.backup(target)
        partial.replace(self.snapshot_path)

    @contextmanager
    def _connect(self) -> Generator[sqlite3.Connection]:
        """Open the existing file with full durability and close it afterwards."""
        try:
            with closing(
                sqlite3.connect(f"{self.path.as_uri()}?mode=rw", uri=True, isolation_level=None)
            ) as connection:
                connection.execute("PRAGMA synchronous=EXTRA")
                yield connection
        except sqlite3.Error as err:
            raise ChartStorageError(f"{self.path.name}: {err}") from err
