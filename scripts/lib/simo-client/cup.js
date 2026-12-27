// The Simo Cup: twelve planted mistakes against the clock. Scores stay on this device.
let i = 0, right = 0, started = 0, timer = null;
const order = DATA.puzzles.map((_, k) => k);
function tick() { $('clock').textContent = ((Date.now() - started) / 1000).toFixed(0) + ' s'; }
function board() {
  const best = store.get('simo-cup', []); const list = clear($('board'));
  if (!best.length) return list.append(el('li', { class: 'small', text: 'No runs on this device yet.' }));
  best.forEach((b) => list.append(el('li', { text: b.right + ' of ' + DATA.puzzles.length + ' in ' + b.seconds + ' s' + (b.name ? ' · ' + b.name : '') + ' · ' + b.day })));
}
function next() {
  const stage = clear($('stage'));
  if (i >= order.length) {
    clearInterval(timer); const seconds = Math.round((Date.now() - started) / 1000); face(right === order.length ? 'cheer' : right >= 8 ? 'tick' : 'think');
    const best = store.get('simo-cup', []); best.push({ right, seconds, name: $('name').value.trim().slice(0, 24), day: new Date().toISOString().slice(0, 10) });
    best.sort((a, b) => b.right - a.right || a.seconds - b.seconds); store.set('simo-cup', best.slice(0, 10)); board();
    stage.append(el('h2', { text: right + ' of ' + order.length + ' in ' + seconds + ' seconds' }), el('p', { text: 'The script finds these in well under a second. It also never gets bored, which is the point of it.' }), el('button', { class: 'btn primary', type: 'button', text: 'Run again', onclick: start }));
    return;
  }
  const p = DATA.puzzles[order[i]];
  stage.append(el('p', { class: 'small', text: 'Mistake ' + (i + 1) + ' of ' + order.length }), el('pre', { class: 'clause', text: p.clause }));
  const list = el('div', { class: 'opts' });
  p.options.forEach((o, k) => list.append(el('button', { class: 'btn', type: 'button', text: o, onclick: () => { if ('abcd'[k] === p.right) right++; i++; next(); } })));
  stage.append(list);
}
function start() { i = 0; right = 0; started = Date.now(); for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } clearInterval(timer); timer = setInterval(tick, 500); face('read'); next(); }
$('start').addEventListener('click', start); board();
