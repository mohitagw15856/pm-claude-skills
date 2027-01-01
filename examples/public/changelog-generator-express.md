# changelog-generator, run on fourteen real commits

- **Skill:** [`changelog-generator`](../../skills/changelog-generator/SKILL.md)
- **Source:** the fourteen most recent commits on the default branch of the public repository [expressjs/express](https://github.com/expressjs/express/commits/), read through the GitHub API on 2027-01-01
- **What the skill was given:** the fourteen subject lines below, with their short hashes, and nothing else. No diff was read.
- **Who wrote the output:** Claude, following the skill in a Claude Code session on 2027-01-01. No API credit was spent. Nobody has reviewed it.
- **How to check it:** each entry ends with its pull request number. Open the pull request in that repository.

## The input

```
2b40687 refactor: use spread syntax, name functions and simplify helpers (#6136)
7fca6d4 examples: add SSL and TypeScript examples (#4680)
d2bf34f build: switch to neostandard (#3538)
8d38608 examples: fix input validation, escaping and error handling (#6689)
df1d3f5 fix: replace deprecated module.parent with require.main === module in examples (#7092)
9d208cb deps: bump mocha to ^12 and raise minimum dependency versions (#7557)
e03a219 docs: remove the generator from the readme (#7593)
d72f2f4 test: add missing coverage and fix mistakes in existing tests (#7572)
2af6924 build(deps): bump the github-actions group across 1 directory with 5 updates (#7678)
e1464d8 ci: build with node v27 (#7573)
1be42d7 build(deps-dev): bump supertest to ^7.3.2 (#7600)
dc356f9 docs: fix outdated comments in JSDoc and examples (#7668)
4c2121f Security: upgrade nyc to 18.0.0 (#7677)
30356b2 docs: fix outdated comments in JSDoc and examples (#7666)
```

---

## Unreleased

Nothing in these fourteen commits changes how the library behaves for people who use it. The work is in examples, tests, tooling and documentation.

### Changed

- Minimum versions of several dependencies raised (#7557). **Check before upgrading:** the subject line says minimums were raised but not which; read the pull request if you pin dependencies.
- Internal helpers simplified, with spread syntax and named functions (#6136). No behaviour change is stated.

### Fixed

- Examples: input validation, escaping and error handling corrected (#6689). If you copied an example into your own code, compare it with the new version.
- Examples no longer use the deprecated `module.parent` (#7092).

### Added

- Examples for SSL and for TypeScript (#4680).

### Security

- Development dependency `nyc` upgraded to 18.0.0 (#7677). It is a test coverage tool and is not installed with the library.

### Documentation

- The generator removed from the readme (#7593).
- Outdated comments in JSDoc and examples fixed (#7668, #7666).

### Internal

- Lint setup moved to neostandard (#3538).
- Tests: missing coverage added and mistakes in existing tests fixed (#7572).
- Continuous integration builds on Node.js 27 (#7573); GitHub Actions versions updated (#7678).
- Development dependencies: mocha to 12 (#7557), supertest to 7.3.2 (#7600).

## What I could not tell from the subject lines

- Whether #7557 raises the minimum Node.js version or only package versions. That decides whether this is a breaking change.
- Whether the "Security" commit answers a published advisory. None is named.
- Two commits (#7668 and #7666) have nearly the same subject; they are listed together.
