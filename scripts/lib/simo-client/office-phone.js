// Simo on the phone: the browser's own speech recognition where it has one, and a text box where it has not.
// The words are matched against skill titles and descriptions in this page. No model.
let INDEX = null;
const words = (s) => String(s).toLowerCase().match(/[a-z0-9]+|[\u4e00-\u9fff]/g) || [];
const STOP = new Set('a an the to of for and or in on with my me i we our is are be it this that need want help please can you how do'.split(' '));
function route(q) {
  const qs = [...new Set(words(q).filter((w) => !STOP.has(w)))]; if (!qs.length) return [];
  const df = {}; INDEX.forEach((s) => new Set(s.w).forEach((w) => { if (qs.includes(w)) df[w] = (df[w] || 0) + 1; }));
  return INDEX.map((s) => { let sc = 0; for (const w of qs) { const tf = s.w.filter((x) => x === w).length; if (tf) sc += Math.log(1 + INDEX.length / (df[w] || 1)) * (tf / (tf + 1.2)) * (s.t.includes(w) ? 2 : 1); } return { s, sc }; }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 5).map((x) => x.s);
}
function answer(q) {
  $('ph-heard').textContent = q ? 'Heard: ' + q : '';
  const hits = route(q); const list = clear($('ph-out'));
  if (!hits.length) { $('ph-msg').textContent = 'No skill matched those words. Try saying what you want to end up with.'; face('think'); return; }
  hits.forEach((s) => list.append(el('li', {}, el('a', { href: 'skill/' + encodeURIComponent(s.name) + '.html', text: s.title }), el('span', { class: 'small', text: ' ' + s.d }))));
  $('ph-msg').textContent = 'Five to choose from. The first is the closest match by words, which is not always the right one.'; face('point');
  speak('The closest match is ' + hits[0].title + '.');
}
fetch('skills-index.json').then((r) => r.json()).then((d) => {
  INDEX = (d.skills || []).map((s) => { const d1 = String(s.description || '').split(/(?<=[.。])\s/)[0].slice(0, 150); return { name: s.name, title: s.title || s.name, d: d1, t: words(s.title || s.name), w: words((s.title || '') + ' ' + s.name.replace(/-/g, ' ') + ' ' + (s.description || '')) }; });
  $('ph-msg').textContent = INDEX.length + ' skills loaded. Say it or type it.'; $('ph-go').disabled = false;
}).catch(() => { $('ph-msg').textContent = 'The skill list did not load. Try again on a connection.'; });
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  $('ph-talk').hidden = false;
  $('ph-talk').addEventListener('click', () => { const r = new SR(); r.lang = $('ph-lang').value; r.interimResults = false; r.onresult = (e) => { const q = e.results[0][0].transcript; $('ph-in').value = q; if (INDEX) answer(q); }; r.onerror = () => { $('ph-msg').textContent = 'The microphone did not hear that. Type it instead.'; }; $('ph-msg').textContent = 'Listening…'; face('read'); r.start(); });
} else { $('ph-nomic').hidden = false; }
$('ph-go').addEventListener('click', () => { if (INDEX) answer($('ph-in').value); });
