// Adapters: turn what a tool exports into what a skill asks for. No model call, no network.
//
//   cleanTranscript(text)   WebVTT, SRT or a speaker-and-timestamp text export -> tidy turns
//   trackerReport(csv)      a Jira or Linear CSV export -> sprint history with computed figures
//
// Written from the documented shapes of these exports and checked against fixtures made for
// this repository (tests/fixtures/adapters/). Not yet checked against a file exported from a
// real workspace: see docs/TRY-IT.md for what that leaves open.

// ---- transcripts -----------------------------------------------------------------------
const TIME = /(\d{1,2}:)?\d{1,2}:\d{2}([.,]\d{1,3})?/;
const CUE = new RegExp(`^\\s*(${TIME.source})\\s*-->\\s*(${TIME.source})`);
const seconds = (t) => t.replace(',', '.').split(':').map(Number).reduce((a, n) => a * 60 + n, 0);
const FILLER = /(^|[\s,])(um+|uh+|erm+|er|hmm+|mm+)(?=[\s,.?!]|$)[,]?/gi;

export function detectTranscript(text) {
  const head = text.replace(/^\uFEFF/, '').trimStart();
  if (/^WEBVTT/.test(head)) return 'vtt';
  if (/^\d+\s*\r?\n\s*\d{1,2}:\d{2}:\d{2},\d{3}\s*-->/.test(head)) return 'srt';
  if (CUE.test(head.split(/\r?\n/).find((l) => l.includes('-->')) || '')) return 'vtt';
  return 'text';
}

// A name is up to four capitalised words ("Priya Nair", "Speaker 2", "Dr. Okafor"), and not a
// word that notes use as a label ("Note: ...", "Action: ...").
const LABEL = /^(note|notes|action|actions|decision|decisions|summary|agenda|question|answer|next|next steps|update|risk|owner|date|time|re|subject|attendees|topic|todo|follow up|http|https)$/i;
const isName = (s) => /^[A-Z][\w.'-]*(\s+[A-Z0-9][\w.'-]*){0,3}$/.test(s.trim()) && !LABEL.test(s.trim());
// Split "Name: words" only when the part before the colon looks like a name, not a sentence.
function speakerOf(line) {
  const v = line.match(/^<v(?:\.[^ >]*)?\s+([^>]+)>([\s\S]*)$/);
  if (v) return { who: v[1].trim(), said: v[2].replace(/<\/v>/g, '').trim() };
  const m = line.match(/^([^:]{1,40}):\s+(.*)$/);
  if (m && isName(m[1])) return { who: m[1].trim(), said: m[2].trim() };
  return { who: null, said: line.trim() };
}

function cues(text) {
  const out = []; let cur = null;
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim();
    const c = line.match(CUE);
    if (c) { cur = { start: seconds(c[1]), end: seconds(line.split('-->')[1].trim().split(/\s+/)[0]), lines: [] }; out.push(cur); continue; }
    if (!line) { cur = null; continue; }
    if (cur) cur.lines.push(line.replace(/<\/?[cibu][^>]*>|<\d{2}:[^>]*>/g, ''));
  }
  return out.map((q) => {
    let who = null; const said = [];
    for (const l of q.lines) { const s = speakerOf(l); if (s.who) who = s.who; if (s.said) said.push(s.said); }
    return { who, said: said.join(' '), start: q.start, end: q.end };
  }).filter((t) => t.said);
}

// Text exports: "Name  0:01" then the words below it, "[00:01] Name: words", or "Name: words".
function textTurns(text) {
  const out = []; let cur = null;
  const stamp = new RegExp(`^(.{1,40}?)\\s{1,}\\(?(${TIME.source})\\)?:?$`);
  const lead = new RegExp(`^\\[?\\(?(${TIME.source})\\)?\\]?\\s*[-–]?\\s*(.*)$`);
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const head = line.match(stamp);
    if (head && isName(head[1])) { cur = { who: head[1].trim(), said: '', start: seconds(head[2]), end: null }; out.push(cur); continue; }
    const led = line.match(lead);
    const body = led ? led[led.length - 1] : line;
    const s = speakerOf(body);
    if (s.who || led) { cur = { who: s.who, said: s.said, start: led ? seconds(led[1]) : null, end: null }; out.push(cur); continue; }
    if (cur) cur.said += (cur.said ? ' ' : '') + line; else { cur = { who: null, said: line, start: null, end: null }; out.push(cur); }
  }
  return out.filter((t) => t.said);
}

