# Widget prompt lint (GitHub Action)

Reads prompts for Claude Home Screen widgets and reports, for each one, which of the [seven lines](../../docs/widgets/README.md#the-seven-lines) it is missing and which limits in [LIMITS.md](../../docs/widgets/LIMITS.md) it would break. It is the same check as `node scripts/check-widgets.mjs --lint <file>`.

**Untested in GitHub Actions.** The script it calls passes its own tests; the Action wrapper has not been run in a workflow yet.

```yaml
- uses: actions/checkout@v4
- uses: mohitagw15856/pm-claude-skills/action/widget-lint@main
  with:
    files: prompts/next-train.txt prompts/water.txt
    strict: 'false'
```

What to know before relying on it:

- It matches words. A line said in unusual words is reported missing, and a line that is only mentioned is reported present.
- It reads a prompt. It does not make or run a widget, and a prompt that passes can still produce a poor one.
- It makes no network call and uses no model. The limits come from the copy of `LIMITS.md` at the ref you pin, so pin a recent one.
- With `strict: 'false'` (the default) the job never fails; read the job summary.
