<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/wordmark-dark.svg">
  <img alt="Fertility Chart" src="docs/brand/wordmark-light.svg" height="72">
</picture>

# Fertility Chart for Home Assistant

[![CI](https://github.com/mikejhill/home-assistant-fertility-chart/actions/workflows/ci.yml/badge.svg)](https://github.com/mikejhill/home-assistant-fertility-chart/actions/workflows/ci.yml)
[![Release](https://github.com/mikejhill/home-assistant-fertility-chart/actions/workflows/release.yml/badge.svg)](https://github.com/mikejhill/home-assistant-fertility-chart/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A private, permanent fertility chart inside [Home Assistant](https://www.home-assistant.io/). Record
daily observations with the codes used in Creighton-style charting, see every cycle in color, and
use the current cycle in your automations. Everything stays on your own system.

> [!WARNING]
> **Early development, with no release yet.** A trained practitioner has not checked the charting rules. Keep your current chart as the official one.
>
> This is a record-keeping tool. Stamps are calculated from what you record, so a missing or wrong
> entry gives a wrong stamp. It does not replace instruction from a trained practitioner. It is not affiliated with or endorsed by the owners of the
> Creighton Model FertilityCare™ System.

## What You Get

- **Daily Entry card:** a button for every code, one tap for "0 AD", a guide to what the codes mean, and two weeks at a glance that show which days are missing.
- **Chart card:** every cycle as stamps that fit a phone, or as a table of every code. Cycles have no length limit.
- **Cycle Trends card:** six numbers of every cycle as lines over time, and as a table.
- **Sensors:** cycle day, cycle start, day type, stamp, final peak day, days post peak, logged today, missing days, fertility, expected menses, and concerns.
- **Actions:** `log_day`, `log_text`, `clear_day`, `get_status`, `start_cycle`, `remove_cycle_start`, `import_chart`, and `export_chart`.
- **Events:** `fertility_chart_day_saved` and `fertility_chart_cycle_started`, without chart contents.
- **Bedtime reminder blueprint:** asks when you go to bed, at home or traveling, and records your answer from the notification.
- **Alerts blueprint:** expected menses, the start and end of a fertile time, and things to ask about.

## Install

Requires Home Assistant 2026.10 or newer.

1. Copy `custom_components/fertility_chart` into the `custom_components` folder of your configuration.
2. Restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration → Fertility Chart** and name the chart.
4. Add the three cards to a dashboard; search for "Fertility Chart" in the card picker.
5. Start your first cycle on the Daily Entry card.

## Your Data

Home Assistant deletes old history, so the chart does not use it. Each chart has its own database.

| File in `<config>/fertility_chart/` | Purpose |
| --- | --- |
| `<name>.db` | The chart: every version of every day |
| `<name>.csv` | A readable copy, refreshed after each save |
| `<name>.snapshot.db` | A consistent copy, refreshed before each Home Assistant backup |
| `export/` | Files written by `export_chart` |
| `import/` | Place CSV files here for `import_chart` |

- **Nothing is deleted.** An edit adds a version. The database itself refuses to change or delete rows.
- **Removing the integration keeps the files.** Add a chart with the same name to open it again.
- **A lost or damaged database stops the chart with an error.** An empty chart never takes its place.
- **Backups are your part.** Home Assistant backups include these files. Keep at least one copy
  outside your home, and test a restore. See [Storage and Recovery](docs/storage.md).

## Privacy

- **Options → People Who Can Open the Chart** limits the cards and actions to the users you choose.
- Sensors are visible to every user of your Home Assistant, because it cannot hide entities. Notes and
  intercourse entries are never put in a sensor.
- Home Assistant records sensor history for a few days. To prevent that, add this to
  `configuration.yaml`, with the names of your entities:

  ```yaml
  recorder:
    exclude:
      entity_globs:
        - sensor.fertility_chart_*
        - binary_sensor.fertility_chart_*
  ```

- A Home Assistant administrator can read any file on the system.

## Charting Rules

Each recorded day gets a stamp: red for bleeding, green for dry, and white for mucus, with a baby on mucus days and on the days of a count after them. The defaults follow the published Creighton Model instructions. You mark Peak and yellow days yourself.

[Charting Rules](docs/charting-rules.md) gives the source of every rule and lists what the chart does not decide. To change a rule, go to **Settings → Devices & services → Fertility Chart → Configure**:

| Option | Default |
| --- | --- |
| Chart Colors | Stamps |
| Count 6 and 8 as Peak-Type Mucus | Off |
| Count After Peak-Type Mucus | On |
| Count After Three Days of Other Mucus | On |
| Count After Unusual Bleeding | On |
| Days in a Count | 3 (up to 7) |
| Check Records Against the Rules | On |

[Outlook](docs/outlook.md) explains the fertility state, the menses estimate, and the concerns, and how to use them in automations.

A change recalculates the whole chart and never alters what you recorded. Any text is accepted: codes that the chart does not know are kept as typed and listed under **Check These Entries**.

## Import

`import_chart` reads a CSV file with these columns. If any row is wrong, nothing is saved.

```csv
date,cycle_start,type,frequency,menses,pain,intercourse,peak,notes
2024-01-01,2024-01-01,,,H,,,,
2024-01-02,2024-01-01,0,AD,,,,,A note
```

## Learn More

- [Documentation](docs/README.md): recovery, design, architecture, and decisions.
- [Contributing](CONTRIBUTING.md): set up the project and propose a change.
- [Security](SECURITY.md): report a vulnerability privately.
