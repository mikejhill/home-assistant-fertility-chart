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

# ADR-0003: Write the Cards in TypeScript and Commit the Bundle

## Context and Problem Statement

The cards began as one hand-written JavaScript file without type checks or tests. Home Assistant loads a single script from the integration folder, and users install by copying that folder or through HACS, which takes files from the repository.

## Decision Drivers

- Types and tests cover the code that saves health data.
- An install needs no build step.
- The shipped script provably comes from the reviewed source.

## Considered Options

1. **TypeScript source, with the built bundle committed.** Chosen.
2. **TypeScript source, with the bundle only in release files.** Rejected for now: an install from `main`, and HACS without a release, would have no cards.
3. **Keep plain JavaScript.** Rejected: no type checks, and it does not meet the project standard.

## Decision Outcome

Chosen option: "TypeScript source, with the built bundle committed", because every copy of the repository then works, and CI can prove that bundle and source match. It costs a generated file in each card pull request.

### Consequences

- **Good**: replies from the integration are checked against a schema when they arrive.
- **Bad**: parallel card pull requests conflict in the bundle and need a rebuild.

### Confirmation

The CI job `Card checks and tests` rebuilds the bundle and fails when it differs from the committed file.

## More Information

- **Re-evaluate when**: releases are automated and HACS installs come only from release files.
