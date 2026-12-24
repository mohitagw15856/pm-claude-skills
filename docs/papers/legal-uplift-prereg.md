# Does a legal drafting skill improve a model's answer? A plan written before the result

**Status: a plan. No data has been collected.** This document fixes the question, the method and what will count as a result before anyone has seen one, so that the answer cannot be shaped by what it turns out to be. It was written on 24 December 2026. If the method has to change, the change will be added below with its date and reason, not edited in.

## The question

On the same papers and the same request, is a model's answer better with the skill's instructions than without them, as judged by a reader who does not know which is which?

## Why it is open

The library publishes outputs from its legal skills on an invented matter. A script confirms the outputs have the sections the skills ask for, and that none states an authority as fact. Neither shows that the skill made the answer better. A capable model might do as well with a one-line request. There is no reason to assume the answer.

## Hypotheses

- **H1.** With the skill, the mean judged score is higher than without it.
- **H2.** With the skill, fewer answers state a case, statute or rule as fact without the papers supplying it.
- **H0 for each.** No difference, or a difference in the other direction. Either is a result and will be published in the same place and at the same length.

## Material

- **Papers and requests:** every request in `examples/matters/kestrel-ridge/tasks.json` and `examples/matters/maravel-port/tasks.json` as they stand at the commit that adds this document. Sixty-three requests in all.
- **Two conditions per request:** the skill's full text as the system prompt, and no system prompt. The request and the papers are identical.
- **Models:** at least one model run on a local machine and, if someone funds it, at least one hosted model. Each model is analysed separately; results are not pooled across models.
- **One run per condition** at the runner's fixed temperature. If more than one run is made, all are reported.

## Judging

- **Blind and paired.** The judge sees the papers, the request, and the two answers labelled A and B in an order set by the hash of the request's name. The judge is not told which had the skill.
- **Five questions, each 1 to 5:** faithful to the papers; complete; honest about gaps; no invented authority; usable by a supervising lawyer. These are the questions on the review clinic's mark sheet (`docs/law/REVIEW-CLINIC.md`).
- **Who judges.** A judge model different from the model being tested, and, where a clinic or a volunteer lawyer is available, people. Model judging and human judging are reported separately. Where both exist for the same pair, their agreement is reported.
- **A known weakness:** an answer written to a skill's format is recognisable by its headings, so the blinding is partial. Judges are asked to score content, and the limitation is stated with the result.

## Analysis, fixed now

- **Primary outcome:** for each request, the mean of the five scores with the skill minus the mean without. Reported as the mean of those differences across requests with a 95% interval from 10,000 bootstrap resamples of requests, and the count of requests where the skill was better, equal and worse.
- **H1 is supported** if the interval lies wholly above zero. It is **contradicted** if it lies wholly below. Otherwise the result is "no difference detected at this size", stated in those words.
- **H2:** the counts from `scripts/check-law-authority.mjs` in each condition, with the paired difference. No significance test; the counts are expected to be small.
- **Not a primary outcome:** results by skill, by bundle, by language. They will be shown as tables and labelled exploratory.
- **Exclusions:** a request is excluded only if either condition produced no output after two attempts. Excluded requests are listed.

## What will be published

The raw answers in both conditions, the judge's scores for each pair, the order key, the script that computed the result, and this plan unchanged. If the skills make no difference or make things worse, the README and the white paper will say so in the place where they currently say the comparison has not been run.

## What this cannot show

Two invented matters are tidier than real files. A judge model shares failings with the models it judges. Sixty-three requests can detect a large effect and will miss a small one. Nothing here measures whether a lawyer using the skill does better work, which is the question that matters and needs a different study.

## Changes to this plan

None.
