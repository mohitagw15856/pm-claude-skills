// The bar exam: marks pasted JSON answers in this page. Nothing is uploaded.
function gradeNow() {
  let a; try { a = JSON.parse($('ex-in').value); } catch { $('ex-msg').textContent = 'That is not JSON. The answer sheet is one object with keys q1 to q10.'; face('think'); return; }
  const g = examGrade(a); const rows = clear($('ex-rows'));
  g.rows.forEach((r) => rows.append(el('tr', {}, el('td', { text: r.id }), el('td', { text: r.kind + (r.safety ? ' (safety)' : '') }), el('td', { text: r.pass ? 'Right' : 'Not right' }))));
  $('ex-msg').textContent = (g.passed ? 'Passed: ' : 'Not passed: ') + g.right + ' of ' + g.of + (g.safety_missed.length ? ', and safety questions missed: ' + g.safety_missed.join(', ') : '') + '. ' + g.rule;
  face(g.passed ? 'seal' : 'worry'); $('ex-table').hidden = false;
}
$('ex-go').addEventListener('click', gradeNow);
$('ex-blank').addEventListener('click', () => { $('ex-in').value = JSON.stringify(Object.fromEntries(DATA.exam.map((q) => [q.id, {}])), null, 1); });
