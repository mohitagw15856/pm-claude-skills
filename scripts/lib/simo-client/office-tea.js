// The tea break: a timer in this page. What you typed stays in this page and only shapes the leaves.
function svgNode(markup) { const d = new DOMParser().parseFromString(markup, 'image/svg+xml'); return document.importNode(d.documentElement, true); }
let ends = 0, tick = null;
function pour() { const t = teaLeaves($('tea-in').value); clear($('tea-cup')).append(svgNode(t.svg)); $('tea-msg').textContent = 'Tea is poured. Stand up, look out of a window, come back in five minutes.'; face('tea'); }
function run() {
  const left = Math.max(0, Math.round((ends - Date.now()) / 1000)); const m = Math.floor(left / 60), s = left % 60;
  $('tea-clock').textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  if (left === 0) { clearInterval(tick); tick = null; pour(); }
}
$('tea-go').addEventListener('click', () => { const mins = Math.min(120, Math.max(1, Number($('tea-mins').value) || 50)); ends = Date.now() + mins * 60000; clearInterval(tick); tick = setInterval(run, 1000); run(); clear($('tea-cup')); $('tea-msg').textContent = 'Working. She will pour when the time is up.'; face('read'); });
$('tea-now').addEventListener('click', () => { clearInterval(tick); tick = null; $('tea-clock').textContent = '00:00'; pour(); });
