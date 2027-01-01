# A tldr page

[`pm-claude-skills.md`](pm-claude-skills.md) is a one-screen page for the command-line tool in the format of the [tldr-pages](https://github.com/tldr-pages/tldr) project: a one-line description and at most eight examples, each a sentence and a command with `{{placeholders}}`.

It lives here so that it is tested with the tool: `tests/checks/thirty-five.mjs` fails if the page names a command the tool does not have.

**Not submitted upstream.** Sending it to tldr-pages means opening a pull request in another project under the maintainer's name, which is the maintainer's step. Their guide asks for the file at `pages/common/pm-claude-skills.md`.
