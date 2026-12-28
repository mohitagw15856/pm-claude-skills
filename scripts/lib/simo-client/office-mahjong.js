// Mahjong of skills: 144 tiles, 36 kinds four times. A tile is free when its left or right side is open.
let tiles = [], picked = null, seed = String(Date.now());
function draw() {
  const board = clear($('mj-board'));
  tiles.forEach((k, i) => {
    if (k === null) { board.append(el('span', { class: 'mj gone', 'aria-hidden': 'true' })); return; }
    const free = isFree(tiles, i); const s = DATA.skills[k];
    board.append(el('button', { type: 'button', class: 'mj' + (free ? '' : ' shut') + (picked === i ? ' on' : ''), 'aria-label': s.title + (free ? '' : ', blocked'), 'aria-pressed': picked === i ? 'true' : 'false', title: s.title, onclick: () => tap(i) }, el('span', { class: 'mj-g', text: s.glyph }), el('span', { class: 'mj-t', text: s.short })));
  });
  const left = tiles.filter((k) => k !== null).length, moves = movesLeft(tiles);
  $('mj-msg').textContent = left === 0 ? 'Cleared. Every tile is gone.' : moves === 0 ? left + ' tiles left and no pair is free. Deal again.' : left + ' tiles left, ' + moves + ' pair' + (moves === 1 ? '' : 's') + ' free.';
  if (left === 0) face('cheer');
}
function tap(i) {
  if (!isFree(tiles, i)) return;
  if (picked === null) { picked = i; } else if (picked === i) { picked = null; } else if (tiles[picked] === tiles[i]) { const s = DATA.skills[tiles[i]]; $('mj-last').textContent = s.title + ': ' + s.does; tiles[picked] = null; tiles[i] = null; picked = null; } else { picked = i; }
  draw();
}
function fresh() { seed = String(Date.now()); tiles = deal(seed, 36); picked = null; face('wave'); draw(); }
$('mj-new').addEventListener('click', fresh); fresh();
