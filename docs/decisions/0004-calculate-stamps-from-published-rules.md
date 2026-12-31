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

# ADR-0004: Calculate Stamps from the Published Rules

## Context and Problem Statement

The chart first colored days only by their codes, which leaves the count after mucus to memory. The owner asked for rules that follow the published Creighton Model practice, with options. People may act on a stamp, so a wrong one can do harm.

## Decision Drivers

- Every rule can be traced to a source (P3).
- A record that can be read two ways never makes a count shorter.
- Teaching differs between practitioners, so choices are needed.

## Considered Options

1. **Calculate red, green, and white stamps; take Peak and yellow from the user.** Chosen.
2. **Let the user choose every stamp**, as the official app does. Rejected: the owner asked for the rules to be applied, and a hand-picked stamp cannot be checked against the record.
3. **Also calculate Peak and yellow stamps.** Rejected: Peak is known only afterwards, and yellow stamps need a practitioner's judgment.

## Decision Outcome

Chosen option: "Calculate red, green, and white stamps; take Peak and yellow from the user", because those rules are written down publicly and depend only on what is recorded.

### Consequences

- **Good**: each stamp names the rule that led to it, so a user can check it.
- **Good**: a changed option recalculates every day, because stamps are never stored.
- **Bad**: the special instructions, such as those for breastfeeding, are not covered.

### Confirmation

`tests/chart/test_stamps.py` has one case per published rule and option, and a property test over arbitrary charts. A practitioner still has to review [Charting Rules](../charting-rules.md) before a release.

## More Information

- **Re-evaluate when**: a practitioner's review finds a difference.
