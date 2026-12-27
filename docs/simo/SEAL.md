# Simo's seal: the format

Simo's red seal goes only on what was really checked. This is the same idea as a file: a signed record that named checks ran on one exact file, and whether each found anything.

## The record

A JSON file beside the paper, named `<paper>.simo-seal.json`.

| Field | Meaning |
|---|---|
| `schema` | Always `simo/seal/1`. |
| `subject_name` | The file's name, for people. |
| `subject_sha256` | The SHA-256 of the file's bytes. Change one character and it no longer matches. |
| `checks` | A list of `{ name, found_something }`. Names: `amounts`, `terms`, `entities`, `invoice`, `payslip`, `lease`, `bill`, `minutes`. |
| `tool` | The version of this library that ran the checks. |
| `signer` | The name given when the key was made. |
| `sealed_at` | When, in ISO 8601. |
| `means` | One sentence saying what the seal does not mean. |
| `public_key` | The signer's Ed25519 public key, as PEM. |
| `signature` | An Ed25519 signature, in base64, over every field above except `public_key`, written as JSON with keys in alphabetical order and no spaces. |

A seal holds none of the paper's text and does not say what a check found, only whether it found something.

## Using it

```bash
node scripts/simo-world.mjs keygen --name "Your Name"
node scripts/simo-world.mjs seal contract.md --checks amounts,terms
node scripts/simo-world.mjs verify contract.md
```

Or drop the paper and its seal on [the page](https://mohitagw15856.github.io/pm-claude-skills/simo-seal.html), which checks both in the browser.

## What a seal proves

- The record has not been edited since it was signed.
- The file is byte for byte the one that was checked.

## What it does not prove

- That the paper is right, fair or lawful. The checks do arithmetic and compare words; none of them reads the law.
- Who the signer is. Anyone can make a key and type any name. Ask the signer for their public key through a channel you trust and compare.
- That a check which "found nothing" would find nothing on a different kind of paper.

The key is kept in `~/.pm-skills/simo-keys/` and is never overwritten. Keep `signing-key.pem` private.
