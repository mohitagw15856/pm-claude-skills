// Her handwriting: stroke letters drawn in this page.
function svgNode(markup) { const d = new DOMParser().parseFromString(markup, 'image/svg+xml'); return document.importNode(d.documentElement, true); }
function write() {
  const t = $('hand-in').value.trim() || 'Checked twice.'; const r = lettering(t, { size: 30 });
  clear($('hand-out')).append(svgNode(r.svg));
  $('hand-msg').textContent = r.unknown.length ? 'She has not learned to write: ' + r.unknown.join(' ') : '';
  const a = $('hand-save'); a.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.svg); a.download = 'simo-note.svg';
}
$('hand-in').addEventListener('input', write); write();
