# Storage and Recovery

The chart is one SQLite file that only grows. This page covers how it is protected and how to get it
back.

## How a Save Works

1. The new version is written to the database in one transaction and flushed to disk.
2. The chart in memory and the sensors update.
3. The CSV copy is replaced. If that fails, the save still counts and the log names the problem.

Triggers in the database reject every update and delete, so a bug cannot rewrite history.

## Restore a Chart

1. Stop Home Assistant.
2. Take `<name>.db` from a backup. If it does not open, use `<name>.snapshot.db` from the same backup
   and rename it to `<name>.db`.
3. Put the file in `<config>/fertility_chart/` and start Home Assistant.

With only a CSV copy left, create a chart, put the file in the `import` folder, and run
`import_chart`. This restores the latest version of each day but not the earlier versions.

## Read a Chart Without Home Assistant

The CSV opens in any spreadsheet. The database opens in any SQLite tool:

```sql
SELECT * FROM day_revision
WHERE id IN (SELECT MAX(id) FROM day_revision GROUP BY day) AND cleared = 0
ORDER BY day;
```

## Backups That Last

Automatic Home Assistant backups are deleted after a set number of copies. Keep one copy outside your
home, and store a manual backup or an `export_chart` file at least once a year.
