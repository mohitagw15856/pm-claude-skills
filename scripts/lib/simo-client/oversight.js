function render(text) {
  const log = pauseLog(text); const out = clear($('result')); out.hidden = false;
  const block = (title, list, empty) => {
    out.append(el('h2', { text: title + ' (' + list.length + ')' }));
    if (!list.length) return out.append(el('p', { class: 'small', text: empty }));
    for (const r of list) {
      const dl = el('dl', { class: 'four' }); for (const [k, v] of pauseLines(r)) dl.append(el('dt', { text: k }), el('dd', { text: v }));
      out.append(el('div', { class: 'card' }, el('p', { class: 'small', text: r.id + ' · ' + (r.agent || 'no agent named') + ' · asked ' + r.asked_at + (r.decided_by ? ' · ' + r.status + ' by ' + r.decided_by : '') }), dl));
    }
  };
  block('Waiting for your yes', log.waiting, 'Nothing is waiting.'); block('Approved', log.approved, 'Nothing was approved.'); block('Refused', log.refused, 'Nothing was refused.');
  if (log.unread) out.append(el('p', { class: 'small', text: log.unread + ' line(s) were not pause records and were left out.' }));
  face(log.waiting.length ? 'point' : 'tick');
}
$('file').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) render(await f.text()); });
$('go').addEventListener('click', () => render($('paste').value));
$('demo').addEventListener('click', () => { const a = pauseRecord({ kind: 'pay', what: 'the March hosting invoice', to: 'Example Hosting Ltd', amount: 1944, currency: 'GBP', undo: 'no', agent: 'books-agent' }); const b = pauseRecord({ kind: 'send', what: 'the renewal letter to the landlord', to: 'Example Estates', undo: 'no', agent: 'mail-agent' }); $('paste').value = [a, pauseDecide(a, true, 'You'), b].map((r) => JSON.stringify(r)).join('\n'); render($('paste').value); });
