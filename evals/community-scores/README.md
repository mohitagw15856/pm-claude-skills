# Community scores

Scores for skills on models the maintainers have not run, sent in by the people who ran them.

**There are no submissions yet.** The table in [`summary.json`](summary.json) is empty until someone sends one.

## Send a score

1. Run a skill with and without its instructions on your own model, on tasks you choose or on the fixed list in [`evals/day-one/tasks.json`](../day-one/tasks.json). `node scripts/day-one-report.mjs --plan --model <id>` prints the commands. A run on a hosted model costs you money; a run on a local one costs time.
2. Add one file, `submissions/<your-github-handle>-<any-label>.json`:

```json
{
  "submitted_by": "your-github-handle",
  "date": "2027-01-15",
  "model": "qwen2.5:7b",
  "judge": "the name of the model that scored the answers, or 'human'",
  "tasks_file": "evals/day-one/tasks.json",
  "scores": [
    { "skill": "meeting-notes", "with_skill": 4.5, "without": 3.5 }
  ]
}
```

3. Run `node scripts/community-scores.mjs` and open a pull request with both files.

Scores run from 1 to 5. A lower score with the skill than without is a result worth sending.

## How they are merged, and what that cannot do

Nothing here can prove that a submission is honest. The summary is built to make a dishonest or careless one matter less: each person counts once for each skill and model, the figure shown is the median of what people reported, and any figure that rests on one person is marked `single_source`. Treat a single-source figure as one person's report and nothing more.
