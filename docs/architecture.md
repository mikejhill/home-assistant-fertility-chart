# Architecture

The chart's rules and storage know nothing about Home Assistant. The integration adapts them to it, and the cards show the result.

```mermaid
flowchart LR
    cards["Dashboard cards<br/>frontend/src"] -->|WebSocket| adapters
    automations["Automations"] -->|Actions, events, sensors| adapters
    adapters["Integration<br/>fertility_chart/*.py"] --> chart["Chart package<br/>fertility_chart/chart"]
    chart --> database[("SQLite file")]
    adapters --> csv["CSV copy and exports"]
```

In words: the cards and automations call the integration. The integration calls the chart package, which alone reads and writes the database.

## Chart Package

`custom_components/fertility_chart/chart/` is plain Python. Each module may import only the ones below it.

| Layer | Modules | Role |
| --- | --- | --- |
| 1 | `store`, `csv_format`, `cycles`, `outlook`, `quick_entry` | The append-only database, the CSV format, cycle summaries, what the chart says about a day, and typed replies |
| 2 | `stamps` | Counts, and each day's stamp |
| 3 | `rules` | A day's type, and which codes are known |
| 4 | `model` | Values: observation, day, stamp, cycle, revision, rule options |
| 5 | `exceptions` | Every error the package raises |

`cycles`, `outlook`, `quick_entry`, `stamps`, `rules`, `model`, and `exceptions` do no input or output. Other code imports from `chart` itself, never from a module inside it.

## Integration

| Module | Role |
| --- | --- |
| `coordinator` | The only writer. Saves to disk first, then updates memory, the sensors, and the CSV copy |
| `access` | Finds the chart that a request means, and refuses users who may not open it |
| `websocket_api`, `services` | The cards' commands, and the actions |
| `sensor`, `binary_sensor`, `entity` | The current cycle as entities |
| `outlook_text` | The outlook in words, for notifications and cards |
| `config_flow`, `diagnostics`, `backup` | Setup and options, support data without chart contents, and the copy made before a backup |

Nothing polls. A save or midnight triggers every update.

## Cards

`frontend/src/` is TypeScript, and Vite builds it into the one file that Home Assistant loads. Each folder is a feature with an `index.ts` as its surface.

| Folder | Role |
| --- | --- |
| `entry`, `grid`, `trends` | The three cards |
| `editor` | The day editor that `entry` and `grid` share |
| `card` | The base card: settings, loading, live updates, and errors |
| `chart` | The chart's data, codes, and connection. Replies are checked when they arrive |
| `shared` | Elements, dates, and Home Assistant's types |

## Enforcement

| Rule | Check |
| --- | --- |
| Layers and package surface in Python | Import Linter: `uv run poe boundaries` |
| Folder surfaces and no cycles in the cards | dependency-cruiser: `pnpm --dir frontend run boundaries` |
| Python and the cards agree on fields and day types | `tests/ha/test_metadata.py` |
