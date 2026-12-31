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

# ADR-0001: Store Charts in an Append-Only SQLite Database

## Context and Problem Statement

A chart must be kept in perpetuity. Home Assistant deletes detailed history after a number of days, and its storage helper rewrites a whole JSON file on every change. The integration needs storage of its own.

## Decision Drivers

- No code path, including a future bug, can remove or rewrite a saved day.
- The chart can be read without this project.
- Home Assistant backups include the chart in a consistent state.

## Considered Options

1. **Append-only SQLite file per chart.** Chosen.
2. **Home Assistant recorder and statistics.** Rejected: history is purged, and statistics hold numbers, not text.
3. **JSON through the storage helper.** Rejected: each save replaces the file, so one fault can lose everything.
4. **An external database server.** Rejected: one more system to run and back up.

## Decision Outcome

Chosen option: "Append-only SQLite file per chart", because database triggers can reject updates and deletes, and SQLite files are readable with common tools. It costs our own schema and migrations.

### Consequences

- **Good**: every version of every day stays, so any mistake can be traced and corrected.
- **Good**: a CSV copy and a snapshot beside the database give two more ways back.
- **Bad**: a value that someone wants gone cannot be erased within the integration; the user must delete the file.
- **Bad**: a schema change must copy or extend data without rewriting rows.

### Confirmation

`test_database_rejects_rewriting_history` tries to update and delete rows. `test_newer_format_is_refused` covers the version check.

## More Information

- **Re-evaluate when**: a schema change needs to rewrite rows, or a user must be able to erase single entries.
