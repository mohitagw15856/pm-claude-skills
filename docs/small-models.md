# Using skills with small and local models

A full skill is written for a large hosted model. It can run to several thousand tokens, and that text is added to every request. On a model that runs on a laptop, that is a large share of the context window, and our first measurements suggest it does not always help.

## Slim versions

Some skills ship a second file, `SLIM.md`, beside `SKILL.md`. It keeps the output structure and the few rules that matter, and drops the examples, variations and background. A slim file is at most 2,400 characters and at most a quarter of the full skill; `node scripts/check-slim.mjs` enforces that.

| Skill | Slim file |
|---|---|
| `meeting-notes` | [`skills/meeting-notes/SLIM.md`](../skills/meeting-notes/SLIM.md) |
| `prd-template` | [`skills/prd-template/SLIM.md`](../skills/prd-template/SLIM.md) |
| `stakeholder-update` | [`skills/stakeholder-update/SLIM.md`](../skills/stakeholder-update/SLIM.md) |

To use one, give your model the contents of `SLIM.md` as its system prompt or instruction file in place of `SKILL.md`. In a tool that reads a skills folder, copy it over the installed `SKILL.md` for that skill.

## Does the slim version do better?

Sometimes, and not for every skill. First results, 1 December 2026, with `llama3.1:8b` writing, `gemma3:12b` judging blind, three tasks run twice each:

| Skill | Version | Preferred with the skill | Tokens added per request |
|---|---|---|---|
| `prd-template` | full | 6 of 6 | 2,801 |
| `prd-template` | slim | 4 of 6 | 364 |
| `stakeholder-update` | full | 6 of 6 | 3,091 |
| `stakeholder-update` | slim | 5 of 6 | 310 |
| `meeting-notes` | full | 3 of 6 | 3,229 |
| `meeting-notes` | slim | 0 of 6 | 274 |

What this suggests, with six comparisons each and one pair of models:

- The slim versions of `prd-template` and `stakeholder-update` keep most of the benefit for about a tenth of the cost.
- The full versions did better than the slim ones where the skill helped at all.
- `meeting-notes` did not help on this model in either form, and the slim version did worse than no skill. A second single run of the slim version was preferred in 1 of 3. The judge's reasons pointed to missed information, not to format.

Do not take our word for it. Full and slim versions are measured separately, with and without, and every result is in the [uplift ledger](https://mohitagw15856.github.io/pm-claude-skills/uplift.html), marked "(slim)". The results so far are from small local models and a handful of tasks, so read them as a first look.

## Measure it yourself, free

With [Ollama](https://ollama.com) or another local server running:

```bash
node scripts/measure-local.mjs --model llama3.1:8b --judge-model gemma3:12b
```

That runs each skill that has tasks in `evals/prove-tasks/`, full and slim, with and without, using the second model as a blind judge. Nothing leaves your machine. Stop it whenever you like; running it again carries on where it stopped. To add your results to the public ledger, add `--by your-github-handle` and open a pull request with `data/uplift-ledger.json`.

## Writing a slim version

1. Keep the output structure exactly. That is most of what a skill does for a small model.
2. Keep at most five rules: the ones a model breaks when it is not told.
3. Tell it what to do when information is missing: mark the gap, never invent.
4. Cut examples, variations by audience, scoring rubrics and background.
5. Run `node scripts/check-slim.mjs`, add tasks to `evals/prove-tasks/<skill>.txt`, and measure both versions before claiming the slim one is better.
