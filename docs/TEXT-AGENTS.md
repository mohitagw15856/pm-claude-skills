# Agents you text

Some agents have no app of their own. You message them over iMessage, SMS or WhatsApp, the way you would a person. Instinct is reported to have launched on iMessage in August 2026, and Poke is named among startup agents with hundreds of thousands of users ([a16z Top 100](https://a16z.com/100-gen-ai-apps-7/), read on 7 December 2026, one source).

A thread changes three things. There is no settings page in view, so limits have to be said in a message. Replies must be short. And a thread feels like a contact, so people share and connect more than they would in an app.

**Not run by the maintainer.** The message and memory limits of these products were not found; the cards below use the chat-sized rules as a reasonable guess.

## Start here

1. Send the limits first. [text-agent-setup](../skills/text-agent-setup/SKILL.md) writes the first three messages and the order to connect accounts: read before act, payment last.
2. Give it skills as pocket cards, which fit one message:

   ```bash
   npx pm-claude-skills agents card action-receipt --for poke --pocket
   npx pm-claude-skills agents cards            # the 25 prebuilt ones
   ```

   On a phone, open the [pocket cards page](https://mohitagw15856.github.io/pm-claude-skills/cards.html) and copy one.
3. Ask for short answers. A card made with `--for poke` or `--for instinct` already carries the [chat-sized](../output-styles/chat-sized.md) rules: 120 words, no tables, and any approval in a message of its own.

## Rules worth keeping in any thread

- An approval request stands alone: what, to whom, how much. If it arrives inside a summary, say no and ask again.
- Never send a code, a password or a card number into the thread.
- Have a stop phrase, and know where to disconnect each account outside the thread.
- After a week, ask it what it remembers about you: [agent-memory-audit](../skills/agent-memory-audit/SKILL.md).

## In a car or at a glance

`--drive` adds rules for an answer heard while driving (no approvals until parked); `--glance` adds rules for one line on glasses or a watch. See [AGENT-APPS.md](AGENT-APPS.md).
