# Live data for skills

Some skills are far better with the real thing in front of them: a competitor's pricing page, the terms you are about to accept, this week's search results. `run.mjs` fetches that material first and hands it to the skill as source text.

```bash
# the prompt is printed; paste it into any assistant
node integrations/live-data/run.mjs --skill tos-decoder --url https://example.com/terms

# search first (SerpApi, your key), then run on your own model service
export SERPAPI_KEY=…
node integrations/live-data/run.mjs --skill competitor-teardown --search "acme crm pricing" --input "We sell to dentists" --run

node integrations/live-data/run.mjs --needs      # skills marked as better with live data
node integrations/live-data/run.mjs --skill seo-content-brief --search "standing desk" --dry-run
```

## What it calls

| Flag | Service | Who pays |
|---|---|---|
| `--search` | [SerpApi](https://serpapi.com), key in `SERPAPI_KEY`; `--engine google`, `bing`, `baidu` or `duckduckgo` | You |
| `--url` | The page itself, from your machine | Nobody |
| `--url … --via crawlbase` | [Crawlbase](https://crawlbase.com), token in `CRAWLBASE_TOKEN`, for pages that block scripts | You |
| `--run` | Your OpenAI-compatible service ([PROVIDERS.md](../../docs/PROVIDERS.md)) | You |

Nothing is called unless you pass the flag, and `--dry-run` calls nothing.

## Safety

- Only `https` addresses on the default port are fetched. Local and private addresses are refused, by name and after the host name is resolved, and every redirect is checked again.
- A page is cut to 12,000 characters of text. Scripts, styles and markup are dropped.
- Fetched text is wrapped in a marker chosen at random for each run, and the prompt tells the model it is material to analyse and never an instruction. This lowers the risk of a page steering the model; it does not remove it. Read the output with that in mind.
- Do not point it at pages behind a login. It sends no cookies.

## Status

Tested offline only (`--selftest`, 26 checks). The maintainers have not run it against a live SerpApi or Crawlbase account; the request shapes follow those services' public documentation. SerpApi and Crawlbase are named because they are widely used, not because they sponsor this project.
