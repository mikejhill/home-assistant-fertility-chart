# Contributing

Run `uv sync` once. `uv run poe fix` formats the code, and `uv run poe check` must pass before a
change is merged.

- **Never add real chart data.** Tests and screenshots use invented data only.
- `chart/` holds the rules and storage and must not import Home Assistant; the linter enforces this.
- The database only grows. A change that updates or deletes rows will not be accepted.
- The project gives no fertility verdicts or predictions.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for titles.
