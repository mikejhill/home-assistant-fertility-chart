"""Refuse commits that could hold private data: ``python scripts/check_private_data.py [range]``.

The repository is public, so a mistake cannot be taken back. This checks the added lines, file
names, authors, and messages of every commit in a Git range, or of the whole history.
It cannot recognize a real chart value typed into a test: only a person can.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import PurePosixPath
from typing import Final

CHART_FILES: Final = frozenset({".csv", ".db", ".ods", ".sqlite", ".sqlite3", ".xls", ".xlsx"})
IMAGE_FILES: Final = frozenset({".gif", ".jpeg", ".jpg", ".mp4", ".pdf", ".png", ".webp"})
IMAGE_FOLDERS: Final = ("custom_components/fertility_chart/brand/", "docs/brand/")
GENERATED: Final = frozenset({"uv.lock", "frontend/pnpm-lock.yaml"})
PATTERNS: Final = {
    "an email address": re.compile(
        r"\b(?!(?:noreply|support)@github\.com\b|noreply@)[\w.+-]+@(?!users\.noreply\.github\.com\b)"
        r"[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|edu|gov|io|me|dev|us|uk|de)\b",
        re.IGNORECASE,
    ),
    "a personal folder path": re.compile(r"[A-Z]:\\+Users\\+\w|/home/[a-z]\w*/|/Users/\w"),
    "a private network address": re.compile(
        r"\b(?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b"
    ),
}


class PrivateDataCheck:
    """Finds data that must not enter a public repository."""

    @staticmethod
    def text(text: str) -> list[str]:
        """Return what kinds of private data a line of text holds."""
        return [kind for kind, pattern in PATTERNS.items() if pattern.search(text)]

    @staticmethod
    def path(path: str) -> str | None:
        """Return why a file may not be added, if there is a reason."""
        suffix = PurePosixPath(path).suffix.lower()
        if suffix in CHART_FILES:
            return "may be a real chart"
        if suffix in IMAGE_FILES and not path.startswith(IMAGE_FOLDERS):
            return "is an image; show that its data is invented, then add its folder to this script"
        return None

    @classmethod
    def patch(cls, log: str) -> list[str]:
        """Return the problems in the output of ``git log --patch``, without repeating the data."""
        problems: list[str] = []
        commit, path, number = "", "", 0
        for line in log.splitlines():
            if line.startswith("commit "):
                commit, path = line[7:19], ""
            elif line.startswith("diff --git "):
                path, number = line.rpartition(" b/")[2], 0
                if (reason := cls.path(path)) is not None:
                    problems.append(f"{commit} {path}: {reason}")
            elif match := re.match(r"@@ -\S+ \+(\d+)", line):
                number = int(match[1]) - 1
            elif not path or line.startswith("+"):
                number += 1
                if path in GENERATED:
                    continue
                place = f"{path}:{number}" if path else "commit message or author"
                problems.extend(f"{commit} {place}: holds {kind}" for kind in cls.text(line))
        return problems

    @classmethod
    def main(cls) -> int:
        """Check a range and explain every problem."""
        scope = sys.argv[1:] or ["--all"]
        command = ["git", "log", "--patch", "--unified=0", "--no-color", "--no-renames",
                   "--no-ext-diff", "--diff-filter=AM", "--format=fuller", *scope]  # fmt: skip
        log = subprocess.run(command, capture_output=True, check=True).stdout  # noqa: S603 - fixed command
        problems = cls.patch(log.decode("utf-8", errors="replace"))
        sys.stderr.writelines(f"{problem}\n" for problem in problems)
        sys.stdout.write(f"Private data check: {len(problems)} problems\n")
        return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(PrivateDataCheck.main())