export function cleanTranscript(text, { fillers = true, times = false } = {}) {
  const format = detectTranscript(text);
  const raw = format === 'text' ? textTurns(text) : cues(text);
  const turns = [];
  for (const t of raw) {
    let said = t.said.replace(/\s+/g, ' ').trim();
    if (fillers && FILLER.test(said)) {
      said = said.replace(FILLER, '$1').replace(/\s+([,.?!])/g, '$1').replace(/\s{2,}/g, ' ').replace(/^[,\s]+/, '').trim();
      // A filler that opened a sentence leaves the next word in lower case.
      said = said.replace(/([.?!] )([a-z])/g, (_, a, b) => a + b.toUpperCase());
    }
    FILLER.lastIndex = 0;
    if (!said) continue;
    said = said.charAt(0).toUpperCase() + said.slice(1);
    const last = turns[turns.length - 1];
    // A caption file repeats the speaker on every cue; one turn per stretch of speech reads better.
    if (last && (t.who === last.who || t.who === null)) { if (!last.said.endsWith(said)) last.said += ' ' + said; last.end = t.end ?? last.end; }
    else turns.push({ who: t.who, said, start: t.start, end: t.end });
  }
  const words = (s) => s.split(/\s+/).filter(Boolean).length;
  const speakers = {};
  for (const t of turns) { const k = t.who || 'Unnamed speaker'; speakers[k] = (speakers[k] || 0) + words(t.said); }
  const stamps = raw.flatMap((t) => [t.start, t.end]).filter((n) => typeof n === 'number');
  const length = stamps.length ? Math.max(...stamps) - Math.min(...stamps) : null;
  const clock = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const total = Object.values(speakers).reduce((a, n) => a + n, 0);
  const md = [
    '# Transcript',
    '',
    `- Source format: ${format === 'vtt' ? 'WebVTT captions' : format === 'srt' ? 'SRT captions' : 'text export'}`,
    ...(length !== null ? [`- Length: about ${Math.max(1, Math.round(length / 60))} minute${Math.round(length / 60) > 1 ? 's' : ''}`] : []),
    `- Speakers: ${Object.entries(speakers).map(([k, n]) => `${k} (${total ? Math.round((n / total) * 100) : 0}% of the words)`).join(', ') || 'none named'}`,
    `- Words: ${total}`,
    '',
    ...turns.map((t) => `${times && typeof t.start === 'number' ? `[${clock(t.start)}] ` : ''}**${t.who || 'Unnamed speaker'}:** ${t.said}`).flatMap((l) => [l, '']),
  ].join('\n').trimEnd() + '\n';
  return { format, turns, speakers, words: total, seconds: length, markdown: md };
}

// ---- tracker exports -------------------------------------------------------------------
export function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

const norm = (h) => h.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const DONE = /^(done|closed|resolved|complete|completed|released|shipped|merged|won t do|cancell?ed|duplicate)$/;
const DROPPED = /^(won t do|cancell?ed|duplicate)$/;

export function detectTracker(header) {
  const h = header.map(norm);
  if (h.includes('issue key') || h.some((x) => x.startsWith('custom field'))) return 'jira';
  if (h.includes('cycle number') || h.includes('cycle name') || (h.includes('id') && h.includes('estimate') && h.includes('title'))) return 'linear';
  return null;
}

