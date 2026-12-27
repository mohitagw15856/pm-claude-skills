// One puzzle a week, the same for everyone. The answer is shown the week after.
const now = new Date(), lastWeek = new Date(now.getTime() - 7 * 86400000);
function draw(target, p, reveal) {
  const box = clear($(target));
  box.append(el('h3', { text: p.title + ' · ' }, el('span', { lang: 'zh-CN', text: p.zh })), el('pre', { class: 'clause', text: p.clause }));
  const picked = store.get('simo-puzzle-' + p.id, '');
  const list = el('div', { class: 'opts' });
  p.options.forEach((o, i) => {
    const letter = 'abcd'[i];
    const b = el('button', { class: 'btn' + (picked === letter ? ' primary' : ''), type: 'button', text: letter.toUpperCase() + '. ' + o });
    if (reveal) { b.disabled = true; if (letter === p.right) b.className = 'btn right'; }
    else b.addEventListener('click', () => { store.set('simo-puzzle-' + p.id, letter); draw(target, p, false); });
    list.append(b);
  });
  box.append(list);
  if (reveal) { box.append(el('p', { text: 'Answer ' + p.right.toUpperCase() + '. ' + p.why }), el('p', { class: 'small', text: 'Simo\'s rule: ' + p.lesson })); if (picked) box.append(el('p', { class: 'small', text: picked === p.right ? 'You picked ' + picked.toUpperCase() + ' last week. Found it.' : 'You picked ' + picked.toUpperCase() + ' last week.' })); }
  else box.append(el('p', { class: 'small', text: picked ? 'Kept on this device: ' + picked.toUpperCase() + '. The answer is here next week.' : 'Pick one. The answer is here next week.' }));
  const h = hearButton(() => p.clause, /[\u4e00-\u9fff]{6}/.test(p.clause) ? 'zh-CN' : 'en-GB'); if (h) box.append(h);
}
const w = isoWeek(now); $('week').textContent = 'Week ' + w.week + ' of ' + w.year;
draw('this', DATA.puzzles[puzzleFor(DATA.puzzles, now)], false);
draw('last', DATA.puzzles[puzzleFor(DATA.puzzles, lastWeek)], true);
