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

## Codex Review on Every Pull Request

Every pull request gets a Codex review, posted on the pull request, before it merges. Use the `cross-harness` skill on a computer where the Codex CLI is signed in:

```sh
python ~/.claude/skills/cross-harness/scripts/xh.py review -t codex --adversarial --pr <number> --post --label "PR #<number>"
```

- Check each finding against the code. Fix the confirmed ones, and answer the others on the pull request with the reason.
- Review again after a fix that changes behavior, for at most three rounds. Report what is still open.
- If Codex cannot run, say so on the pull request and leave it unmerged until the owner decides.
- In each clone, also turn on the per-turn review gate: `git config --local cross-harness.reviewGate true`. Git never shares this setting, so set it again in a new clone.

## Rules

- Never put a real chart, or a value from one, in code, tests, screenshots, issues, or pull requests. Invent the data.
- Saved chart history only grows. Never add code that updates or deletes a row.
- Do not guess a charting rule. Take it from a published source, name the source in the pull request, and list what the source leaves open.
- Do not copy text from Creighton Model materials. State rules in your own words.
- `chart/` never imports Home Assistant, and other code imports `chart` only through its package. `uv run poe boundaries` enforces both.
- A change to what users see updates the UX contract, its test, and `strings.json` with `translations/en.json`.
- Pull request titles follow Conventional Commits. They set the version and the generated `CHANGELOG.md`, so never edit the changelog.
- Pin every action to a full commit SHA with its release as a comment.
- Record a decision that is hard to reverse in [docs/decisions/](docs/decisions/README.md).
