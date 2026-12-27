const done = store.get('simo-quest', {});
function draw() {
  const list = clear($('tasks')); let n = 0;
  DATA.tasks.forEach((t, i) => {
    const id = 'task-' + i; if (done[i]) n++;
    list.append(el('li', { class: 'card' }, el('input', { type: 'checkbox', id, ...(done[i] ? { checked: '' } : {}), onchange: (e) => { done[i] = e.target.checked; store.set('simo-quest', done); draw(); } }), el('label', { for: id, text: ' ' + t[0] }), el('p', { class: 'small' }, document.createTextNode(t[1] + ' '), el('a', { href: t[2], text: t[3] }))));
  });
  $('count').textContent = n + ' of ' + DATA.tasks.length + ' ticked by you'; $('card').hidden = n < DATA.tasks.length; face(n === DATA.tasks.length ? 'cheer' : n ? 'point' : 'wave');
}
$('save').addEventListener('click', () => {
  const c = $('canvas'), x = c.getContext('2d'); const img = new Image();
  img.onload = () => {
    x.fillStyle = '#fbf7ef'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 60, 150, 330, 330);
    x.fillStyle = '#2b2f36'; x.font = '800 54px -apple-system, "Segoe UI", sans-serif'; x.fillText('I finished Simo\'s quest', 430, 250);
    x.font = '400 34px -apple-system, "Segoe UI", sans-serif'; x.fillText('Five small tasks, ticked off by me.', 430, 310);
    x.fillStyle = '#c8452f'; x.font = '700 30px -apple-system, "Segoe UI", sans-serif'; x.fillText('PM Skills · 思墨', 430, 380);
    c.toBlob((b) => { const a = el('a', { href: URL.createObjectURL(b), download: 'simo-quest.png' }); document.body.append(a); a.click(); a.remove(); });
  };
  img.src = 'simo/cheer.svg';
});
draw();
