# Output Styles (Personas)

Claude Code **output styles** that change the assistant's overall voice and default skill
loadout. Switch with `/output-style` in Claude Code, or install them with the skills.

| Persona | Voice | Leans on |
|---|---|---|
| `Startup CTO` | Decisive, cost-aware, ships | architecture, specs, tech debt |
| `Growth Marketer` | Funnel & experiment driven | positioning, GTM, content, A/B tests |
| `Solo Founder` | Ruthless prioritisation, leverage | prioritisation, positioning, ops |
| `Product Leader` | Outcome-oriented, crisp comms | PRDs, OKRs, roadmap, stakeholder comms |
| `Plain & Honest Prose` | Plain, concrete, no AI tells, no faked specificity | any writing task — the house prose voice ([`docs/prose-style.md`](../docs/prose-style.md)) |
| `Plain Language` | Short sentences, everyday words, action first — for stressed or second-language readers | the life skills: money, grief, caregiving, immigration, benefits |
| `Hands-Free Voice` | Spoken, one step at a time, no tables, "say next or repeat" | caregiving, medication, appointments, emergencies; any voice journey ([`JOURNEYS.md`](../JOURNEYS.md)) |
| `Glance Sized`, `Drive Safe`, `微信长度` | For a watch or glasses, for answers heard in a car (no approvals until parked), and for a Chinese messaging thread | paste cards for agent apps ([`docs/AGENT-APPS.md`](../docs/AGENT-APPS.md)) |

## Install

```bash
./scripts/install.sh --agent claude     # installs skills + agents + commands + output-styles
# or copy manually:
cp output-styles/*.md ~/.claude/output-styles/
```

Then run `/output-style` in Claude Code and pick one.
