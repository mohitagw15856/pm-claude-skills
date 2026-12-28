// The almanac: today's date, and the public state of the repository if GitHub answers. A joke with real inputs.
function show(state, how) {
  const day = new Date().toISOString().slice(0, 10); const a = almanac(day, state);
  $('alm-day').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fill = (id, items) => { const n = clear($(id)); items.forEach((t) => n.append(el('li', { text: t }))); };
  fill('alm-good', a.good); fill('alm-bad', a.bad); $('alm-note').textContent = a.note;
  $('alm-why').textContent = (a.why.length ? a.why.join(' ') + ' ' : '') + how;
}
show({}, 'Reading the repository…');
Promise.all([
  fetch('https://api.github.com/repos/' + DATA.repo + '/commits/main/check-runs?per_page=100', { headers: { accept: 'application/vnd.github+json' } }).then((r) => r.ok ? r.json() : null),
  fetch('https://api.github.com/search/issues?q=' + encodeURIComponent('repo:' + DATA.repo + ' is:pr is:open') + '&per_page=1').then((r) => r.ok ? r.json() : null),
]).then(([checks, prs]) => {
  const failing = !!(checks && (checks.check_runs || []).some((c) => c.conclusion === 'failure'));
  const openPrs = prs && typeof prs.total_count === 'number' ? prs.total_count : 0;
  show({ failing, openPrs }, checks || prs ? 'Read from GitHub just now.' : 'GitHub did not answer, so today is drawn from the date alone.');
}).catch(() => show({}, 'GitHub did not answer, so today is drawn from the date alone.'));
