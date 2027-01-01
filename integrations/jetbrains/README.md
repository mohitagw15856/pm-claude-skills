# JetBrains IDEs: External Tools

Five menu entries for IntelliJ IDEA, PyCharm, WebStorm and the other JetBrains IDEs. This is an External Tools set, not a plugin: a small XML file that tells the IDE to run the command-line tool. Nothing is installed into the IDE and there is nothing to build.

| Entry | What it runs |
|---|---|
| Find a skill for the selection | `pm-claude-skills find` on the selected text |
| What this skill needs | `pm-claude-skills ready`, asking for the skill name |
| Lint this document | `pm-claude-skills lint` on the open file |
| Transcript to clean turns | `pm-claude-skills clean` on the open file, written beside it |
| Install skills into this project | `pm-claude-skills setup` in the project folder |

## Install

1. Find the IDE's configuration folder. On macOS it is `~/Library/Application Support/JetBrains/<product and version>/`, on Linux `~/.config/JetBrains/<product and version>/`, on Windows `%APPDATA%\JetBrains\<product and version>\`. Create a `tools` folder in it if there is none.
2. Copy [`pm-claude-skills.xml`](pm-claude-skills.xml) into `tools/`.
3. Restart the IDE. The entries appear under Tools, External Tools, "PM Claude Skills", and in the editor's right-click menu.

Or add them by hand under Settings, Tools, External Tools, using the commands in the table.

Node.js 18 or later must be on the PATH the IDE sees.

## Status

**Not yet loaded in a JetBrains IDE by the maintainer.** The file follows the External Tools format the IDEs write themselves, and the commands are the same ones the command-line tests cover. If an entry does not appear or a macro does not expand, please open an issue saying which IDE and version.

A real plugin would add a skill browser and a settings page. It needs a build toolchain and a marketplace account, and is not planned until someone asks for it.
