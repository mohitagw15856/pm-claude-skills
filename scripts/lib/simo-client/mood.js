// Reads the public result of the last checks on the main branch from GitHub. No sign-in, no cookie.
fetch('https://api.github.com/repos/' + DATA.repo + '/commits/main/check-runs?per_page=100', { headers: { Accept: 'application/vnd.github+json' } })
  .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
  .then((d) => {
    const runs = d.check_runs || []; const bad = runs.filter((r) => ['failure', 'timed_out', 'cancelled'].includes(r.conclusion)); const going = runs.filter((r) => r.status !== 'completed');
    const mood = !runs.length ? ['think', 'I cannot see any checks on the latest commit.'] : bad.length ? ['worry', bad.length + ' of ' + runs.length + ' checks on the latest commit did not pass.'] : going.length ? ['read', going.length + ' of ' + runs.length + ' checks are still running.'] : ['tick', 'All ' + runs.length + ' checks on the latest commit passed.'];
    face(mood[0]); $('say').textContent = mood[1];
    const list = clear($('runs')); for (const r of bad.concat(going).slice(0, 12)) list.append(el('li', { text: r.name + ': ' + (r.conclusion || r.status) }));
  })
  .catch(() => { face('think'); $('say').textContent = 'I could not reach GitHub just now, so I do not know. Try again in a minute.'; });
