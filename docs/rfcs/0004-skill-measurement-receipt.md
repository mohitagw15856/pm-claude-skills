# RFC 0004 — A receipt for skill measurements

**Status:** Draft · **Author:** pm-claude-skills · **Supersedes:** — · **Requires:** nothing (a JSON file and a convention)

> If you say a skill helps, show the receipt.

## The problem

Skill libraries describe their skills as tested, proven or production-ready. Almost none say what was measured, on which model, against what, or whether the skill has changed since. Models also keep improving, so a skill that helped a year ago may now add cost and nothing else. A reader cannot tell a measured claim from a hopeful one, and an author cannot easily find out which of their own skills still earn their place.

## The convention

A measurement of a skill is a **paired comparison**: the same tasks run on one model with the skill loaded and without it. Its result is a small JSON file, the **receipt**, with four properties.

1. **Pinned to the text.** The receipt carries a fingerprint of the exact skill file that was run (the first 16 hex characters of its SHA-256). When the file changes, every earlier receipt is stale, and says so.
2. **Names its models.** The model that wrote the answers, and the model that judged them. If they are the same, the receipt says the writer marked its own work.
3. **Reports cost beside quality.** How many input tokens the skill adds to every request, and how output length changed. A skill is not free.
4. **Carries its own limits.** The number of tasks and runs, and plain-language caveats written by the tool, not the author.

A minimal receipt:

```json
{
  "tool": "pm-claude-skills prove",
  "version": 1,
  "date": "2026-12-01T09:00:00.000Z",
  "skill": { "name": "meeting-notes", "sha256_16": "49d1d9b4d2902dc2", "variant": "full" },
  "config": { "model": "local:llama3.1:8b", "judge_model": "local:gemma3:12b", "runs": 2, "tasks": 3, "judge": true },
  "summary": {
    "median_output_delta_pct": 101,
    "median_skill_input_overhead_tokens": 3229,
    "judge": { "skill_wins": 3, "skill_losses": 3, "ties": 0 }
  },
  "caveats": ["measured on one model with these tasks - claims transfer only that far"],
  "results": []
}
```

The full shape is in [`schemas/prove-receipt.schema.json`](../../schemas/prove-receipt.schema.json).

## Rules for a valid measurement

- **Same model for both arms.** Only the presence of the skill differs.
- **Blind judging.** The judge sees the two answers in random order and is not told which used the skill.
- **A judge that is not the writer**, where possible. Self-judging is allowed but must be recorded.
- **Tasks written before the result is known**, and published with the receipt.
- **Report everything.** A measurement that shows no benefit is as valid as one that does, and is published the same way.

## The ledger

A ledger is a list of receipts, reduced to their headline fields, with one computed field: whether each still matches the current text of its skill. Anyone can add a receipt from their own run. This repository's ledger is [`data/uplift-ledger.json`](../../data/uplift-ledger.json), shown at [the uplift page](https://mohitagw15856.github.io/pm-claude-skills/uplift.html).

## From receipts to a decision

Receipts make a retirement rule possible. Ours is in [the retirement policy](../RETIREMENT-POLICY.md): a skill that is not preferred on three or more models goes under review. The thresholds are a choice; the point is that the rule is written down before the results are in.

## What a receipt does not show

- That the document produced was correct, used or approved. A judge's preference is an opinion about text.
- That the result holds on other models, other tasks or other languages.
- That the tasks were representative. Publish them so readers can decide.

## Reference implementation

- `bin/prove.mjs` writes receipts, on an API model or on a model on the user's own machine.
- `scripts/uplift-ledger.mjs` validates receipts, keeps the ledger and computes verdicts.
- `scripts/measure-local.mjs` runs a queue of measurements locally and resumes where it stopped.

## Adopting it elsewhere

Nothing here depends on this library. Any tool can write a receipt in this shape for any skill file, and any project can keep a ledger. If you adopt it, keep `version` at 1 and add fields instead of changing the meaning of existing ones.

## Open questions

- Should a receipt embed the tasks, or a fingerprint of them?
- Is one fingerprint enough when a skill ships helper scripts and reference files?
- What is the smallest number of comparisons worth publishing? We use six for a verdict.
