# Brand

Write the name as "Fertility Chart" in text and `fertility_chart` in code. The icon is a chart seen from a distance: days in rows, colored by what was recorded.

| File | Use |
| --- | --- |
| `icon.svg` | The master of every icon |
| `wordmark-light.svg`, `wordmark-dark.svg` | The icon and name, for light and dark backgrounds |
| `icon-512.png` | General use |

Home Assistant loads its copies from `custom_components/fertility_chart/brand/`. After you change `icon.svg`, rebuild them and update the icon inside both wordmarks:

```sh
uv run scripts/build_brand.py
```

| Color | Value | Use |
| --- | --- | --- |
| Navy | `#2B3A67`, or `#4A5E9E` in the dark wordmark | Background tile |
| Coral | `#E8706A` | First days |
| Mint | `#A9D8B0` | Other days |

The name is drawn as paths from the Inter typeface (SIL Open Font License), so it needs no font.
