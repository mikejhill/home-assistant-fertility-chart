---
type: decision
status: proposed
authority: informative
criticality: normal
review:
  status: unreviewed
extensions:
  decision_makers: []
  consulted: []
  informed: []
  supersedes: []
---

# ADR-0002: Keep the Chart Package Independent of Home Assistant

## Context and Problem Statement

The charting rules must be right and stay testable for years, while Home Assistant changes monthly. A Python project here would normally use `src/`, but Home Assistant loads integrations only from `custom_components/<domain>/`.

## Decision Drivers

- Rules can be tested in milliseconds, without Home Assistant.
- Users install the integration by copying one folder.
- A Home Assistant change cannot change a charting rule.

## Considered Options

1. **A `chart` package inside the integration, with enforced boundaries.** Chosen.
2. **A separate library in `src/`, published to PyPI.** Rejected: two releases for every rule change, and no second user of the library.
3. **Rules mixed into the integration modules.** Rejected: every rule test would need Home Assistant.

## Decision Outcome

Chosen option: "A `chart` package inside the integration, with enforced boundaries", because it keeps the rules independent and the install to one folder. It gives up the standard `src/` layout.

### Consequences

- **Good**: mutation testing of the rules takes seconds, so it can run weekly and on pull requests.
- **Bad**: tools that expect `src/` need explicit paths.

### Confirmation

`uv run poe boundaries` runs the Import Linter contracts in `pyproject.toml`, in CI too.

## More Information

- **Re-evaluate when**: another project needs the chart package.
