// Shared by Simo's pages. Text reaches the page only as text nodes, never as markup.
const $ = (id) => document.getElementById(id);
function el(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) { if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); }
  for (const k of kids) if (k !== null && k !== undefined) n.append(k);
  return n;
}
const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); return n; };
function face(pose) { const i = $('simo-face'); if (i) { i.src = 'simo/' + pose + '.svg'; } }
// Her voice: the browser's own speech, where it has one. Nothing is sent anywhere by this page.
const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
function speak(text, lang) { if (!canSpeak) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text).slice(0, 600)); u.lang = lang || 'en-GB'; u.rate = 0.95; speechSynthesis.speak(u); }
function hearButton(getText, lang) { if (!canSpeak) return null; return el('button', { class: 'btn', type: 'button', text: lang === 'zh-CN' ? '听一听' : 'Hear it', onclick: () => speak(getText(), lang) }); }
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
