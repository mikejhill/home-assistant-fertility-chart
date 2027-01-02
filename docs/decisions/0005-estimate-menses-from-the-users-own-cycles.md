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

# ADR-0005: Estimate Menses from the User's Own Cycles

## Context and Problem Statement

The chart described only recorded days, and its philosophy ruled out predictions. The owner asked for notifications about expected menses, the fertile window, and concerns. People may act on them, so the chart has to say what it knows and what it estimates.

## Decision Drivers

- The owner wants to be told ahead of menses.
- Nothing is guessed about health (P3).
- A wrong "infertile" does more harm than a missing one.

## Considered Options

1. **Estimate menses from the user's cycles, and take fertility only from recorded days.** Chosen.
2. **Predict the next fertile window too.** Rejected: the published method judges each day by observation, and a calendar forecast would contradict it.
3. **Leave all of it to the user's automations.** Rejected: every user would have to rebuild the rules, and mistakes there would go unseen.

## Decision Outcome

Chosen option: "Estimate menses from the user's cycles, and take fertility only from recorded days", because it meets the request without forecasting fertility.

### Consequences

- **Good**: the estimate is a range with its basis, so the user can judge it.
- **Good**: fertility says "not enough recorded" when a missing day could matter.
- **Bad**: anyone who can use Home Assistant can see these sensors, because Home Assistant cannot hide them.

### Confirmation

`tests/chart/test_outlook.py` covers every state and limit, with a property test that a count is never called infertile.

## More Information

- **Re-evaluate when**: a practitioner's review finds a difference, or Home Assistant gains permissions for entities.
