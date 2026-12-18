# Parallel tool calls in one script

[`parallel.mjs`](parallel.mjs) calls the hosted PM Skills MCP server's read-only tools side by side: several `search_skills` calls at once, then a `get_skill` (or `get_card`) for each top match at once. No key, no dependencies, Node 18 or later.

```bash
node integrations/mcp-parallel/parallel.mjs "weekly report" "prd" "meeting notes"
PM_SKILLS_MCP=https://your-own-server.example/ node integrations/mcp-parallel/parallel.mjs "prd"
```

It exports `call`, `tool` and `run` for use in your own script. The pattern and when to use it: [docs/cookbooks/parallel-agents-and-scripts.md](../../docs/cookbooks/parallel-agents-and-scripts.md).
