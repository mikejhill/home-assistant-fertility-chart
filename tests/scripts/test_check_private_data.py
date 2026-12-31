"""The guard that keeps private data out of the public repository."""

from __future__ import annotations

import pytest

from scripts.check_private_data import PrivateDataCheck

LOG = """commit 0123456789abcdef
Author:     A <{author}>

    {message}

diff --git a/docs/a.md b/docs/a.md
--- /dev/null
+++ b/docs/a.md
@@ -0,0 +1,2 @@
+first
+{line}
"""
SAFE = {"author": "1+a@users.noreply.github.com", "message": "docs: add a page", "line": "second"}


class TestPatch:
    """Problems in commits."""

    def test_an_ordinary_commit_passes(self) -> None:
        """GitHub's private addresses and plain text are fine."""
        assert PrivateDataCheck.patch(LOG.format(**SAFE)) == []

    @pytest.mark.parametrize("address", ["noreply@github.com", "support@github.com"])
    def test_addresses_of_github_itself_pass(self, address: str) -> None:
        """GitHub commits every squash merge, and Dependabot signs with the support address."""
        assert PrivateDataCheck.patch(LOG.format(**{**SAFE, "author": address})) == []

    @pytest.mark.parametrize(
        ("part", "value", "problem"),
        [
            ("author", "a@example" + ".com", "commit message or author: holds an email address"),
            ("message", "from C:" + r"\Users\me", "commit message or author: holds a personal"),
            ("line", "see /home" + "/me/x", "docs/a.md:2: holds a personal folder path"),
            ("line", "at 192.168" + ".1.20", "docs/a.md:2: holds a private network address"),
        ],
    )
    def test_private_text_is_named_by_place(self, part: str, value: str, problem: str) -> None:
        """The report says where the text is and does not repeat it."""
        (found,) = PrivateDataCheck.patch(LOG.format(**{**SAFE, part: value}))

        assert found.startswith(f"0123456789ab {problem}")
        assert value not in found


class TestPath:
    """Files by name."""

    @pytest.mark.parametrize("path", ["chart.csv", "a/b.DB", "x.xlsx", "docs/screen.png"])
    def test_charts_and_unknown_images_are_refused(self, path: str) -> None:
        """Data files never belong here, and images need a decision."""
        assert PrivateDataCheck.path(path) is not None

    @pytest.mark.parametrize("path", ["docs/brand/icon.png", "src/a.ts"])
    def test_source_and_brand_files_pass(self, path: str) -> None:
        """Ordinary files are allowed."""
        assert PrivateDataCheck.path(path) is None
