function run() {
  const kind = $('kind').value, text = $('paper').value; const out = clear($('result')); out.hidden = false;
  if (!text.trim()) { face('think'); return out.append(el('p', { text: 'Paste a paper first, or press "Show me an example".' })); }
  const r = kind === 'minutes' ? minutesCheck(text) : paperCheck(kind, text);
  const looked = kind === 'minutes' ? [r.actions + ' action(s)'] : r.looked;
  if (!looked.length) { face('think'); out.append(el('h2', { text: 'I checked nothing' }), el('p', { text: 'I could not find the lines I know how to read: each needs words, then a sum at the end of the line.' })); return; }
  face(r.findings.length ? 'worry' : 'tick');
  out.append(el('h2', { text: r.findings.length ? r.findings.length + ' thing(s) to look at' : 'Nothing found' }));
  for (const f of r.findings) out.append(el('p', {}, el('span', { class: 'num', text: String(f.line) }), document.createTextNode(f.message)));
  out.append(el('p', { class: 'small', text: 'What I looked at: ' + looked.join(', ') + '. That is all I looked at. This is arithmetic, not advice.' }));
  const h = hearButton(() => r.findings.length ? r.findings.map((f) => 'Line ' + f.line + '. ' + f.message).join(' ') : 'Nothing found.'); if (h) out.append(h);
}
$('go').addEventListener('click', run);
$('kind').addEventListener('change', () => { $('what').textContent = $('kind').value === 'minutes' ? DATA.minutes : DATA.papers[$('kind').value]; });
$('demo').addEventListener('click', () => { $('paper').value = DATA.examples[$('kind').value]; run(); });
$('what').textContent = DATA.papers.invoice;
