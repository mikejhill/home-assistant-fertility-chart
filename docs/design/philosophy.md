# Design Philosophy

Fertility Chart is for people who already chart their cycles and want the chart in their own home, for good.

**Promise:** what you record stays exactly as you recorded it, on your own system, for as long as you want it.

## Principles

### P1. Nothing Is Lost

Every save adds a version, and the database refuses to change or delete one. A lost or damaged file stops the chart with an error instead of showing an empty chart. This rules out automatic cleanup, retention limits, and "repair" steps that drop data.

### P2. The User's Words Are the Record

Text is stored as typed, even when the chart does not know the code. Everything calculated is kept apart from what was recorded, and can be calculated again. This rules out correcting, normalizing, or filling in entries.

### P3. Never Guess About Health

A rule comes from a published source or from the user, and the documentation says which. What the software cannot determine, it says it cannot determine. An estimate says that it is one and what it rests on. This rules out forecasts of fertile days, and advice.

### P4. Private by Default

Data never leaves the system. Events and diagnostics carry no chart contents, and notes and intercourse never become entity states. This rules out telemetry, cloud features, and external requests.

### P5. A Day Takes Seconds

The common entry is one tap, and any code is a few. A mistake is a correction away, because earlier versions stay. This rules out confirmation questions for ordinary saves.

### P6. Readable Without Us

The chart is an ordinary SQLite file with a CSV copy beside it. This rules out formats that only this project can read.

### P7. Lean, with a Guide

The chart speaks in codes, because its users know them and short text is fast. A guide explains every code and stays closed until someone opens it. This rules out spelling codes out on buttons, and codes that the guide does not explain.

## Prior Art

| Alternative | What this project takes from it | Why it is not enough |
| --- | --- | --- |
| Paper chart | The codes, and one row per cycle | No reminders or automations, and a single copy |
| Spreadsheet | Free text, and full control of the data | No history of edits, and calculations that can be overwritten |
| Period tracking apps | Quick entry | The data is usually in someone else's cloud, and predictions replace observation |

## Out of Scope

- Predicting ovulation or fertile days. Stamps and fertility describe recorded days by [published rules](../charting-rules.md). Only menses are estimated, from the user's own cycles ([ADR-0005](../decisions/0005-estimate-menses-from-the-users-own-cycles.md)).
- Diagnosing. A concern names something to ask about.
- Replacing instruction from a trained practitioner.
- Storing or syncing charts outside the user's Home Assistant.
