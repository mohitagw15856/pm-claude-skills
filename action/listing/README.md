# Skill listing disclosure check

A check a repository of agent skills can run on itself. It reports what a directory would ask the repository to disclose before listing it, by the rules in [the listing standard](../../docs/LISTING-STANDARD.md). It reads files and never runs them: no model, no key, no network.

```yaml
- uses: actions/checkout@v7
- uses: mohitagw15856/pm-claude-skills/action/listing@main
  with:
    strict: 'false'   # 'true' fails the job when anything must be disclosed
```

Pin a release tag or a commit in place of `@main` once you have read the script.

The report appears in the job summary. The `findings` output holds the finding keys, separated by commas.

**What a clean report means:** the script found none of the ten things it looks for. It does not mean anyone has read your skills, and it is not an endorsement by this project.

**Status:** the script is tested on four real repositories and on its own self-test. This Action wrapper has not yet been run inside GitHub Actions.
