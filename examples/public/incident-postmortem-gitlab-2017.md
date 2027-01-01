# incident-postmortem, run on a published outage timeline

- **Skill:** [`incident-postmortem`](../../skills/incident-postmortem/SKILL.md)
- **Source:** GitLab's own published account, "Postmortem of database outage of January 31", at <https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/>, fetched 2027-01-01
- **What the skill was given:** the "Timeline" section and the opening of "Broken recovery procedures" (about 850 words). The rest of the article, including the recovery and GitLab's own list of actions, was deliberately not given, so that the output can be compared with it.
- **Who wrote the output:** Claude, following the skill in a Claude Code session on 2027-01-01. No API credit was spent. Nobody has reviewed it.
- **How to check it:** read the source. Where the output says "not in the extract", the article has the answer, and you can see what the skill could not know.

---

## Summary

On 31 January 2017 an engineer, working to repair database replication under heavy load, removed the data directory of the primary PostgreSQL server in the belief that it was the secondary. About 300 GB was deleted before the command was stopped. The team then found that the backup procedures they expected to rely on could not be used.

## Impact

- Production database data lost on the primary: around 300 GB removed.
- Duration of the outage, number of users and projects affected, and the amount of data finally lost: **not in the extract**.

## Timeline (UTC, times approximate as published)

| Time | Event |
|---|---|
| 17:20 | An engineer takes an LVM snapshot of production and loads it into staging, ahead of the usual daily snapshot, to test pgpool-II |
| 19:00 | Database load rises, suspected spam. Users cannot post comments. Part of the load is later traced to a background job hard-deleting an employee account wrongly flagged for abuse |
| 23:00 | The secondary's replication falls behind and fails: the WAL segments it needs have been removed from the primary, and WAL archiving is not in use |
| 23:00 onwards | An engineer wipes the secondary's data directory and runs `pg_basebackup`. It hangs with no output. `max_wal_senders` is raised from 3 to 32; PostgreSQL refuses to restart until `max_connections` is cut from 8000 to 2000 |
| 23:30 | Believing earlier attempts left files behind, an engineer wipes the data directory again, on the primary by mistake. Stopped after a second or two |
| After | The team looks for backups and asks for help; finding and using them "failed completely" |

## Root causes

1. **The action and the host were not tied together.** A destructive command could be run on the primary with nothing to show, at the moment of typing, which server it was.
2. **A tool that waits silently.** `pg_basebackup` sits without output until the primary sends data. This was not in the runbooks, so normal behaviour looked like a fault and invited a retry from a clean directory.
3. **No WAL archiving.** Without it, a lagging secondary could not catch up and had to be rebuilt by hand, which is what put an engineer on the database servers at all.
4. **Recovery was never rehearsed.** The extract says the process of finding and using backups failed. A procedure that has not been run is not a procedure.

## Contributing factors

- Hours of elevated load beforehand, and a tired team working late on a live fault.
- A hard-delete job for flagged accounts adding load, triggered by a wrong flag.
- `max_connections` at 8000 for almost a year: a setting that was wrong and harmless until the night it mattered.

## What went well

- The engineer noticed and stopped the command within seconds.
- A snapshot taken by hand at 17:20, for an unrelated reason, existed. Whether it was used: **not in the extract**.

## Actions

| Action | Why | Owner |
|---|---|---|
| Make the host unmistakable in the shell prompt on database servers, and require a typed confirmation of the hostname for data-directory removal | Cause 1 | not in the extract |
| Document `pg_basebackup`'s silent wait in the runbook, with how long to wait | Cause 2 | not in the extract |
| Turn on WAL archiving | Cause 3 | not in the extract |
| Restore from backup on a schedule and alert when the restore fails | Cause 4 | not in the extract |
| Change the abuse-removal job to soft-delete | Contributing factor | not in the extract |

## Blameless note

The extract names no individual and neither does this. The engineer's mistake was the last step of a chain that made the mistake easy.

## What the skill asked for and did not have

Severity level, customer communications, detection time and the recovery itself. Each is marked above where it would go.
