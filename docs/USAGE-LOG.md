# A usage log that stays on your machine

Which skills do you really use? The library cannot know, and should not. You can.

The log is **off unless you turn it on**. When it is on, each use of a skill adds one line to `~/.pm-skills/usage.jsonl`: the time and the skill's name. No request, no output, no file name, no machine or account name. The code that writes it, `bin/usage.mjs`, has no network code at all.

This is separate from the opt-in counter in [TELEMETRY.md](TELEMETRY.md), which does send a skill name to a server when you set a different variable.

## Turn it on

1. Set `PM_SKILLS_USAGE_LOG=1` in your shell profile. `npx pm-claude-skills run` then logs each run.
2. For skills used inside Claude Code, add the `Skill` hook from [hooks/settings.example.json](../hooks/settings.example.json).

## Read it

```bash
npx pm-claude-skills usage              # most used first
npx pm-claude-skills usage --since 30   # the last 30 days
npx pm-claude-skills usage --unused     # installed skills the log has never seen
npx pm-claude-skills usage --share      # names and counts only, as JSON
npx pm-claude-skills usage --forget     # delete the log
```

## Sharing, if you choose

`--share` prints skill names and counts with every time removed. If you want a retirement round to know what you use, paste that into an issue. Nothing is sent unless you paste it. A skill name can say something about your work, so read the list before you share it.

## What it does not show

- A skill the model used without the `Skill` tool, or in a tool that has no such hook, is not logged.
- A skill that was suggested and ignored is not logged either: this counts uses, not misses.
- The hook has been tested by feeding it events by hand. It has not yet been tried in a live session.
