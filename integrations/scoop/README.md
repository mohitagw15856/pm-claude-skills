# Windows: Scoop

A [Scoop](https://scoop.sh) manifest for the command-line tool, beside the Homebrew formula in `Formula/`.

```powershell
scoop install https://raw.githubusercontent.com/mohitagw15856/pm-claude-skills/main/integrations/scoop/pm-claude-skills.json
pm-claude-skills --version
```

Scoop installs Node.js first if it is missing, downloads the package from the npm registry, checks its SHA-256 against the manifest, and puts `pm-claude-skills` on your PATH. To update: `scoop update pm-claude-skills`.

The manifest is written by `node scripts/update-formula.mjs` after each npm publish, with the same version and hash as the Homebrew formula. It can only name a version that is already on npm.

## Status

**Not yet run on Windows.** The manifest follows Scoop's documented format and its hash is computed from the real package, but nobody has run `scoop install` against it. If you do, please say how it went in an issue.

## winget

There is no winget manifest, and there will not be one for the command-line tool. winget installs an installer (MSI, EXE, MSIX) or a portable executable; this tool is a Node.js script with neither. On a machine with winget, the shortest route is:

```powershell
winget install OpenJS.NodeJS.LTS
npx pm-claude-skills setup
```
