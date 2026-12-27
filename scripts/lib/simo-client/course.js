// "Read it twice": five questions after five lessons. The mark is kept in this browser only.
const answers = {};
function quiz() {
  const box = clear($('quiz'));
  DATA.quiz.forEach((p, n) => {
    const fs = el('fieldset', {}, el('legend', { text: (n + 1) + '. What is wrong here?' }), el('pre', { class: 'clause', text: p.clause }));
    p.options.forEach((o, k) => { const id = 'q' + n + '-' + k; fs.append(el('div', {}, el('input', { type: 'radio', name: 'q' + n, id, value: 'abcd'[k], onchange: (e) => { answers[n] = e.target.value; } }), el('label', { for: id, text: ' ' + o }))); });
    box.append(fs);
  });
}
$('mark').addEventListener('click', () => {
  const right = DATA.quiz.filter((p, n) => answers[n] === p.right).length; const out = clear($('result'));
  const passed = right >= 4; face(passed ? 'cheer' : 'think');
  out.append(el('p', { text: right + ' of ' + DATA.quiz.length + '. ' + (passed ? 'That is a pass.' : 'Four are needed. Read the lessons again; that is the whole method.') }));
  DATA.quiz.forEach((p, n) => { if (answers[n] !== p.right) out.append(el('p', { class: 'small', text: 'Question ' + (n + 1) + ': ' + p.why })); });
  $('cert-form').hidden = !passed;
});
$('make').addEventListener('click', () => {
  const name = $('who').value.trim().slice(0, 60); if (!name) { $('who').focus(); return; }
  $('cert-name').textContent = name; $('cert-date').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); $('cert').hidden = false; $('print').hidden = false;
});
$('print').addEventListener('click', () => window.print());
quiz();
