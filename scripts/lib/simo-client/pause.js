function show(rec) {
  const card = clear($('card')); card.hidden = false;
  card.append(el('p', { class: 'small', text: 'Pause ' + rec.id + ' · ' + rec.status + (rec.agent ? ' · asked by ' + rec.agent : '') }));
  const dl = el('dl', { class: 'four' });
  for (const [k, v] of pauseLines(rec)) dl.append(el('dt', { text: k }), el('dd', { text: v }));
  card.append(dl, el('p', { class: 'small', text: 'Nothing has been done. A person says yes or no.' }));
  const say = () => pauseLines(rec).map((r) => r[0] + ': ' + r[1]).join('. ');
  const h = hearButton(say); if (h) card.append(h);
  $('json').value = JSON.stringify(rec, null, 2); $('out').hidden = false; face('think');
}
$('form').addEventListener('submit', (e) => {
  e.preventDefault(); const f = new FormData(e.target); const o = {}; for (const [k, v] of f) o[k] = v;
  try { $('err').textContent = ''; show(pauseRecord(o)); } catch (x) { $('err').textContent = x.message; face('worry'); }
});
$('copy').addEventListener('click', () => { $('json').select(); navigator.clipboard && navigator.clipboard.writeText($('json').value); $('copy').textContent = 'Copied'; });
