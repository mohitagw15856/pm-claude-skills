# pm-claude-skills

> Install and use professional Agent Skills (SKILL.md) in Claude Code, Cursor, Codex and other AI tools.
> More information: <https://github.com/mohitagw15856/pm-claude-skills>.

- Install the skills for a specific agent:

`npx pm-claude-skills add --agent {{claude|cursor|codex|gemini|windsurf}}`

- Run the guided setup, which detects installed agents:

`npx pm-claude-skills setup`

- Find the skill for a task described in plain words:

`npx pm-claude-skills find "{{prepare a quarterly business review}}"`

- Show what a skill needs before it is run:

`npx pm-claude-skills ready {{skill_name}}`

- Print a made-up input to try a skill on:

`npx pm-claude-skills sample {{skill_name}}`

- Tidy a meeting transcript export for use with a skill:

`npx pm-claude-skills clean {{path/to/transcript.vtt}} --out {{path/to/clean.md}}`

- Check what is installed and what is out of date:

`npx pm-claude-skills doctor`

- Remove everything the tool installed:

`npx pm-claude-skills uninstall`
