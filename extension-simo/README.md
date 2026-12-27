# Ask Simo: a browser extension

Checks the paper on the page you are reading: a contract's sums in digits against its capital-form numerals, or the arithmetic on an invoice, a payslip, a lease or a bill, or meeting minutes for actions with no owner.

It reads the page only when you press the button, runs in the browser and sends nothing anywhere. It asks for two permissions: `activeTab` and `scripting`, which together let it read the tab you are on at the moment you click.

## Try it

1. Open `chrome://extensions` (or `edge://extensions`) and switch on Developer mode.
2. Choose "Load unpacked" and pick this folder.
3. Open a page with a paper on it, select the text if the page has other things on it, and press the Simo button.

## Not done

- It is not in any store, and it has no icons yet.
- It has been loaded in no browser by the maintainer: the checks are the same code the site runs, but the extension itself is untested.
- It reads text. A scanned image or a PDF shown by the browser's own viewer will give it nothing.

`checks.js` is generated: run `node scripts/build-simo-world.mjs` after changing a check.
