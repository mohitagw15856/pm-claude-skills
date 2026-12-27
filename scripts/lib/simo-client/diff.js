const POSE = { changed: 'read', added: 'point', removed: 'worry' };
function run() {
  const r = diffThree($('before').value, $('after').value); const out = clear($('result')); out.hidden = false;
  if (!r.total) { face('tick'); return out.append(el('p', { text: 'The two versions say the same thing.' })); }
  face('read'); out.append(el('p', { text: r.total + ' change(s). These ' + r.top.length + ' first, because they touch ' + [...new Set(r.top.flatMap((c) => c.why))].join(', ') + '.' }));
  const row = el('div', { class: 'grid' });
  r.top.forEach((c, n) => row.append(el('div', { class: 'card panel' }, el('img', { src: 'simo/' + POSE[c.kind] + '.svg', width: '72', height: '72', alt: '' }), el('h3', { text: (n + 1) + '. ' + c.kind[0].toUpperCase() + c.kind.slice(1) }), c.before ? el('p', { class: 'was', text: c.before }) : null, c.after ? el('p', { class: 'now', text: c.after }) : null, el('p', { class: 'small', text: 'Why it is here: ' + c.why.join(', ') + '.' }))));
  out.append(row, el('p', { class: 'small', text: 'I rank by what a change touches: a figure, a "not", a date, a duty. I do not know which change matters to your deal.' }));
}
$('go').addEventListener('click', run);
$('demo').addEventListener('click', () => { $('before').value = DATA.before; $('after').value = DATA.after; run(); });
