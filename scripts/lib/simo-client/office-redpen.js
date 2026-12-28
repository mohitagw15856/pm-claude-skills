// The red pen: rules only, in this page. Nothing is sent anywhere.
function svgNode(markup) { const d = new DOMParser().parseFromString(markup, 'image/svg+xml'); return document.importNode(d.documentElement, true); }
function mark() {
  const t = $('pen-in').value; const r = redPen(t); const out = clear($('pen-out')); const list = clear($('pen-list'));
  let at = 0;
  r.findings.forEach((f, n) => { if (f.i > at) out.append(t.slice(at, f.i)); out.append(el('mark', { class: 'pen', title: f.label, text: f.text }), el('sup', { class: 'pen-n', text: String(n + 1) })); at = f.i + f.len; });
  out.append(t.slice(at));
  r.findings.forEach((f) => list.append(el('li', {}, el('strong', { text: f.label + ': ' }), el('q', { text: f.text }), ' ', f.ask)));
  $('pen-sum').textContent = r.words ? (r.findings.length ? r.findings.length + ' mark' + (r.findings.length === 1 ? '' : 's') + ' in ' + r.words + ' words, from ' + r.looked + ' rules.' : 'No marks from ' + r.looked + ' rules. That means these rules found nothing, not that the text is right.') : 'Paste some text first.';
  face(r.findings.length ? 'brush' : r.words ? 'tick' : 'think');
}
$('pen-go').addEventListener('click', mark);
$('pen-try').addEventListener('click', () => { $('pen-in').value = DATA.sample; mark(); });
