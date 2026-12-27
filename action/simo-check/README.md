# Simo checks your papers

A GitHub Action that reads the contracts and everyday papers in a repository and says what does not add up. No model, no key, no network: it is arithmetic, dates and names.

```yaml
# .github/workflows/papers.yml
on: pull_request
permissions:
  contents: read
jobs:
  simo:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: mohitagw15856/pm-claude-skills/action/simo-check@main
        with:
          path: contracts
```

What she reads, by file name:

| File name contains | Read as | What is checked |
|---|---|---|
| `invoice` | an invoice | each line multiplied out, the lines added up, the tax, the due date |
| `payslip` | a payslip | the deductions added up, gross less deductions against net |
| `lease`, `tenancy` | a lease | end after start, a year against twelve months, the deposit |
| `bill` | a bill | lines charged twice, the lines added up, paid plus owed |
| `minutes`, `meeting` | minutes | actions with no owner or no date |
| anything else | a contract | sums in digits against capital-form numerals, defined terms and cross-references |

Only `.md` and `.txt` files are read. The result goes to the job summary with Simo's face on it.

## Inputs

- `path`: a folder, or a list of files one on each line. Default: the whole repository.
- `strict`: `true` fails the job when anything is found. Default `false`, because a finding is something to read and not always a mistake.
- `comment`: `true` posts the summary on the pull request. The workflow then needs `pull-requests: write`.

## Not done

- This action has not yet run in any repository's workflow. Its logic is tested by `node action/simo-check/check.mjs --selftest`; the wiring in `action.yml` is untested.
- It is not listed on the Marketplace.
- Pin a release tag or a commit in place of `@main` once you rely on it.

A clean result means these checks found nothing. It is not legal, financial or medical advice.
