function draw(q) {
  const list = clear($('terms')); const want = q.trim().toLowerCase(); let n = 0;
  for (const t of DATA.terms) {
    if (want && !(t.en.toLowerCase().includes(want) || t.zh.includes(want) || t.means.toLowerCase().includes(want))) continue; n++;
    list.append(el('dt', { id: 'term-' + t.en.replace(/[^a-z]+/gi, '-').toLowerCase() }, document.createTextNode(t.en + ' · '), el('span', { lang: 'zh-CN', text: t.zh })), el('dd', { text: t.means }));
  }
  $('count').textContent = n + ' of ' + DATA.terms.length;
}
$('q').addEventListener('input', (e) => draw(e.target.value)); draw('');
