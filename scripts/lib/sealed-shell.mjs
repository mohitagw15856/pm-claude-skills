// The shell every sealed page shares: one inline script whose hash is the only thing
// the page's Content Security Policy lets run, and no network of any kind. A page
// built with this cannot send what a visitor puts into it anywhere, and a reader
// can check that in the browser's own tools. First used by web/sealed.html.
import { createHash } from 'node:crypto';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const inlineJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const BASE_CSS = `
  :root { --bg: #fbfaf7; --panel: #ffffff; --text: #1f2328; --muted: #5b6470; --border: #d8dce1; --accent: #1f6f5c; --warn: #9a3412; --good: #1f6f5c; }
  @media (prefers-color-scheme: dark) { :root { --bg: #14171a; --panel: #1c2024; --text: #e8eaed; --muted: #a3acb6; --border: #343a41; --accent: #5cc2a6; --warn: #fdba74; --good: #5cc2a6; } }
  body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.65 system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
  main { max-width: 900px; margin: 0 auto; padding: 22px 22px 70px; }
  h1 { font-size: 26px; line-height: 1.25; margin: 10px 0 8px; }
  h2 { font-size: 18px; margin: 30px 0 8px; }
  h3 { font-size: 15.5px; margin: 18px 0 4px; }
  p, li { font-size: 15.5px; }
  a { color: var(--accent); }
  .muted { color: var(--muted); font-size: 14px; }
  label { display: block; font-weight: 600; font-size: 14.5px; margin: 16px 0 6px; }
  select, textarea, input[type=text], input[type=date], input[type=number] { width: 100%; box-sizing: border-box; font: inherit; font-size: 15px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--text); }
  textarea { min-height: 180px; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 14px 0; }
  button { font: inherit; font-size: 15px; padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--text); cursor: pointer; }
  button.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  @media (prefers-color-scheme: dark) { button.primary { color: #0d1512; } }
  button:disabled { opacity: .55; cursor: default; }
  button:focus-visible, select:focus-visible, textarea:focus-visible, input:focus-visible, a:focus-visible, [tabindex]:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; background: var(--panel); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; font: 14.5px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; min-height: 40px; }
  code { font: 13.5px ui-monospace, SFMono-Regular, Menlo, monospace; overflow-wrap: anywhere; }
  .box { border: 1px solid var(--border); border-radius: 12px; background: var(--panel); padding: 4px 18px; margin: 14px 0; }
  .bad { color: var(--warn); font-weight: 600; }
  .ok { color: var(--good); font-weight: 600; }
  table { border-collapse: collapse; width: 100%; font-size: 14.5px; }
  th, td { text-align: left; padding: 7px 10px; border-bottom: 1px solid var(--border); vertical-align: top; }
`;

// script may be '' for a page with nothing to run: then no script is allowed at all.
// head is extra markup for the head, such as the link preview tags; it must not load anything.
export function sealedPage({ lang = 'en', title, description, canonical, css = '', body, script = '', head = '' }) {
  const hash = script ? createHash('sha256').update(script).digest('base64') : '';
  const csp = `default-src 'none'; script-src ${script ? `'sha256-${hash}'` : "'none'"}; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; media-src 'none'; font-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'`;
  return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${esc(csp)}" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="referrer" content="no-referrer" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
${canonical ? `<link rel="canonical" href="${esc(canonical)}" />\n` : ''}${head ? head + '\n' : ''}<style>${BASE_CSS}${css}</style>
</head>
<body>
<main>
${body.replace(/\{\{CSP\}\}/g, esc(csp.replace(/; /g, ';\n')))}
</main>
${script ? `<script>${script}</script>\n` : ''}</body>
</html>
`;
}
