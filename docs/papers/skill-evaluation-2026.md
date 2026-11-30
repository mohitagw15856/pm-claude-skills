# What an LLM judge says about 400 agent skills, and what it cannot say

**Technical report, draft.** Mohit Aggarwal. PM Skills project, November 2026.
Data: [`evals/results.json`](../../evals/results.json), generated 18 October 2026. Cases: [`evals/cases.json`](../../evals/cases.json).

> Status: a draft written from the data in this repository. It has not been peer reviewed. To make it citable, archive a tagged release on a service that issues a DOI and add the DOI here.

## Summary

We ran one curated task per skill for 400 skills of an open-source library of agent skills, generated an output with the skill loaded, and had a language model score each output from 1 to 5 on four dimensions. The mean overall score was 4.58. The dimensions were not equal: structure scored highest (4.84) and grounding lowest (4.08). On the 28 skills run on two models, the smaller model averaged 4.41 against 4.65 for the larger, and matched or beat it on 14 of 28. We argue that the high average is weak evidence of quality, because of how it was measured, and that the gap between structure and grounding is the more useful finding.

## Method

- **Skills and cases.** Each skill is a Markdown file of instructions. Each case is one realistic request written for that skill. One case per skill.
- **Generation.** The skill's text is given as the system prompt and the case as the user message. One run per case.
- **Judging.** A judge model scores the output on four dimensions, each from 1 to 5: structure, completeness, usefulness, and grounding (staying within the input and not inventing facts). The overall score is the mean of the four.
- **Models.** 400 skills were run on `claude-sonnet-4-6`, and 28 of them also on `claude-haiku-4-5-20251001`. The judge was `claude-sonnet-4-6`.

## Results

**Overall, 400 skills on the larger model.** Mean 4.58, median 4.75, minimum 1.00.

| Overall score | Skills |
|---|---:|
| 5.00 | 108 |
| 4.50 to 4.99 | 215 |
| 4.00 to 4.49 | 39 |
| below 4.00 | 38 |

**By dimension, mean score.**

| Dimension | Larger model (400 skills) | Smaller model (28 skills) |
|---|---:|---:|
| Structure | 4.84 | 4.86 |
| Completeness | 4.68 | 4.57 |
| Usefulness | 4.74 | 4.61 |
| Grounding | 4.08 | 3.61 |

**Two models on the same 28 skills.** Smaller model mean 4.41, larger model mean 4.65. The smaller model scored the same or higher on 14 of the 28.

**The lowest scores** on the larger model were `returner-cv` (1.00), `context-bankruptcy` (1.25), `schedule-recipe` (1.25), `release-day-countdown` (2.00) and `tabletop-negotiator` (2.25).

A caution on these five. Four of them were rewritten on the day of the run, after they were scored, to produce a draft from a short brief instead of replying with questions. They have not been scored again, because scoring costs credit. The figures above therefore describe versions that no longer exist. The fifth, `release-day-countdown`, is now in a live A/B test of the same change, recorded in the [experiment log](https://mohitagw15856.github.io/pm-claude-skills/experiments.html).

## What the results support

1. **Skills reliably produce the requested shape.** Structure is near the ceiling on both models. A skill is, among other things, a format specification, and models follow it.
2. **Grounding is the weak dimension, on both models.** Outputs that look complete still contain content the input did not supply. The gap is larger on the smaller model (3.61). For a library whose skills repeatedly say "do not invent a number", this is the result that matters most, and it suggests instructions alone do not prevent invention.
3. **A smaller model is often enough.** On half of the paired skills the smaller model was not worse. Where it was worse, grounding accounts for most of the difference in the averages.
4. **A few skills fail outright.** Scores of 1 to 2 are not noise at the margin; they point to skills whose case and instructions do not fit each other, and each deserves a look.

## What the results do not support

- **They do not show the skills help.** There is no comparison with the same task run without the skill. A capable model may score well on these tasks unaided. The project's `prove` command measures exactly that comparison, but no such measurements have been published yet; the [uplift ledger](https://mohitagw15856.github.io/pm-claude-skills/uplift.html) is empty at the time of writing.
- **The judge is not independent.** The judge is the same model that produced most of the outputs. Models tend to rate their own style favourably, so absolute scores are probably inflated. The ordering between dimensions is more trustworthy than any single number.
- **One case and one run per skill.** There is no estimate of variance. A skill's score could move on a second run or a different case.
- **Cases were written by the project.** They are realistic but not sampled from real use, and they were written by the same people who wrote the skills.
- **Coverage is partial.** 400 of roughly 1,400 skills were scored. The scored set is not a random sample.
- **Scores describe the text at the time.** Skills are edited after they are scored. A score is tied to the version that was run, not to the skill as it reads today.
- **A score is not an outcome.** Nothing here measures whether a document was used, approved or correct.

## What we changed, and what should be measured next

Since these runs, the project has added a deterministic linter for finished documents and an uplift ledger that accepts with-and-without measurements pinned to the exact text of a skill. The measurements that would turn this report into evidence are, in order:

1. With and without comparisons on at least the most-used skills, with a blind judge and two or more runs.
2. A judge from a different model family, to estimate self-preference.
3. Several cases per skill, including a thin brief, to measure how often a skill invents content when information is missing.
4. Human rating of a sample, to calibrate the judge.

## Reproducing

```bash
node evals/run-evals.mjs            # needs an API key and spends credit
node -e "const r=require('./evals/results.json'); console.log(r.results.length)"
```

The summary figures in this report can be recomputed from `evals/results.json` without any API call.

## Citation

See [`CITATION.cff`](../../CITATION.cff).