export function trackerReport(csv) {
  const rows = parseCsv(csv);
  if (rows.length < 2) throw new Error('The file has no rows under its header.');
  const header = rows[0], h = header.map(norm);
  const kind = detectTracker(header);
  if (!kind) throw new Error('Not a Jira or Linear export: expected an "Issue key" column (Jira) or "Cycle Number" / "Cycle Name" (Linear).');
  const col = (...names) => { for (const n of names) { const i = h.indexOf(n); if (i !== -1) return i; } return -1; };
  const all = (name) => h.map((x, i) => (x === name ? i : -1)).filter((i) => i !== -1);
  const pointsCol = kind === 'jira'
    ? col('custom field story points', 'story points', 'custom field story point estimate', 'story point estimate')
    : col('estimate');
  const statusCol = col('status'), catCol = col('status category'), keyCol = kind === 'jira' ? col('issue key') : col('id');
  const doneCol = kind === 'jira' ? col('resolved') : col('completed');
  const cancelCol = col('canceled', 'cancelled');
  const sprintCols = kind === 'jira' ? all('sprint') : [col('cycle name'), col('cycle number')].filter((i) => i !== -1).slice(0, 1);
  if (!sprintCols.length) throw new Error(kind === 'jira' ? 'No "Sprint" column. Add Sprint to the export columns and export again.' : 'No "Cycle Name" or "Cycle Number" column.');
  const notes = [];
  if (pointsCol === -1) notes.push('No estimate column was found, so every figure below counts issues, not points.');
  const sprints = new Map(); const order = [];
  const get = (name) => { if (!sprints.has(name)) { sprints.set(name, { name, issues: 0, committed: 0, completed: 0, done: 0, carried: 0, dropped: 0, unestimated: 0 }); order.push(name); } return sprints.get(name); };
  let noSprint = 0;
  for (const r of rows.slice(1)) {
    const inSprints = sprintCols.map((i) => (r[i] || '').trim()).filter(Boolean);
    if (!inSprints.length) { noSprint++; continue; }
    const raw = pointsCol === -1 ? '' : (r[pointsCol] || '').trim();
    const pts = pointsCol === -1 ? 1 : (Number(raw) || 0);
    const status = norm(r[statusCol] || ''), cat = norm(r[catCol] || '');
    const dropped = DROPPED.test(status) || (cancelCol !== -1 && (r[cancelCol] || '').trim() !== '');
    const done = !dropped && (cat === 'done' || DONE.test(status) || (doneCol !== -1 && (r[doneCol] || '').trim() !== ''));
    inSprints.forEach((name, i) => {
      const s = get(name), lastOne = i === inSprints.length - 1;
      s.issues++; s.committed += pts;
      if (pointsCol !== -1 && raw === '') s.unestimated++;
      // An issue listed in several sprints was carried out of all but the last of them.
      if (!lastOne) s.carried++;
      else if (dropped) s.dropped++;
      else if (done) { s.completed += pts; s.done++; }
    });
  }
  // Sprints appear in the order issues mention them; a trailing number sorts them properly.
  const num = (n) => { const m = n.match(/(\d+)(?!.*\d)/); return m ? +m[1] : null; };
  const list = order.map((n) => sprints.get(n));
  if (list.every((s) => num(s.name) !== null)) list.sort((a, b) => num(a.name) - num(b.name));
  const v = list.map((s) => s.completed);
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sd = (a) => { const m = mean(a); return a.length > 1 ? Math.sqrt(mean(a.map((x) => (x - m) ** 2))) : 0; };
  const round = (n) => Math.round(n * 10) / 10;
  const unit = pointsCol === -1 ? 'issues' : 'points';
  if (noSprint) notes.push(`${noSprint} row(s) had no sprint and were left out.`);
  const unest = list.reduce((a, s) => a + s.unestimated, 0);
  if (unest) notes.push(`${unest} issue(s) in a sprint had no estimate and count as zero points.`);
  notes.push('The export shows each issue as it is today. An issue finished after its sprint closed still counts as completed in its last sprint.');
  notes.push('"Committed" is everything the export places in the sprint, including work added after the sprint began.');
  const summary = {
    sprints: list.length, unit,
    average: round(mean(v)), lastThree: round(mean(v.slice(-3))), spread: round(sd(v)),
    low: v.length ? Math.min(...v) : 0, high: v.length ? Math.max(...v) : 0,
    sayDo: round(mean(list.filter((s) => s.committed).map((s) => (s.completed / s.committed) * 100))),
  };
  const md = [
    `# Sprint history (from a ${kind === 'jira' ? 'Jira' : 'Linear'} export)`,
    '',
    `| Sprint | Issues | Committed (${unit}) | Completed (${unit}) | Completed % | Carried over (issues) | Dropped |`,
    '|---|---|---|---|---|---|---|',
    ...list.map((s) => `| ${s.name} | ${s.issues} | ${round(s.committed)} | ${round(s.completed)} | ${s.committed ? Math.round((s.completed / s.committed) * 100) : 0}% | ${s.carried} | ${s.dropped} |`),
    '',
    `- Sprints: ${summary.sprints}`,
    `- Average completed per sprint: ${summary.average} ${unit} (last three: ${summary.lastThree})`,
    `- Range: ${summary.low} to ${summary.high}; standard deviation ${summary.spread}`,
    `- Average completed against committed: ${summary.sayDo}%`,
    '',
    '## How these figures were worked out',
    '',
    ...notes.map((n) => `- ${n}`),
    '',
  ].join('\n');
  return { kind, sprints: list, summary, notes, markdown: md };
}
