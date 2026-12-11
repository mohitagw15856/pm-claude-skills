---
aliases: ["Agent Traffic Metrics"]
tags: [pm-skills, skill]
skill: agent-traffic-metrics
description: "Write the measurement plan for AI agents that visit your product on behalf of customers: how to tell them from people and from crawlers, the funnel an agent goes through, the success and harm metrics, and what to log. Use when asked how do we measure agent traffic, are AI agents using our site, set up analytics for agent visitors, what is our agent conversion rate, or add agent traffic to our dashboard. Produces a detection method with its error, an agent funnel, a metric table with definitions, an event list, and a first report. Distinct from agent-readiness-audit, which checks whether agents can use the product, and metrics-framework, which covers the product's human users."
---

# Agent Traffic Metrics Skill

Agent visits sit in your analytics already, miscounted: some as bots and filtered out, some as people with odd behaviour, some as a customer who bounced. Before deciding whether to welcome or limit them you need a count, and the count depends on detection that is honestly imperfect. This plan defines who counts as an agent visitor, the steps they take, and the handful of numbers that say whether they are finishing what their user asked.

Detection of agents is uncertain and the signals change; the plan states its error and does not name signals as reliable for any specific product. It measures; it does not advise blocking or evading detection.

## Working from a brief

Given a description of the product and its current analytics, produce the full plan. Infer and label what is not known. Never refuse for missing context, and never invent a baseline figure.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What customers do in the product and the key conversion
- Your analytics and logging today, and how bots are filtered
- Any agent access you offer: an API, a connector, a published policy
- What decision the numbers are for: invest, limit, price

## Output Format

### Who counts

Three classes: people; agents acting for a named customer; crawlers and scrapers. The definition of the middle class in one sentence.

### Detection

| Signal | What it suggests | Weakness |
|---|---|---|
| declared identity (a connector, an API key, a stated user agent) | agent, high confidence | only the ones that declare |
| behaviour (no pointer movement, form filled in one step, direct deep links) | possible agent | also fits assistive technology and power users |

State the expected error, and that assistive technology users must not be classed as agents and degraded.

### Agent funnel

Arrive, read (can it get price, stock, terms), act (add, fill, submit), confirm (did the action complete), return (does the same customer's agent come back).

### Metrics

| Metric | Definition | Why |
|---|---|---|
| Agent task completion | completed actions over started, declared agents only | the headline |
| Stop reasons | where agents stop, by step | the fix list |
| Harm: wrong orders, cancellations and complaints from agent-originated actions | per 100 completed | the guardrail |
| Load | requests per completed task | cost |

### Events to log

Name, properties, and the privacy note for each; nothing that identifies the customer beyond what you already hold.

### First report

One page after 30 days: volume by class with the error stated, the funnel, the top three stop reasons, and the decision it supports.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] The agent class is defined in one sentence
- [ ] Detection lists weaknesses and an expected error
- [ ] Assistive technology is protected from misclassification
- [ ] There is a harm metric beside the success metric
- [ ] No baseline figure is invented

## Anti-Patterns

- [ ] Do not report agent volume without the detection error
- [ ] Do not count crawlers as agent customers
- [ ] Do not use behaviour alone to degrade a visitor's experience
- [ ] Do not measure completion without measuring wrong or reversed actions
- [ ] Do not log more about the customer than you did before

## Example Trigger Phrases

- "How do we measure AI agent traffic?"
- "Are agents using our site, and are they finishing?"
- "Set up analytics for agent visitors"
- "Add an agent funnel to our dashboard"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-traffic-metrics | source: skills/agent-traffic-metrics/SKILL.md | sha256: 257845ec74fd9797dab18637c59aed05bc38a68ef1b66c729f329e80c703a99e | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
