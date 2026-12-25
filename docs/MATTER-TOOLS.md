# Working on a matter: memory, replay, map, a read-only door, signatures

A sample matter is a folder of papers, a list of requests and the outputs a model wrote. v93 adds the things a firm asks for the moment it takes that seriously: what does the assistant remember, who can see what it did, can another tool read the papers safely, and can we prove an output has not changed.

Everything here runs on the machine that holds the papers. Nothing calls a hosted model.

| You want | Tool | What it does |
|---|---|---|
| The assistant to know on Tuesday what was settled on Monday | `scripts/matter-memory.mjs` | One file in the matter folder, `memory.json`: parties, positions taken, open points, decisions. Entries are superseded, never deleted. `run-matter --memory` puts it before each request and the receipt records its hash |
| To see what was done, in order | `scripts/matter-replay.mjs <matter>` | Rebuilds every step from receipts, memory and signatures, and says of each output whether it is still as the model wrote it |
| The whole matter on one page | `scripts/matter-map.mjs <folder> --out map.html` | Who owes what to whom and by when, and every date in the papers, each row with its paper and line. [Example](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge-map.html) |
| Another agent to read the papers, and only read them | `scripts/matter-mcp.mjs --matter <folder>` | A Model Context Protocol server with four read-only tools. Every call goes into `access-log.jsonl`. It cannot write, cannot leave the folder, and marks paper text as data |
| Proof an output is unchanged, and who stood behind it | `scripts/sign-output.mjs` | An Ed25519 signature over the output's hash and its receipt |
| One screen for the person supervising | `scripts/build-supervisor-board.mjs --matters <folder>` | Every matter: outputs, which have changed since they were written, what is signed, open points, and what waits in the approval inbox |
| To approve from a phone | `scripts/inbox-serve.mjs --lan` | The approval inbox as a page on your own network. The drafts stay on the laptop |
| A nudge in the chat tool the office uses | `scripts/approval-cards.mjs --to feishu` | A waiting item as a Feishu, DingTalk or WeCom card. The draft is left out unless you ask for an excerpt |
| To see where models disagree | `scripts/disagree.mjs a.md b.md c.md` | Figures, dates and sentences that are not in every answer |
| Two agents to negotiate a clause safely | `scripts/negotiate.mjs` | Each side has red lines a script enforces. A proposal that crosses its own side's line is stopped before the other side sees it. Nothing is signed |
| To know when a model update made things worse | `scripts/drift-alarm.mjs` | Ten tasks with one right answer, run weekly on your local model |
| A client-length summary that admits what it left out | `scripts/wechat-summary.mjs check note.md summary.md` | Figures, dates and caveats in the note and not in the summary, and any figure the summary invented |
| An assistant that drafts like your team | `scripts/house-style.mjs <folder> --name "Team" --out <folder>` | Counts the habits in your own documents and writes a private skill. It will not write into this repository |

## What has and has not been tried

Every tool above has its own tests and they pass. That is all that has been shown.

- The negotiation sandbox, the disagreement panel's `--ask` mode and the drift alarm's `run` each need a model on your machine. None has been run with one. Their logic is tested with scripted answers.
- The phone inbox has not been opened on a phone. With `--lan` the page travels over your network unencrypted and anyone holding the address can decide the drafts: use a network you trust and stop it when you are done.
- The chat cards follow each platform's robot format as the maintainers understand it. None has been posted to a real group.
- The matter server has been driven over standard input by hand and by its tests, not from inside an MCP client.
- The map reads duties phrased as "X shall" or "X must" (and 应, 须, 不得). A duty phrased another way is not on it.
- A signature shows a file is what the key holder signed. It does not show the content is right, or who the key holder is: compare the fingerprint by another route.
