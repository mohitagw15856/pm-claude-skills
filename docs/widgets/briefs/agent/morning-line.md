---
name: morning-line
job: Show one sentence each morning about a document I choose
uses: connector (Google Drive), claude
claude_requests_per_day: 1 (one sentence each morning, kept until the next day)
sizes: small upward; at small, the sentence
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (the content of my document)
status: ready
tested_on: null
screenshot: null
---
# Morning line

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one sentence each morning that says what changed, or what matters most, in this document: [document name].
Source: Use my Google Drive connector to read that one document, and nothing else. Read only.
States: If the document cannot be found show "Document not found". If a load fails keep the last result and show "Could not update". If the daily Claude limit is reached keep this morning's sentence.
Smallest size: At the smallest size show the sentence, cut at a word if it must be.
Refresh: Show the time the sentence was written.
Claude budget: Ask Claude once each morning and keep the sentence until the next day. Never ask on a refresh.
Locked phone: On a locked phone show only the document's name and the time. Never show the sentence there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one sentence each morning that says what changed, or what matters most, in this document: [document name].
2. **Source:** Use my Google Drive connector to read that one document, and nothing else. Read only.
3. **States:** If the document cannot be found show "Document not found". If a load fails keep the last result and show "Could not update". If the daily Claude limit is reached keep this morning's sentence.
4. **Smallest size:** At the smallest size show the sentence, cut at a word if it must be.
5. **Refresh:** Show the time the sentence was written.
6. **Claude budget:** Ask Claude once each morning and keep the sentence until the next day. Never ask on a refresh.
7. **Locked phone:** On a locked phone show only the document's name and the time. Never show the sentence there.

## Known risks

- Widgets cannot use every document type. Check what a widget cannot use in [LIMITS.md](../../LIMITS.md) before choosing the document.
- One sentence about a long document leaves most of it out.
