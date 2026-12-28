// Ink from a commit: the same hash always paints the same branch. Drawn in this page.
function svgNode(markup) { const d = new DOMParser().parseFromString(markup, 'image/svg+xml'); return document.importNode(d.documentElement, true); }
function paint() {
  const raw = $('ink-in').value.trim(); const hex = raw.toLowerCase().replace(/[^0-9a-f]/g, '');
  if (hex.length < 7) { $('ink-msg').textContent = 'A commit hash is at least seven of 0 to 9 and a to f.'; return; }
  const b = inkBranch(hex); clear($('ink-out')).append(svgNode(b.svg));
  $('ink-msg').textContent = 'Commit ' + b.id.slice(0, 7) + ': ' + b.flowers + ' blossoms.';
  const a = $('ink-save'); a.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(b.svg); a.download = 'simo-ink-' + b.id.slice(0, 7) + '.svg'; a.hidden = false;
}
$('ink-go').addEventListener('click', paint);
$('ink-in').value = DATA.latest; paint();
