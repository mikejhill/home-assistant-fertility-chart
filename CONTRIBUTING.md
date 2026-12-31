# Contributing

Changes reach `main` only through pull requests that pass every check and have a posted Codex review.

## Set Up

You need Git, [uv](https://docs.astral.sh/uv/), Node.js 24, and [pnpm](https://pnpm.io/).

```sh
git clone https://github.com/mikejhill/home-assistant-fertility-chart
cd home-assistant-fertility-chart
uv sync
pnpm --dir frontend install
uv run poe check
uv run poe cards
```

## Tasks

| Command | Use it to |
| --- | --- |
| `uv run poe check` | Run every Python gate: format, lint, types, boundaries, and tests with coverage |
| `uv run poe cards` | Run every card gate, then rebuild the bundle that Home Assistant loads |
| `uv run poe fix` | Format the Python code and apply safe lint fixes |
| `pnpm --dir frontend run fix` | The same for the cards |
| `uv run --group mutation poe mutate` | Mutation testing of the chart rules (Linux or WSL only) |
| `uv run scripts/build_brand.py` | Rebuild the icons from `docs/brand/icon.svg` |

## Rules

- **Never add real chart data.** Tests and screenshots use invented data only.
- **Saved history only grows.** A change that updates or deletes rows will not be accepted.
- **Charting rules need a published source.** Name it in the pull request, and say what it leaves open.
- **Commit the bundle with its source.** CI rebuilds the cards and compares.
- **Keep the layers.** `uv run poe boundaries` enforces [the architecture](docs/architecture.md).
- **Keep the UX contract.** A change to what users see updates [the contract](docs/design/ux-contract.md) and its test.

## Pull Requests

- The title follows [Conventional Commits](https://www.conventionalcommits.org/), because it becomes the commit on `main` and the changelog entry.
- The maintainer posts a Codex review on each pull request before it merges. [AGENTS.md](AGENTS.md#codex-review-on-every-pull-request) has the command.
- Report security problems privately, as [SECURITY.md](SECURITY.md) describes.
