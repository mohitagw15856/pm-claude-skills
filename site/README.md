# site/

This folder now holds one thing: the tech tree in [`tech-tree/`](tech-tree/), which the GitHub Pages workflow copies to `web/tech-tree/` and publishes at <https://mohitagw15856.github.io/pm-claude-skills/tech-tree/>.

The separate Vercel site that lived here (a home page, a small catalogue and a newsletter form) was retired in v86.0.0. Everything it showed is on the GitHub Pages site, which is built from [`web/`](../web/):

- Catalogue and skill pages: <https://mohitagw15856.github.io/pm-claude-skills/>
- Newsletter: <https://buttondown.com/pm-skills>

If a Vercel project is still connected to this repository, disconnect it in the Vercel dashboard (Project, Settings, Git). Nothing in the repository depends on it.
