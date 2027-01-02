# Testing

Run `uv run poe check` for Python and `uv run poe cards` for the cards. Together they run every blocking test.

| Suite | Location | Covers |
| --- | --- | --- |
| Chart rules and storage | `tests/chart/` | Day types, cycles, the CSV format, and the database, without Home Assistant. Includes property tests |
| Integration | `tests/ha/` | Setup, options, actions, WebSocket commands, blueprints, backup, and metadata, inside a real Home Assistant test instance |
| Cards | `frontend/tests/` | What a user sees and does, in jsdom, against a fake chart connection |
| Private data guard | `tests/scripts/` | The check that keeps charts and personal details out of the repository |
| Home Assistant's own validation | CI only | The manifest, translations, and services (hassfest) |

## Gates

- Coverage is at least 95% for Python and 90% for the cards. CI also reports the coverage of the lines that a pull request changes.
- Tests run in random order, and a test that needs an order is a bug.
- Test data is invented. A real chart never enters a test.

## Mutation Testing

Mutation testing changes the chart package in small ways and counts the changes that no test notices. A weekly run opens an issue when the score is below `.mutation-floor`, and never blocks a merge. Lowering the floor needs the `floor-decrease` label.

```sh
uv run --group mutation poe mutate
```

This needs Linux or WSL. For the cards, run `pnpm --dir frontend run test:mutation` when you want a report; it has no schedule or floor, because the charting rules are in Python.

## Not Automated

No test loads the cards in a full Home Assistant frontend. Before a release, open each card on a test system in the light and dark themes and on a phone.
