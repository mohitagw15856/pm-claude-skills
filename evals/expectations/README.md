# Plain-language expectations

One file per skill, written in ordinary sentences by someone who uses it. Each line says something a good answer must have. No code and no JSON.

```
# what a good notice draft must have
must mention: Assumptions and gaps
must mention one of: to confirm | to verify
must not mention: [insert
must match: \bnotice\b.*\b(clause|sub-clause)\b
at least 25 lines
no more than 400 lines
```

| Line | Means |
|---|---|
| `must mention: <phrase>` | The phrase appears somewhere, in any letter case |
| `must mention one of: a \| b` | At least one of the phrases appears |
| `must not mention: <phrase>` | The phrase appears nowhere |
| `must match: <pattern>` | A regular expression, for when a phrase is not enough |
| `at least N lines` / `no more than N lines` | Counted on non-empty lines |
| `# anything` | A comment |

Run them:

```bash
node scripts/expectations.mjs                                        # every file, against the published outputs
node scripts/expectations.mjs --skill law-variation-log --output my-answer.md
node scripts/expectations.mjs --check                                # syntax only
```

They need no model: they read the text. They can tell whether an answer has the parts a good one has, and nothing about whether it is right.

To add one, name the file after the skill (`<skill>.txt`) and open a pull request. The files here were drafted by an AI assistant from each skill's own "Output Format" and "Quality Checks"; a practitioner's version would be better.
