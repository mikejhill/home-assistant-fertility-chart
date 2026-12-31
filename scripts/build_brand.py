# /// script
# requires-python = ">=3.12"
# dependencies = ["resvg-py==0.3.4"]
# ///
"""Render every brand raster from the SVG masters: ``uv run scripts/build_brand.py``."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Final

import resvg_py

ROOT: Final = Path(__file__).resolve().parents[1]
MASTER: Final = ROOT / "docs" / "brand" / "icon.svg"
INTEGRATION: Final = ROOT / "custom_components" / "fertility_chart" / "brand"
TARGETS: Final = {
    INTEGRATION / "icon.png": 256,
    INTEGRATION / "icon@2x.png": 512,
    MASTER.with_name("icon-512.png"): 512,
}


class BrandBuilder:
    """Writes the icon in every size that the project uses."""

    @staticmethod
    def main() -> int:
        """Render each target."""
        svg = MASTER.read_text(encoding="utf-8")
        for path, size in TARGETS.items():
            path.write_bytes(bytes(resvg_py.svg_to_bytes(svg_string=svg, width=size, height=size)))
            sys.stdout.write(f"{path.relative_to(ROOT)}\n")
        return 0


if __name__ == "__main__":
    sys.exit(BrandBuilder.main())
