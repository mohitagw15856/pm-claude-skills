# Goals: a long-term aim with a check-in rhythm

Personal agents such as Meta Muse take a goal, plan it and come back to ask how it is going. `pm-claude-skills goal` is the same loop as a local file, so it works with any assistant, or with none.

```bash
npx pm-claude-skills goal add "Cut onboarding drop-off to 15%" --by 2027-03-31 --every 14 --skill okr-builder
npx pm-claude-skills goal list            # open goals, with status and the next check-in date
npx pm-claude-skills goal due             # goals whose check-in is today or overdue
npx pm-claude-skills goal checkin 1 "Step 3 rewrite shipped; drop-off 19%" --status on-track
npx pm-claude-skills goal show 1          # one goal with its history
npx pm-claude-skills goal done 1 --note "Reached 14.6% in March"
```

## What it stores

`./.pm-skills/goals.json` for the project, or `~/.pm-skills/goals.json` with `--global` (`PM_SKILLS_HOME` moves the home folder). Each goal has its text, an optional deadline, how often to check in (days; 14 if you do not say), an optional skill to use for the review, and a list of dated check-ins with one of three statuses: `on-track`, `at-risk`, `off-track`.

## What `due` gives you

For each goal that is due, `goal due` prints a prompt to paste into your assistant. The prompt carries the goal, the days left and the last three check-ins, and asks the assistant to question you about what changed before it says anything. It ends with "Do not invent progress I have not reported", or names the skill you attached. Then you record the answer with `goal checkin`.

`goal due` always exits 0, so it is safe in a shell profile or a scheduled job. `--json` on `list`, `due` and `show` gives the same data for scripts.

## What it does not do

It does not call a model, send a reminder, or decide whether a goal is on track. It keeps the record and tells you when a review is due. If you want the review to run on a schedule, pair it with [schedule-recipe](../skills/schedule-recipe/SKILL.md) or, in an agent with its own scheduler, [agent-scheduled-task-spec](../skills/agent-scheduled-task-spec/SKILL.md).
