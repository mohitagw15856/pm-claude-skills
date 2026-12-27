# Simo's pause: the format

A pause is what an agent shows a person before it does something that is hard to take back. It answers four questions, always in the same order, so that a person supervising many agents can read each one in a few seconds.

![Simo's pause card](../brand/simo-pause-card.svg)

## The record

One JSON object. In a log, one object on each line.

| Field | Meaning |
|---|---|
| `schema` | Always `simo/pause/1`. |
| `id` | A short id made from the record's content. It names the record; it protects nothing. |
| `kind` | `pay`, `sign`, `send`, `publish`, `delete` or `other`. |
| `what` | One line saying what is about to happen. Required. |
| `to` | Who receives it. May be empty, and is then shown as "not said". |
| `amount`, `currency` | How much money moves. `amount` is `null` when none does. A payment must have an amount. |
| `undo` | `yes`, `no` or `unknown`. Unknown is shown as "not known; treat it as no". |
| `agent` | Which agent is asking. |
| `asked_at` | When, in ISO 8601. |
| `status` | `waiting`, `approved` or `refused`. A new pause is always `waiting`. |
| `decided_by`, `decided_at` | The person who answered, and when. A decision needs a name and can be made once. |

## The rules

1. Show the four answers before the step, not after it.
2. Do nothing while the status is `waiting`.
3. If you do not know whether the step can be undone, say `unknown`. Never guess `yes`.
4. Only a person changes the status. An agent never approves its own pause.
5. Keep the record. A decision is written as a new line with the same `id`; the last line for an id is the one that counts.

## Using it

```bash
node scripts/simo-world.mjs pause --kind pay --what "the March hosting invoice" --to "Example Hosting Ltd" --amount 1944 --currency GBP --undo no --agent books-agent --log pauses.jsonl
node scripts/simo-world.mjs decide <id> yes --by "Your Name" --log pauses.jsonl
```

From an agent connected to the MCP server, call the `simo_pause` tool and show the person what it returns. The tool does nothing else and always returns `waiting`.

To see what is waiting, open the log on [the oversight page](https://mohitagw15856.github.io/pm-claude-skills/simo-oversight.html). It is read in the browser and sent nowhere.

## What this is not

It is a way of asking, not a lock. An agent that ignores the pause is not stopped by it; real control belongs in the permissions of the tool that pays or sends. No agent or product is known to use this format yet.
