# Many agents at once, and many tool calls in one script

Two recent ideas change how a job gets done. Perplexity Computer is reported to run up to 16 agents on different models at the same time, and its Agent API is reported to have a Code Mode in which the model writes one script that runs tool calls in parallel ([Wikipedia](https://en.wikipedia.org/wiki/Perplexity_AI), read on 7 December 2026, one source). Kimi is described as scheduling many sub-agents in a similar way. Neither was confirmed on a vendor page and neither was run here. The two patterns are general, so this page is written for any agent or MCP client.

## Pattern 1: one job on several agents

Use [parallel-agent-brief](../skills/parallel-agent-brief/SKILL.md). It makes you choose between **divide** (each agent does a different part) and **compare** (several answer the same question so the differences show), gives every output one owner, and ends with a table of disagreements that are shown, not outvoted.

```bash
npx pm-claude-skills agents card parallel-agent-brief --for perplexity-computer
```

Then: "Using parallel-agent-brief: scan five competitors' pricing pages and recommend our tiers. Up to five agents, 20 dollars, one hour. No agent contacts anyone."

Three rules that hold on any product: fewer agents than you are offered; no agent acts in the world; agreement between models is not proof.

## Pattern 2: one script, parallel tool calls

[`integrations/mcp-parallel/parallel.mjs`](../../integrations/mcp-parallel/parallel.mjs) is a working example against this library's hosted MCP server. It searches for several needs at once, then fetches the best match for each at once.

```bash
node integrations/mcp-parallel/parallel.mjs "weekly report" "prd" "meeting notes"
node integrations/mcp-parallel/parallel.mjs --card "weekly report"   # paste cards, where the server offers get_card
```

The core is two batches:

```js
const found = await Promise.allSettled(needs.map((q) => tool('search_skills', { query: q, limit: 1 })));
const got   = await Promise.allSettled(picks.map((p) => tool('get_skill', { name: p.name })));
```

`allSettled`, not `all`: one failed call is reported for that need and does not sink the rest. Every tool the script calls is read-only on the server. It was run on 7 December 2026: three searches and the fetches that followed took about two seconds.

To use the pattern inside a code-mode agent, give it the server address and ask for one script that makes the calls side by side and returns only the names and lengths, so the skill text does not fill its context.

## When not to go parallel

When the parts depend on each other; when any step sends, pays or books; and when you would not read more than one answer anyway.
