# Tasks in Gemini

Google's agent feature inside Gemini. It is reported to be rolling out free in several countries, with features in the United States that place calls and make payments for the user. That is from one third-party summary read on 7 December 2026 ([source](https://ashutoshai.com/ai-compass/2026/12/02/)); Google's own [November recap](https://blog.google/innovation-and-ai/technology/ai/google-ai-updates-november-2026/) is the place to confirm it. No country list is given here because none was read on a Google page.

**Not run by the maintainer.** Everything below is written from the skills, not from a session with the product.

## Getting a skill in

- **Paste a card:** `npx pm-claude-skills agents card <skill> --for gemini-tasks`. Add `--pocket` for one short message.
- **Gemini CLI** (the coding tool, a different product) reads skill folders: `npx pm-claude-skills add --agent gemini`.
- **A Gem** with the library's instructions: see [integrations/gemini-gem](../integrations/gemini-gem/).

## What to set up before it calls or pays

| Before it | Use | Why |
|---|---|---|
| Phones a business | [business-call-brief](../skills/business-call-brief/SKILL.md) | The objective, the line saying it is an AI, what it must not agree to |
| Pays for anything | [agent-wallet-setup](../skills/agent-wallet-setup/SKILL.md), then [purchase-approval-check](../skills/purchase-approval-check/SKILL.md) | Limits on the payment method; one card per charge |
| Shares someone else's details | [third-party-consent-check](../skills/third-party-consent-check/SKILL.md) | Whether they would expect it |
| Runs something every week | [agent-scheduled-task-spec](../skills/agent-scheduled-task-spec/SKILL.md) | A silence rule and an end date |
| Finishes any action | [action-receipt](../skills/action-receipt/SKILL.md) | What changed, what it cost, how to undo it |

## Three task recipes

Paste the card for the skill first, then the task.

1. **Move an appointment by phone.** "Using business-call-brief: call the clinic on the number from their own website and move my check-up to any weekday after 3pm in January. Do not agree to a fee. Read me the result before confirming."
2. **A weekly reorder with a cap.** "Using purchase-approval-check: every Friday, prepare my usual grocery order. Show me the card with the total and wait for my yes. Never over 120."
3. **A translated call.** "Using live-translate-brief: prepare Thursday's supplier call. Build the glossary, and list every number I must confirm back."

Live translation is reported for Gemini 4 Live Translate (same source, unconfirmed); [live-translate-brief](../skills/live-translate-brief/SKILL.md) is written for any live translation.

## Open questions

Which countries have the calling and payment features, how approvals are shown, and whether the agent keeps pasted instructions between sessions. All three are on the [watch list](../data/agent-watch.json).
