# 思墨帮你查: a WeChat mini program

The source of a one-page mini program. Paste a paper, choose what it is, and it runs the same checks as the site, on the phone, with no network request.

## Try it

Open this folder in WeChat DevTools. It uses the tourist app id, which is enough to run it in the simulator. To publish, a person registers a mini program account, replaces the app id in `project.config.json` and submits it for review.

## Not done

- Nobody has opened this in WeChat DevTools yet, so it is untested. The checks use newer JavaScript (for example lookbehind in regular expressions); if the mini program engine refuses them, the build will say so there and not here.
- It is not registered, not submitted and not published.
- Findings from the paper checks are in English; only the page's own words are in Chinese.

`utils/checks.js` is generated: run `node scripts/build-simo-world.mjs` after changing a check.
