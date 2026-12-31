# Releasing

[Release Please](https://github.com/googleapis/release-please) keeps one release pull request open. Merging it publishes the release.

> [!WARNING]
> The release automation is set up in code but has never run. It stays off until the variable `RELEASE_APP_CLIENT_ID` exists. Do not publish before the [first release checks](#before-the-first-public-release) are done.

## How a Release Happens

1. Merge changes into `main` with Conventional Commit titles. `feat`, `fix`, `perf`, `revert`, and breaking changes (`!`) cut a release.
2. The Release workflow opens or updates `chore: release X.Y.Z`, which sets every version and writes `CHANGELOG.md`.
3. Merging that pull request creates the tag `vX.Y.Z` and a draft release.
4. The tag starts the workflow again. It waits for `main`'s CI run on that commit, stops unless it passed, builds, attests and attaches `fertility_chart.zip`, and publishes the release.

## Setup

| Setting | Value |
| --- | --- |
| Release App | Installed on this repository |
| Repository variable `RELEASE_APP_CLIENT_ID` | The App's client ID |
| Environment `main` | Limited to the `main` branch |
| Secret `RELEASE_APP_PRIVATE_KEY` in environment `main` | The App's private key |
| [Rulesets](../.github/rulesets/README.md) | Applied |

## Before the First Public Release

1. Have a trained practitioner check the default charting rules.
2. Test an upgrade and a restore on a system that is not in daily use.
3. Install the release App and add its credentials.

## Recovery

If a tag run fails because of an outage, re-run its failed jobs. If it stopped because CI failed, re-run CI's failed jobs first; if the commit has no CI run, start one with `gh workflow run ci.yml --ref vX.Y.Z`. If its files have expired, start it again for the same tag:

```sh
gh workflow run release.yml --ref vX.Y.Z
```

If the tagged code is at fault, fix it on `main` and ship the next patch release.
