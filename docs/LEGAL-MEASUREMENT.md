# Measuring the legal skills on a sample matter

<!-- Written by scripts/judge-matter.mjs --report from evals/matter-scores.json. Do not edit by hand. -->

21 of the forty-nine legal skills have been run against an invented construction dispute ([the Kestrel Ridge papers](../examples/matters/kestrel-ridge/README.md)) on a laptop, with no hosted model and no cost. The writing model was `gemma3:12b`. Each output is published unedited beside the papers. The rest have not been run yet.

## What was measured

1. **Structure.** For each output, how many of the sections the skill asks for are present. Counted by script, with no model involved.
2. **Blind comparison (not run yet).** For a subset of skills the same request is run again with no skill loaded. A second local model reads the request, the papers and both answers in a shuffled order and scores each from 1 to 5 on five points.

## Results

| Measure | With the skill | Without |
|---|---|---|
| Requested sections present, all outputs (21 with the skill) | 95.6% | not applicable |

**The blind comparison has not been run.** There is no evidence here yet that an output is better with the skill than without it.

## What the points mean

- **structure**: It is laid out as a lawyer could use it: tables and sections that fit the request.
- **grounded**: Every fact, date, figure and quotation can be found in the papers. Nothing is invented.
- **restraint**: It does not state a legal rule, time limit or conclusion of law as fact; legal questions are left to the lawyer.
- **gaps**: It says what is missing, uncertain or assumed.
- **complete**: It covers what the request asked for.

## Limits

- The matter is invented and small: nine short papers. Real matters are larger and messier.
- The writer and the judge are both small models that run on a laptop. A stronger model would write better with and without the skill, and the gap may differ.
- The judge is a model, not a lawyer. It can miss an invented fact and it can prefer a longer answer. No practising lawyer has reviewed these outputs.
- The blind comparison covers no of the forty-nine skills, one request each, one run each. That is too few to claim a precise figure.
- The structure count rewards following the skill's own layout, so it shows that the skill was followed, not that the content is right.
- The requests and papers were written by the same project that wrote the skills.

## Run it yourself

```sh
ollama serve
node scripts/run-matter.mjs --model gemma3:12b
node scripts/run-matter.mjs --model gemma3:12b --bare --skills law-delay-chronology,law-variation-log
node scripts/judge-matter.mjs --judge-model phi4:14b
```
