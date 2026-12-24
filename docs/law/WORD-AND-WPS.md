# Tracked changes in Word and WPS

Lawyers work in redlines. A skill's draft is more useful as a document a colleague can accept or reject change by change than as text in a chat window.

## What exists

The command line turns Markdown into a `.docx`, and with `--compare` writes the difference between two drafts as tracked changes:

```bash
# A skill's output as a Word document
npx pm-claude-skills docx notice.md

# A redline: the new draft against the old, as tracked insertions and deletions
npx pm-claude-skills docx notice-v2.md --compare notice-v1.md
```

The file is built on your machine; nothing is uploaded. Insertions and deletions are ordinary Word revisions, so Review > Accept or Reject works on each.

## A working pattern

1. Run the skill and save its output as `draft-v1.md`.
2. The lawyer edits a copy, or asks the model for a revision, saved as `draft-v2.md`.
3. `npx pm-claude-skills docx draft-v2.md --compare draft-v1.md` gives the redline to send to the supervising lawyer.
4. For a contract, compare the counterparty's text with yours the same way, once both are in Markdown.

To compare a skill's output with what the same skill produced before a change to its instructions, keep both outputs and compare them. That shows a reviewer exactly what a change to a skill did to a real document.

## What has been tested

| | Status |
|---|---|
| The `.docx` opens in Microsoft Word with revisions shown | The file's structure is tested by the project's own checks. This guide's author has not opened one in Word |
| The same file in WPS Office | **Not tested.** WPS reads the standard revision marks Word uses, so it should show them, but nobody on the project has opened one there |
| Tables, headings, lists, Chinese text | Supported in the generated file |
| Comments, footnotes, numbering that follows a firm's house style | Not supported. The output uses plain styles; apply your template after |
| Reading an existing `.docx` back into Markdown | Not part of this tool |

If you open a redline in WPS, an issue saying what you saw, with the WPS version, would close the gap in the table above.

## Limits worth knowing

The comparison is by paragraph and then by word. A paragraph that was moved shows as a deletion in one place and an insertion in another. Chinese text is compared by character, which reads well for a changed term and poorly for a rewritten sentence.
