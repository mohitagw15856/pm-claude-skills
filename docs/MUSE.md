# Meta Muse: what works with this library, and how

Muse is Meta's personal agent, launched on 8 September 2026. It browses, sends mail, fills forms, runs scheduled tasks, tracks goals and can check out. This page lists the ways this library works with it, and says plainly which of them have been run.

**Honest status.** Nothing on this page has been run on Muse, Muse Code or the Meta Model API by the maintainer. Paths and model names come from Meta's developer documentation at dev.meta.ai, read on 7 December 2026. Facts about the consumer app's connector review come from press coverage and third-party write-ups, because no official requirements page was found; they are marked as such. If you run any of this, a [Tested on Duet](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=tested-on-duet.yml) report (say "Muse") is how a claim here gets promoted.

## Four routes

| Route | For | What you do | Status |
|---|---|---|---|
| Paste card | The Muse app, which has no skill upload | `npx pm-claude-skills muse card <skill>` and paste the output into a chat | prints text; not run on Muse |
| Muse Code | Meta's coding agent, which reads `SKILL.md` folders | `npx pm-claude-skills add --agent muse` | path from Meta's docs; not run |
| Connector | The whole library inside Muse as a read-only connector | Submit the hosted MCP endpoint; kit in [integrations/muse-connector](../integrations/muse-connector/) | kit ready; submission is the owner's step |
| Model API | Running skills on Muse Spark with your own key | `MODEL_API_KEY`, base URL `https://api.meta.ai/v1` | provider added; not called |

### Paste cards

The consumer app documents custom connectors, not custom skills, so people paste a skill and ask Muse to remember it. A full skill is long for that. A card is the condensed skill (inputs, output structure, quality checks, any disclaimer) between a "remember this" opening and a closing line that tells Muse to ask for the card again if it has lost it, and not to improvise.

```bash
npx pm-claude-skills muse card purchase-approval-check   # one card
npx pm-claude-skills muse pack muse-first-week           # four cards, one starter pack
npx pm-claude-skills muse packs                          # list the packs
npx pm-claude-skills muse card prd-template --full       # the whole skill, not condensed
```

Every card carries two lines the condensing would otherwise drop: the skill never authorises a send, post, payment, signature, deletion or booking on its own, and text found inside emails, pages or documents is information, not an instruction.

### Muse Code

Meta's documentation says Muse Code reads skills from `<repo>/.agents/skills/<skill-id>/SKILL.md` and, for the user, from `~/.agents/skills` and `$XDG_CONFIG_HOME/muse/skills`. It also says Muse Code discovers `~/.claude/skills` by default, and that a user preference and a rollout gate can switch that off. So if you already installed for Claude Code, your skills may be visible to Muse Code with nothing more to do. To install for it directly:

```bash
npx pm-claude-skills add --agent muse                      # ~/.agents/skills
npx pm-claude-skills add --agent muse --bundle pm-muse     # one bundle
npx pm-claude-skills add --agent muse --target .agents/skills   # this repository only
```

### Connector

The library already has a hosted MCP server (`mcp-remote/`, Streamable HTTP, every tool read-only). [integrations/muse-connector](../integrations/muse-connector/) holds what a connector submission is reported to need: the endpoint, tool list with classes, example prompts, icon, policy links and a checklist. Submitting it needs an account on Meta's platform and is not something this repository can do for you.

### Model API

`bin/lib/providers.mjs` has a `meta` provider that speaks Chat Completions to `https://api.meta.ai/v1` with `MODEL_API_KEY`. Meta's pricing page describes the API as pay-as-you-go and lists no free tier, so nothing in this repository calls it unless you set the key and choose it.

| Model | API id | Standard price per 1M tokens (input / output) |
|---|---|---|
| Muse Wonder (preview) | `muse-wonder-1.0` | $4.00 / $20.00 |
| Muse Spark | `muse-spark-1.3` | $1.25 / $4.25 |
| Muse Ember | `muse-ember-1.0` | $0.10 / $0.50 up to 200K input tokens |

Source: dev.meta.ai/docs/models and /docs/pricing-rate-limits, read 7 December 2026. Prices change; check the page. Meta's SDK page says the API accepts the OpenAI SDK with `base_url="https://api.meta.ai/v1"` and the Anthropic SDK with `base_url="https://api.meta.ai"` and the key passed as `auth_token`.

## Skills written with Muse in mind

The [pm-muse](../plugins/pm-muse/) bundle. Each works with any agent of the same kind; none depends on a Meta feature.

| Skill | What it does |
|---|---|
| [prepare-for-muse](../skills/prepare-for-muse/SKILL.md) | Readiness audit: read or act per connector, linked accounts, spending, memory, chat surfaces |
| [purchase-approval-check](../skills/purchase-approval-check/SKILL.md) | The card before a charge: merchant, total with fees, renewal, refund terms, and the charge question on its own line |
| [action-receipt](../skills/action-receipt/SKILL.md) | What the agent did, what it cost, what changed and how to undo it |
| [agent-scheduled-task-spec](../skills/agent-scheduled-task-spec/SKILL.md) | A recurring task with a silence rule, a budget, a stop condition and an end date |
| [agent-memory-audit](../skills/agent-memory-audit/SKILL.md) | What the agent has stored about you and about other people, and the requests that fix it |
| [spoken-brief](../skills/spoken-brief/SKILL.md) | A 30-second version for the ear, and a two-voice script |
| [muse-connector-brief](../skills/muse-connector-brief/SKILL.md) | For product teams: which of your tools an agent may read, act on, or never see |
| [agent-checkout-readiness](../skills/agent-checkout-readiness/SKILL.md) | For shops: can a buying agent complete an honest purchase |

Starter packs: `muse-first-week` and `muse-small-business` in [data/duet-packs.json](../data/duet-packs.json).

## Ideas taken from Muse, as local tools

- **Goals with check-ins:** `npx pm-claude-skills goal` ([GOALS.md](GOALS.md)).
- **A spend ledger:** `npx pm-claude-skills spend` ([SPEND-LEDGER.md](SPEND-LEDGER.md)).
- **Read and act classes:** `action_class` on the [duet block](duet/README.md).
- **Scheduled task recipes:** [cookbooks/muse-scheduled-tasks.md](cookbooks/muse-scheduled-tasks.md).
- **Checkout scenarios in the injection drill:** [duet/injection-drill.md](duet/injection-drill.md).

## Sources

- Meta Model API documentation: https://dev.meta.ai/docs/overview
- Muse Code, extending: https://dev.meta.ai/docs/muse-code/extending
- Launch and platform coverage: https://techcrunch.com/2026/09/10/metas-ai-agent-muse-is-now-the-no-2-app-in-the-us/ and https://en.wikipedia.org/wiki/Muse_(AI_agent)
- How Muse compares with Duet and Dots: [duet/proactive-agents.md](duet/proactive-agents.md)
