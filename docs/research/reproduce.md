# Reproducing our measurements

Every with-and-without result in the [uplift ledger](https://mohitagw15856.github.io/pm-claude-skills/uplift.html) that names a `local:` model can be rerun by anyone, for free, on their own machine.

## What you need

- Node.js 20 or later, and this repository.
- [Ollama](https://ollama.com), or any local server that speaks the chat-completions format on localhost.
- The two models named in the ledger rows you want to reproduce, for example `ollama pull llama3.1:8b` and `ollama pull gemma3:12b`. About 16 GB of memory is enough for that pair.

## The command

```bash
ollama serve                       # in another terminal, if it is not already running
node scripts/measure-local.mjs --model llama3.1:8b --judge-model gemma3:12b --plan   # see the queue first
node scripts/measure-local.mjs --model llama3.1:8b --judge-model gemma3:12b
```

The tasks are in [`evals/prove-tasks/`](../../evals/prove-tasks/), one per line. The skill text is whatever is in `skills/` at the commit you have checked out; each ledger row records a fingerprint of the text it measured, so check out the matching commit to measure the same text.

## What will and will not match

- **Will match:** the input-token overhead of the skill, to within a few tokens. It depends only on the text and the tokenizer.
- **Will be close:** the change in output length.
- **Will vary:** the judge's preferences. Local models are not deterministic, and with six comparisons a single changed verdict moves the result. A split of 3 to 3 and a split of 2 to 4 are the same finding. Run it more than once before disagreeing with a row.

If your results differ in a way that changes the conclusion, that is useful: open an issue with your receipt, or add your rows to the ledger with `--by your-github-handle`.

## Reproducing the evaluation in the technical report

The scores in [the technical report](../papers/skill-evaluation-2026.md) were produced with a hosted model and cost credit to rerun (`node evals/run-evals.mjs`). The summary statistics in the report can be recomputed from `evals/results.json` with no model call.

## The format

Receipts and the ledger are specified in [RFC 0004](../rfcs/0004-skill-measurement-receipt.md), with a JSON Schema in `schemas/prove-receipt.schema.json`.
