# Agent Instructions

Fertility Chart is a Home Assistant integration that keeps a fertility chart permanently on the user's own system. People make health decisions from it, so a wrong rule is worse than a missing one.

## Start Here

1. [Philosophy](docs/design/philosophy.md): the principles that every change must keep.
2. [Architecture](docs/architecture.md): the layers, and what may import what.
3. [Testing](docs/testing.md): the suites and their commands.
4. [UX contract](docs/design/ux-contract.md): what the cards promise, with the test for each promise.

## Checks

- Python: `uv sync`, then `uv run poe fix` and `uv run poe check`.
- Cards: `pnpm --dir frontend install`, then `uv run poe cards`. This also rebuilds `custom_components/fertility_chart/frontend/fertility-chart.js`. Commit the bundle with its source, and never edit it by hand; CI rebuilds it and compares.

## Private Data

The repository is public and its subject is private health data. What is pushed once stays public.

- Never put a real chart, or a value, date, pattern, or note from one, in code, tests, screenshots, commit messages, issues, or pull requests. Invent the data.
- Never name a person who charts, their Home Assistant address, or their devices.
- Turn on the pre-push check in every clone: `git config core.hooksPath .githooks`. It stops chart files, images, email addresses, and personal paths. It cannot recognize a chart value, so read your own diff for those.
- If private data was pushed, tell the owner at once. Deleting it in a later commit does not remove it.

## Rules

- Saved chart history only grows. Never add code that updates or deletes a row.
- Do not guess a charting rule. Take it from a published source, name the source in the pull request, and list what the source leaves open.
- Do not copy text from Creighton Model materials. State rules in your own words.
- `chart/` never imports Home Assistant, and other code imports `chart` only through its package. `uv run poe boundaries` enforces both.
- A change to what users see updates the UX contract, its test, and `strings.json` with `translations/en.json`.
- Pull request titles follow Conventional Commits. They set the version and the generated `CHANGELOG.md`, so never edit the changelog.
- Pin every action to a full commit SHA with its release as a comment.
- Record a decision that is hard to reverse in [docs/decisions/](docs/decisions/README.md).
