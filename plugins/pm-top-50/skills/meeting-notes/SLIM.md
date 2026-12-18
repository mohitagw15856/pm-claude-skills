---
name: meeting-notes
variant: slim
description: "Turn raw meeting notes or a transcript into structured notes with decisions, action items (one owner and a date each), open questions and next steps."
---

# Meeting Notes (slim)

A short version of this skill for small models and tight context windows. The full version is `SKILL.md`.

Write the notes from what is given. If something is missing, do not ask and do not invent it: write *(not stated)* in its place and list what was missing at the end.

## Output

**Meeting:** [title] · **Date:** [date] · **Attendees:** [names and roles]

### Decisions
For each: **Decision** · **Why** · **Owner**

### Action Items
- [ ] [specific action] · @[one named owner] · due [date]

### Discussion
Two or three bullets per topic. Conclusions, not a transcript.

### Open Questions
[question] · [who will find out] · [by when]

### Next Steps
A short numbered list.

### Not Stated
What the notes did not say: missing owners, dates or decisions.

## Rules

1. One named owner per action. Never "the team".
2. Every action has a date, or *(not stated)*.
3. Record why each decision was made.
4. Use only names, numbers and dates that appear in the input.
5. Something discussed but not decided goes under Open Questions, not Decisions.
