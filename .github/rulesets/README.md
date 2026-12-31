# Rulesets

These files describe the repository's intended rulesets, so that a change to a rule can be reviewed.

> [!WARNING]
> **None of them is active yet.** GitHub does not enforce rulesets on a private repository with a free plan. Apply them when the repository becomes public or the plan changes. Until then, the rules hold only because people and agents follow them.

| File | What it enforces |
| --- | --- |
| [main.json](main.json) | `main` changes only through squash-merged pull requests with resolved review threads and the checks `CI passed`, `security / pass`, `PR title`, and `mutation-floor`. No force pushes or deletion. |
| [codeql.json](codeql.json) | A pull request cannot merge while CodeQL reports an open alert or has no result for it. |
| [tags.json](tags.json) | Release tags (`v*`) cannot be moved or deleted. |
| [release-tag-creation.json](release-tag-creation.json) | Only the release App can create `v*` tags. |
| [release-branch-writer.json](release-branch-writer.json) | Only the release App can write the release pull request's branch. |

Actor `6088373` is the release App, which [releasing.md](../../docs/releasing.md) describes. Install the App on this repository before you apply the last two.

Apply a ruleset:

```sh
gh api -X POST repos/mikejhill/home-assistant-fertility-chart/rulesets --input .github/rulesets/main.json
```
