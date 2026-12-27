// Simo's glossary on any page: mark a word as <dfn data-simo-term="defined term"> and she
// explains it when it is hovered or focused. Loads simo-glossary.json from this site only.
(function () {
  var marks = document.querySelectorAll('[data-simo-term]'); if (!marks.length) return;
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  fetch(base + 'simo-glossary.json').then(function (r) { return r.json(); }).then(function (g) {
    var by = {}; g.terms.forEach(function (t) { by[t.en.toLowerCase()] = t; });
    marks.forEach(function (m, i) {
      var t = by[String(m.getAttribute('data-simo-term')).toLowerCase()]; if (!t) return;
      var tip = document.createElement('span'); tip.id = 'simo-tip-' + i; tip.setAttribute('role', 'tooltip'); tip.className = 'simo-tip'; tip.textContent = t.zh + ' · ' + t.means + ' (Simo)';
      tip.style.cssText = 'display:none;position:absolute;z-index:50;max-width:280px;background:#fbf7ef;color:#2b2f36;border:2px solid #c8452f;border-radius:10px;padding:8px 10px;font-size:14px;line-height:1.45;font-style:normal';
      m.setAttribute('tabindex', '0'); m.setAttribute('aria-describedby', tip.id); m.style.borderBottom = '2px dotted #c8452f'; m.style.cursor = 'help'; m.style.position = 'relative';
      m.appendChild(tip);
      var on = function () { tip.style.display = 'block'; tip.style.left = '0'; tip.style.top = '1.6em'; }, off = function () { tip.style.display = 'none'; };
      m.addEventListener('mouseenter', on); m.addEventListener('mouseleave', off); m.addEventListener('focus', on); m.addEventListener('blur', off);
      m.addEventListener('keydown', function (e) { if (e.key === 'Escape') off(); });
    });
  }).catch(function () { /* the page reads fine without it */ });
})();
