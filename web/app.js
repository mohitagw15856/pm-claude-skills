'use strict';

const CONTEXT_STORE = 'pm_skills_context';
const ROLE_STORE = 'pm_skills_role';
const THEME_STORE = 'pm_theme';
const FAV_STORE = 'pm_favs';
const RECENT_STORE = 'pm_recents';
const WORKSPACE_STORE = 'pm_workspace';
// Multi-model provider layer lives in providers.js (shared with grade/agent/canvas).
const P = () => window.PMProviders.current();
const providerId = () => window.PMProviders.providerId();

const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let favs = lsGet(FAV_STORE, []);
let recents = lsGet(RECENT_STORE, []);
let workspace = lsGet(WORKSPACE_STORE, []);
let activeDomain = null; // a "Browse by category" domain the user drilled into
let showAll = false;      // user clicked "show all skills" from the landing

// Role → a curated starter set of skill names (the "try these first" for each role).
// Loaded from web/personas.json at startup; this is the fallback if that fetch fails.
let PERSONAS = [];
let ROLES = {
  'Product Manager': ['prd-template', 'rice-prioritisation', 'roadmap-narrative', 'executive-update', 'red-team-review', 'metrics-framework'],
  'Founder / Exec': ['executive-update', 'board-deck-narrative', 'investor-update', 'competitor-teardown', 'red-team-review', 'go-to-market'],
  'Customer Success': ['cs-health-scorecard', 'churn-analysis', 'cs-escalation-brief', 'renewal-playbook', 'qbr-deck', 'account-plan'],
  'Marketing': ['go-to-market', 'product-positioning-doc', 'content-calendar', 'press-release', 'competitor-teardown', 'email-campaign'],
  'Engineering': ['technical-spec-template', 'architecture-decision-record', 'incident-postmortem', 'code-review-checklist', 'rfc-writer', 'runbook-writer'],
};

const el = (id) => document.getElementById(id);
let SKILLS = [];
// Every skill including retired ones. SKILLS holds only the live catalogue —
// browse, search and counts must not surface a tombstone — but a direct link to
// a retired skill has to keep resolving. See docs/DEPRECATION.md.
let ALL_SKILLS = [];
let current = null;
let controller = null;
let lastRunUsedBrain = false;
const SAMPLES = {}; // skill name → { input, output, source } pre-generated example
const FEEDBACK = {}; // skill name → { up, down, total, pct } real ratings (build-feedback.mjs)
const FB_MIN = 4; // don't show a helpful% until there's enough signal to be meaningful

// Real proof badge ("👍 92% · 25") for a skill, or '' when there aren't enough ratings yet.
function feedbackBadge(name, compact) {
  const f = FEEDBACK[name];
  if (!f || (f.total || 0) < FB_MIN) return '';
  return compact ? `👍 ${f.pct}%` : `👍 ${f.pct}% · ${f.total} rating${f.total === 1 ? '' : 's'}`;
}

// Provider-aware label for the Run button (the default provider is now the free path).
function runLabel() {
  const p = window.PMProviders && PMProviders.current();
  if (!p) return 'Run skill';
  if (p.local) return 'Run free in my browser';
  if (p.free) return `Run free with ${p.name}`;
  return `Run with my ${p.name} key`;
}

const TIER_META = {
  production: { label: 'Production-Ready', cls: 'tier-production', dot: '🟢' },
  stable: { label: 'Stable', cls: 'tier-stable', dot: '🔵' },
  experimental: { label: 'Experimental', cls: 'tier-experimental', dot: '🟡' },
};

// Small "eval-verified" badge for skills scored by the eval harness.
function evalBadgeText(s) {
  return s.eval ? `✅ ${s.eval.score}/5` : '';
}

init();

async function init() {
  PMProviders.initProviderUI(); // provider switch + per-provider key/model wiring

  // Skill Memory: restore + auto-save the user's context, used on every run.
  const savedContext = localStorage.getItem(CONTEXT_STORE) || '';
  el('contextInput').value = savedContext;
  updateContextStatus();
  el('contextInput').addEventListener('input', (e) => {
    localStorage.setItem(CONTEXT_STORE, e.target.value);
    updateContextStatus();
  });
  // Ground in a real file: read it in-browser and append to context.
  el('contextFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let text = String(reader.result || '').slice(0, 100000); // cap to keep requests sane
      const box = el('contextInput');
      box.value = (box.value ? box.value + '\n\n' : '') + `--- Data from ${file.name} ---\n${text}`;
      localStorage.setItem(CONTEXT_STORE, box.value);
      updateContextStatus();
      el('contextFileMsg').textContent = `Loaded ${file.name} (${Math.round(file.size / 1024)} KB) into your context.`;
      el('contextBox').open = true;
    };
    reader.readAsText(file);
    e.target.value = '';
  });
  // Ground in a live source: pull a public GitHub issue/PR (title + body) into context.
  const pullGhIssue = async () => {
    const url = (el('ghIssueUrl').value || '').trim();
    if (!url) return;
    const m = url.match(/github\.com\/([^/]+)\/([^/]+)\/(?:issues|pull)\/(\d+)/);
    if (!m) { el('contextFileMsg').textContent = 'Paste a full GitHub issue or PR URL.'; return; }
    const [, owner, repo, num] = m;
    const api = `https://api.github.com/repos/${owner}/${repo}/issues/${num}`;
    el('contextFileMsg').textContent = 'Fetching…';
    try {
      const res = await fetch(api, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(res.status === 403 ? 'rate-limited — try again shortly' : `HTTP ${res.status}`);
      const d = await res.json();
      const block = `--- GitHub ${d.pull_request ? 'PR' : 'issue'} #${d.number}: ${d.title} (${owner}/${repo}) ---\n${(d.body || '(no description)').slice(0, 100000)}`;
      const box = el('contextInput');
      box.value = (box.value ? box.value + '\n\n' : '') + block;
      localStorage.setItem(CONTEXT_STORE, box.value);
      updateContextStatus();
      el('contextFileMsg').textContent = `Loaded #${d.number} “${d.title}” into your context.`;
      el('ghIssueUrl').value = '';
      el('contextBox').open = true;
    } catch (err) {
      el('contextFileMsg').textContent = `Couldn't fetch that issue (${err.message}).`;
    }
  };
  el('ghIssueBtn').addEventListener('click', pullGhIssue);
  el('ghIssueUrl').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); pullGhIssue(); } });
  el('keyToggle').addEventListener('click', () => {
    const f = el('apiKey');
    const show = f.type === 'password';
    f.type = show ? 'text' : 'password';
    el('keyToggle').textContent = show ? 'Hide' : 'Show';
  });

  el('search').addEventListener('input', () => renderGallery());
  el('pluginFilter').addEventListener('change', () => renderGallery());
  el('tierFilter').addEventListener('change', () => renderGallery());
  el('evalFilter').addEventListener('change', () => renderGallery());
  el('backBtn').addEventListener('click', showGallery);
  el('runBtn').addEventListener('click', run);
  el('stopBtn').addEventListener('click', () => controller && controller.abort());
  el('copyBtn').addEventListener('click', () => navigator.clipboard.writeText(el('output').dataset.raw || ''));
  if (el('slotGo')) el('slotGo').addEventListener('click', spinSlot);
  if (el('coachToggle')) el('coachToggle').addEventListener('change', function () { COACH.on = this.checked; if (current) coachInit(current); if (window.pmTrack && this.checked) pmTrack('coach/on'); });
  el('exportFmt').addEventListener('change', onExport);
  el('historyBtn').addEventListener('click', toggleHistory);
  updateHistoryBtn();
  el('shareHubBtn').addEventListener('click', shareToHub);
  el('imgBtn').addEventListener('click', shareAsImage);
  if (el('provBtn')) el('provBtn').addEventListener('click', addProvenance);
  if (el('presentBtn')) el('presentBtn').addEventListener('click', presentOutput);
  if (el('visualizeBtn')) el('visualizeBtn').addEventListener('click', visualizeOutput);
  if (el('translateBtn')) el('translateBtn').addEventListener('click', translateOutput);
  el('fbUp').addEventListener('click', () => sendFeedback('up'));
  el('fbDown').addEventListener('click', () => sendFeedback('down'));
  // Output language — restore the saved choice, persist + track changes.
  try { const sl = localStorage.getItem('pm_outputLang'); if (sl && el('outputLang')) el('outputLang').value = sl; } catch (e) {}
  if (window.PMEasyRead) PMEasyRead.bind(el('easyRead'));
  if (window.PMTeachMode) PMTeachMode.bind(el('teachMode'));
  if (window.PMOutcomeMemory) PMOutcomeMemory.bind(el('learnOutcomes'));
  if (el('outputLang')) el('outputLang').addEventListener('change', function () {
    try { localStorage.setItem('pm_outputLang', this.value); } catch (e) {}
    if (window.pmTrack && this.value) pmTrack('lang/' + this.value);
  });
  initBrainSave();

  // Copy the skill's instructions formatted for another assistant.
  el('copyChatgpt').addEventListener('click', () => copyPrompt('chatgpt'));
  el('copyGemini').addEventListener('click', () => copyPrompt('gemini'));
  el('copyClaude').addEventListener('click', () => copyPrompt('claude'));

  // "Which skill do I need?" recommender + shareable links.
  el('recommendInput').addEventListener('input', renderRecommendations);
  el('shareBtn').addEventListener('click', shareSkill);
  if (el('embedBtn')) el('embedBtn').addEventListener('click', copyEmbed);
  if (el('remixShareBtn')) el('remixShareBtn').addEventListener('click', shareRemix);
  if (el('remixClearBtn')) el('remixClearBtn').addEventListener('click', clearRemix);
  if (el('remixInput')) el('remixInput').addEventListener('input', updateRemixActive);

  // Theme is applied + toggled by nav.js (shared across all pages).

  // ⌘K command palette.
  el('cmdkBtn').addEventListener('click', openCmdk);
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdk(); }
    else if (e.key === 'Escape' && !el('cmdkOverlay').hidden) closeCmdk();
  });
  el('cmdkInput').addEventListener('input', renderCmdk);
  el('cmdkInput').addEventListener('keydown', cmdkNav);
  el('cmdkOverlay').addEventListener('click', (e) => { if (e.target === el('cmdkOverlay')) closeCmdk(); });

  // Critique mode: grade an existing draft instead of generating.
  el('critiqueToggle').addEventListener('change', (e) => {
    const on = e.target.checked;
    el('critiqueWrap').hidden = !on;
    el('inputForm').hidden = on;
    el('compareToggle').closest('.compare-toggle').style.display = on ? 'none' : '';
    el('modelsToggle').closest('.compare-toggle').style.display = on ? 'none' : '';
    el('runBtn').textContent = on ? 'Grade my draft' : runLabel();
  });
  // Keep the Run button label in sync with the chosen provider (free / in-browser / key).
  const provSel = el('provider');
  if (provSel) provSel.addEventListener('change', () => { if (!el('critiqueToggle').checked) el('runBtn').textContent = runLabel(); });

  // Pre-generated sample outputs (zero-setup "see the value") — best-effort, optional.
  try {
    const sd = await (await fetch('samples.json')).json();
    (sd.samples || []).forEach((x) => { SAMPLES[x.skill] = x; });
  } catch (_) {}
  // Real 👍/👎 ratings, aggregated from usage by build-feedback.mjs — proof badges, best-effort.
  try {
    const fd = await (await fetch('feedback.json', { cache: 'no-store' })).json();
    Object.assign(FEEDBACK, fd.skills || {});
  } catch (_) {}
  // Curated role personas (loadout + recipe + subagent) drive the onboarding chips.
  try {
    const pd = await (await fetch('personas.json')).json();
    if (pd.personas && pd.personas.length) {
      PERSONAS = pd.personas;
      ROLES = Object.fromEntries(PERSONAS.map((p) => [p.name, p.skills]));
    }
  } catch (_) {}

  try {
    // skills-index.json is skills.json minus `instructions` — about a quarter of
    // the bytes. Nothing on the landing screen needs the skill bodies, so they
    // load in the background instead of blocking first paint. Falls back to the
    // full file if the index has not been generated (e.g. a bare checkout).
    let res = await fetch('skills-index.json');
    if (!res.ok) res = await fetch('skills.json');
    const data = await res.json();
    ALL_SKILLS = data.skills;
    SKILLS = ALL_SKILLS.filter((x) => !x.deprecated);
    // Bodies now load per bundle when a skill opens (ensureBody), not all 2.6 MB up front.
  } catch (e) {
    el('gallery').innerHTML = '<p class="empty-msg"><img src="simo/think.svg" width="88" height="88" alt="" /><br />Could not load skills.json. Run <code>node web/build-skills.mjs</code> and serve this folder over HTTP.</p>';
    return;
  }

  initCmdBar();

  const bundles = [...new Set(SKILLS.map((s) => s.plugin))].sort();
  const sel = el('pluginFilter');
  for (const b of bundles) {
    const o = document.createElement('option');
    o.value = b;
    o.textContent = b;
    sel.appendChild(o);
  }
  renderGallery();
  applyShareLink(); // open a skill (and prefill inputs) if the URL points to one
  initOnboarding();
  initHero();
  loadTrending();
}

// ---------- Hero (stats count-up + show/hide) ----------
function countUp(node, to) {
  const start = performance.now(), dur = 900;
  (function step(t) {
    const p = Math.min(1, (t - start) / dur);
    node.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  })(start);
}
// Keep the visible prose counts in sync with the real catalogue so they never go stale —
// also re-run after a UI-language switch, since i18n.js resets the text to a dict value.
function syncSkillCount() {
  const n = (SKILLS && SKILLS.length) || 0;
  if (!n) return;
  document.querySelectorAll('[data-skill-count]').forEach((eln) => {
    eln.textContent = eln.textContent.replace(/\b\d{2,4}\b/, n);
  });
}
window.pmOnI18nApply = syncSkillCount;

function initHero() {
  countUp(el('statSkills'), SKILLS.length);
  syncSkillCount();
  const scored = SKILLS.filter((s) => s.eval);
  countUp(el('statEval'), scored.length);
  if (scored.length && el('statAvg')) {
    const avg = scored.reduce((a, s) => a + (s.eval.score || 0), 0) / scored.length;
    el('statAvg').textContent = avg.toFixed(1);
  }
  fetch('https://api.github.com/repos/mohitagw15856/pm-claude-skills')
    .then((r) => r.json()).then((d) => { if (d && d.stargazers_count != null) el('statStars').textContent = d.stargazers_count; })
    .catch(() => { el('statStars').textContent = '★'; });
}
function showHero(show) { const h = el('hero'); if (h) h.hidden = !show; }

// ---------- ⌘K command palette ----------
const CMDK_TOOLS = [
  ['make.html', '🏭 Make it real'], ['find.html', '🔎 Find a skill'], ['grade.html', '📝 Grade your work'],
  ['modelbench.html', '🤖 Model rankings'], ['community.html', '💬 Community'],
  ['leaderboard.html', '📊 Leaderboard'], ['catalog.html', '📚 Catalog'], ['galaxy.html', '🗺 Galaxy'],
];
let cmdkResults = [], cmdkSel = 0;
function openCmdk() { el('cmdkOverlay').hidden = false; el('cmdkInput').value = ''; el('cmdkInput').focus(); renderCmdk(); }
function closeCmdk() { el('cmdkOverlay').hidden = true; }
function renderCmdk() {
  const q = el('cmdkInput').value.toLowerCase().replace(/[-_]+/g, ' ').trim();
  const norm = (x) => x.toLowerCase().replace(/[-_]+/g, ' ');
  const skillHits = SKILLS.map((s) => {
    // Rank: title match beats name match beats description match.
    let score = 0;
    if (!q) score = 1;
    else if (norm(s.title).includes(q)) score = 3;
    else if (norm(s.name).includes(q)) score = 2;
    else if (norm(s.description).includes(q)) score = 1;
    return { s, score };
  }).filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.s.eval?.score || 0) - (a.s.eval?.score || 0))
    .slice(0, 8)
    .map(({ s }) => ({ kind: 'Skill', label: s.title, sub: s.plugin, run: () => { closeCmdk(); selectSkill(s); } }));
  const toolHits = CMDK_TOOLS.filter((t) => !q || t[1].toLowerCase().includes(q))
    .map((t) => ({ kind: 'Tool', label: t[1], sub: t[0], run: () => { location.href = t[0]; } }));
  cmdkResults = [...toolHits.slice(0, 4), ...skillHits];
  cmdkSel = 0;
  const list = el('cmdkList');
  if (!cmdkResults.length) { list.innerHTML = '<div class="cmdk-empty"><img src="simo/think.svg" width="48" height="48" alt="" /> No matches.</div>'; return; }
  list.innerHTML = cmdkResults.map((r, i) =>
    `<div class="cmdk-item${i === 0 ? ' sel' : ''}" data-i="${i}"><span class="ci-kind">${r.kind}</span> <span>${escapeHtml(r.label)}</span><span class="ci-sub">${escapeHtml(r.sub)}</span></div>`
  ).join('');
  [...list.querySelectorAll('.cmdk-item')].forEach((n) => {
    n.addEventListener('click', () => cmdkResults[+n.dataset.i].run());
    n.addEventListener('mousemove', () => setCmdkSel(+n.dataset.i));
  });
}
function setCmdkSel(i) {
  cmdkSel = i;
  [...el('cmdkList').children].forEach((n, j) => n.classList.toggle('sel', j === i));
}
function cmdkNav(e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); setCmdkSel(Math.min(cmdkResults.length - 1, cmdkSel + 1)); el('cmdkList').children[cmdkSel].scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); setCmdkSel(Math.max(0, cmdkSel - 1)); el('cmdkList').children[cmdkSel].scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter') { e.preventDefault(); if (cmdkResults[cmdkSel]) cmdkResults[cmdkSel].run(); }
}

// ---------- Favorites + recents ----------
function isFav(name) { return favs.includes(name); }
function toggleFav(name) {
  favs = isFav(name) ? favs.filter((n) => n !== name) : [name, ...favs];
  lsSet(FAV_STORE, favs); renderGallery();
}
function recordRecent(name) {
  recents = [name, ...recents.filter((n) => n !== name)].slice(0, 8);
  lsSet(RECENT_STORE, recents);
}

// ---------- Skill Memory (context layer) ----------
function getContext() {
  return (el('contextInput').value || '').trim();
}
// Pull a brand accent colour from the user's context, if they set one — a "brand color: #hex"
// line, or any standalone hex. Used to tint the themed PDF export so documents match their brand.
function brandAccent() {
  const ctx = getContext();
  const m = ctx.match(/brand\s*(?:colou?r)?\s*[:=]\s*(#[0-9a-fA-F]{3,6})/i) || ctx.match(/(#[0-9a-fA-F]{6})\b/);
  return m ? m[1] : '';
}
function updateContextStatus() {
  const has = getContext().length > 0;
  el('contextStatus').textContent = has ? '✓ active' : '';
}

// ---------- Role-based onboarding ----------
function initOnboarding() {
  const chips = el('roleChips');
  const personaFor = (name) => PERSONAS.find((p) => p.name === name) || {};
  for (const role of Object.keys(ROLES)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'role-chip';
    const p = personaFor(role);
    // A generated face if one has been built, the emoji if not. The emoji stays
    // as the fallback so a new persona is never a broken image.
    if (p.id) {
      const img = document.createElement('img');
      img.className = 'role-face';
      img.src = `personas/${p.id}.svg`;
      img.alt = '';
      img.loading = 'lazy';
      img.width = 28;
      img.height = 28;
      img.addEventListener('error', () => {
        img.replaceWith(document.createTextNode(p.emoji ? `${p.emoji} ` : ''));
      });
      b.appendChild(img);
    }
    b.appendChild(document.createTextNode(p.id ? role : p.emoji ? `${p.emoji} ${role}` : role));
    b.addEventListener('click', () => chooseRole(role));
    chips.appendChild(b);
  }
  el('roleSkip').addEventListener('click', dismissOnboarding);
  // Show the role prompt only on first visit (no role chosen, not skipped).
  if (!localStorage.getItem(ROLE_STORE) && !location.search.includes('skill=')) {
    el('onboarding').hidden = false;
  }
}
function dismissOnboarding() {
  el('onboarding').hidden = true;
  localStorage.setItem(ROLE_STORE, 'skipped');
}
function chooseRole(role) {
  localStorage.setItem(ROLE_STORE, role);
  el('onboarding').hidden = true;
  const names = (ROLES[role] || []).filter((n) => SKILLS.some((s) => s.name === n));
  el('search').value = '';
  el('pluginFilter').value = '';
  el('tierFilter').value = '';
  activeDomain = null; showAll = false;
  renderGallery(names, role); // featured starter set for this role
}

// ---------- Recommender: rank skills by a free-text task description ----------
function scoreSkill(s, terms) {
  const name = s.name.toLowerCase();
  const desc = (s.description || '').toLowerCase();
  const hay = (name + ' ' + desc + ' ' + (s.instructions || '')).toLowerCase();
  let score = 0;
  for (const t of terms) {
    if (name.includes(t)) score += 5;
    if (desc.includes(t)) score += 3;
    else if (hay.includes(t)) score += 1;
  }
  return score;
}

function renderRecommendations() {
  const box = el('recommendResults');
  const q = el('recommendInput').value.toLowerCase().trim();
  if (q.length < 3) { box.hidden = true; box.innerHTML = ''; return; }
  const terms = [...new Set(q.split(/\s+/).filter((t) => t.length > 2))];
  hydrateBodies(); // full-text ranking improves once the bodies arrive; names and descriptions work now
  const ranked = SKILLS.map((s) => ({ s, score: scoreSkill(s, terms) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.s.eval?.score || 0) - (a.s.eval?.score || 0))
    .slice(0, 4);
  box.innerHTML = '';
  if (!ranked.length) { box.hidden = false; box.innerHTML = '<span class="recommend-empty">No close match — try the search below.</span>'; return; }
  const lead = document.createElement('span');
  lead.className = 'recommend-lead';
  lead.textContent = 'Top matches:';
  box.appendChild(lead);
  for (const { s } of ranked) {
    const chip = document.createElement('button');
    chip.className = 'recommend-chip';
    chip.type = 'button';
    chip.textContent = s.title + (s.eval ? `  ✅ ${s.eval.score}/5` : '');
    chip.addEventListener('click', () => { el('recommendInput').value = ''; box.hidden = true; selectSkill(s); });
    box.appendChild(chip);
  }
  box.hidden = false;
}

// ---------- Share an output to the community Hub (prefilled GitHub Discussion) ----------
const REPO_URL = 'https://github.com/mohitagw15856/pm-claude-skills';
function shareToHub() {
  if (!current) return;
  const out = (el('output').dataset.raw || '').trim();
  if (!out) return setStatus('Run the skill first, then share what you got.', true);
  const title = `[Show & Tell] ${current.title}`;
  const body =
    `**Skill:** \`${current.name}\` · made with the [PM Skills playground](https://mohitagw15856.github.io/pm-claude-skills/?skill=${current.name})\n\n` +
    `**What I got:**\n\n${out.slice(0, 5000)}${out.length > 5000 ? '\n\n…(truncated)' : ''}\n\n**Tweaks / notes:** `;
  const url = `${REPO_URL}/discussions/new?category=show-and-tell&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  window.open(url, '_blank', 'noopener');
}

// ---------- Save a durable fact from the output to the Brain ----------
function initBrainSave() {
  const btn = el('brainSaveBtn'), panel = el('brainSavePanel');
  if (!btn || !window.PMBrain) { if (btn) btn.hidden = true; return; }
  const secSel = el('brainSaveSection'), tagSel = el('brainSaveTag');
  secSel.innerHTML = PMBrain.SECTIONS.map((s) => `<option value="${s}">${s}</option>`).join('');
  tagSel.innerHTML = PMBrain.TAGS.map((t) => `<option value="${t}">[${t}]</option>`).join('');
  // A skill's output is usually a recommendation → default to a decision, weakly evidenced.
  secSel.value = 'decisions';
  tagSel.value = 'hunch';
  btn.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    if (open) {
      const raw = (el('output').dataset.raw || '').trim();
      // Seed with the first substantive line of the output as a starting point.
      const firstLine = raw.split('\n').map((l) => l.replace(/^#+\s*|^[-*]\s*/, '').trim()).find((l) => l.length > 8) || '';
      el('brainSaveText').value = firstLine.slice(0, 160);
      el('brainSaveText').focus();
    }
  });
  el('brainSaveCancel').addEventListener('click', () => { panel.hidden = true; });
  el('brainSaveGo').addEventListener('click', () => {
    const text = el('brainSaveText').value.trim();
    if (!text) return setStatus('Type the fact to remember first.', true);
    PMBrain.append(secSel.value, text, tagSel.value);
    panel.hidden = true;
    el('brainSaveText').value = '';
    setStatus(`🧠 Saved to your brain → ${secSel.value}. It’ll ground future runs.`);
  });
  el('brainSaveText').addEventListener('keydown', (e) => { if (e.key === 'Enter') el('brainSaveGo').click(); });
}

// ---------- Present the output as a fullscreen slideshow ----------
function presentOutput() {
  if (!current) return;
  const raw = (el('output').dataset.raw || '').trim();
  if (!raw) return setStatus('Run a skill first, then present the result.', true);
  if (!window.PMPresent) return setStatus('Present mode not loaded — try again.', true);
  if (window.pmTrack) pmTrack('present/' + current.name);
  PMPresent.start(raw, current.title);
}

// ---------- Save output as a branded PNG card ----------
async function shareAsImage() {
  if (!current) return;
  const live = el('output');
  const raw = (live.dataset.raw || '').trim();
  if (!raw) return setStatus('Run the skill first, then save the image.', true);
  if (typeof html2canvas === 'undefined') return setStatus('Image library not loaded — try again.', true);
  // Build the card body from the ALREADY-RENDERED output so rendered diagrams are included
  // (the raw markdown only has the ```mermaid source). Fall back to parsing raw if needed.
  // Snapshot any chart <canvas> pixels from the LIVE node first — cloneNode does not copy a
  // canvas's drawn bitmap, so we capture data URLs here and re-attach them after cloning.
  const chartPngs = [].slice.call(live.querySelectorAll('canvas')).map((c) => {
    try { return c.toDataURL('image/png'); } catch (e) { return null; }
  });
  let bodyHtml;
  const clone = live.cloneNode(true);
  clone.querySelectorAll('.diagram-tools, .sample-banner, .diagram-err').forEach((n) => n.remove());
  bodyHtml = clone.innerHTML.trim() || DOMPurify.sanitize(marked.parse(raw));
  const card = document.createElement('div');
  card.className = 'img-card';
  if (live.getAttribute('dir') === 'rtl') card.setAttribute('dir', 'rtl');
  card.innerHTML =
    `<div class="ic-top"><span>🧠 PM Skills</span>${current.eval ? `<span class="ic-badge">✅ ${current.eval.score}/5</span>` : ''}</div>` +
    `<div class="ic-title">${escapeHtml(current.title)}</div>` +
    `<div class="ic-body markdown">${bodyHtml}</div>` +
    `<div class="ic-foot">Made with PM Skills · mohitagw15856.github.io/pm-claude-skills</div>`;
  document.body.appendChild(card);
  setStatus('Rendering image…');
  try {
    // Flatten any inline diagram SVGs to raster images — html2canvas can't snapshot live SVG nodes.
    if (window.PMDiagrams) await PMDiagrams.rasterize(card);
    // Swap each cloned (blank) chart canvas for the image captured from the live canvas.
    [].slice.call(card.querySelectorAll('canvas')).forEach((cv, i) => {
      if (!chartPngs[i] || !cv.parentNode) return;
      const img = new Image();
      img.src = chartPngs[i];
      img.style.maxWidth = '100%';
      cv.replaceWith(img);
    });
    const canvas = await html2canvas(card, { backgroundColor: '#0d0f14', scale: 2, windowWidth: 760 });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${current.name}-pm-skills.png`;
    a.click();
    setStatus('Image saved — share it anywhere.');
  } catch (e) {
    setStatus('Could not render the image.', true);
  } finally {
    card.remove();
  }
}

// ---------- Shareable links: ?skill=<name>&i=<base64 inputs> ----------
function shareSkill() {
  if (!current) return;
  const fields = [...el('inputForm').querySelectorAll('input, textarea')];
  const values = fields.map((f) => f.value);
  const url = new URL(location.href.split('?')[0]);
  url.searchParams.set('skill', current.name);
  if (values.some((v) => v.trim())) {
    try {
      const packed = btoa(unescape(encodeURIComponent(JSON.stringify(values))));
      if (packed.length < 1800) url.searchParams.set('i', packed); // keep links sane
    } catch (_) { /* skip inputs if they don't encode */ }
  }
  const link = url.toString();
  navigator.clipboard.writeText(link).then(
    () => { el('shareMsg').textContent = 'Link copied — anyone who opens it lands on this skill, prefilled.'; },
    () => { el('shareMsg').textContent = link; }
  );
}

// Copy an embed snippet — a "Run this skill" card (rendered by embed.js) for a blog or docs.
function copyEmbed() {
  if (!current) return;
  const snippet = `<div data-pm-skill="${current.name}"></div>\n<script src="https://mohitagw15856.github.io/pm-claude-skills/embed.js" async><\/script>`;
  navigator.clipboard.writeText(snippet).then(
    () => { el('shareMsg').textContent = 'Embed snippet copied — paste it into your page HTML.'; },
    () => { el('shareMsg').textContent = snippet; }
  );
}

function updateRemixActive() {
  const on = !!(el('remixInput') && el('remixInput').value.trim());
  if (el('remixActive')) el('remixActive').hidden = !on;
}

function clearRemix() {
  if (el('remixInput')) el('remixInput').value = '';
  updateRemixActive();
  if (el('remixMsg')) el('remixMsg').textContent = '';
}

// Share a link that reopens this skill with the user's remix (and inputs) applied.
function shareRemix() {
  if (!current) return;
  const rx = el('remixInput') ? el('remixInput').value.trim() : '';
  if (!rx) { el('remixMsg').textContent = 'Add a remix instruction first.'; return; }
  const url = new URL(location.href.split('?')[0]);
  url.searchParams.set('skill', current.name);
  const values = [...el('inputForm').querySelectorAll('input, textarea')].map((f) => f.value);
  if (values.some((v) => v.trim())) {
    try { const p = btoa(unescape(encodeURIComponent(JSON.stringify(values)))); if (p.length < 1800) url.searchParams.set('i', p); } catch (_) {}
  }
  let packed;
  try { packed = btoa(unescape(encodeURIComponent(rx))); } catch (_) { el('remixMsg').textContent = "Couldn't encode that remix."; return; }
  if (packed.length > 3000) { el('remixMsg').textContent = 'Remix is too long to fit in a link — keep it short.'; return; }
  url.searchParams.set('remix', packed);
  const link = url.toString();
  navigator.clipboard.writeText(link).then(
    () => { el('remixMsg').textContent = 'Remix link copied — it opens this skill with your instructions applied.'; },
    () => { el('remixMsg').textContent = link; }
  );
}

// Proof-carrying output: append a verifiable provenance card to this result.
async function addProvenance() {
  const out = el('output');
  const raw = (out.dataset.raw || '').trim();
  if (!raw || !current || !window.PMProvenance) return;
  if (raw.includes('### 🔏 Provenance')) { if (el('shareMsg')) el('shareMsg').textContent = 'Provenance already added.'; return; }
  const inputs = [...el('inputForm').querySelectorAll('input, textarea')].map((f) => f.value).join('\n');
  const model = (el('model') && el('model').value) || (el('provider') && el('provider').value) || 'unknown';
  const evalScore = current.eval ? current.eval.score : null;
  try {
    const { markdown } = await window.PMProvenance.build({ skill: current.name, model, inputs, output: raw, evalScore });
    out.dataset.raw = raw + markdown;
    out.innerHTML = DOMPurify.sanitize(marked.parse(out.dataset.raw, { breaks: true }));
    if (el('shareMsg')) el('shareMsg').textContent = 'Provenance appended — copy/export now carries it.';
    if (window.pmTrack) pmTrack('provenance/' + current.name);
  } catch (_) { if (el('shareMsg')) el('shareMsg').textContent = "Couldn't build provenance."; }
}

function applyShareLink() {
  const params = new URLSearchParams(location.search);
  const name = params.get('skill');
  if (!name) return;
  const s = ALL_SKILLS.find((x) => x.name === name);
  if (!s) return;
  selectSkill(s);
  const packed = params.get('i');
  if (packed) {
    try {
      const values = JSON.parse(decodeURIComponent(escape(atob(packed))));
      const fields = [...el('inputForm').querySelectorAll('input, textarea')];
      fields.forEach((f, i) => { if (values[i] != null) f.value = values[i]; });
    } catch (_) { /* ignore malformed input payloads */ }
  }
  const rx = params.get('remix');
  if (rx && el('remixInput')) {
    try {
      el('remixInput').value = decodeURIComponent(escape(atob(rx)));
      updateRemixActive();
      if (el('remixBox')) el('remixBox').open = true;
    } catch (_) { /* ignore malformed remix payloads */ }
  }
}

// ---------- Gallery (tiles) ----------
// ── 🪄 Command bar: describe the task, get matched to a skill ────────────────
// Task-first entry: local token-overlap scoring over the catalog (no API call),
// live top-3 matches as you type, Enter opens the best one.
const CMD_EXAMPLES = [
  'a board update from my messy notes…', 'rank this backlog so I can defend it…',
  'a PRD for the referral feature…', 'prep me for the pricing negotiation…',
  'a postmortem for Friday’s outage…', 'tear down our biggest competitor…',
  'OKRs that aren’t a task list…', 'a launch plan for six weeks out…',
];
function initCmdBar() {
  const input = el('cmdInput'), results = el('cmdResults');
  if (!input) return;
  let exIdx = 0;
  const cycle = setInterval(() => {
    if (document.activeElement === input || input.value) return;
    exIdx = (exIdx + 1) % CMD_EXAMPLES.length;
    input.placeholder = 'Describe what you need to make — ' + CMD_EXAMPLES[exIdx];
  }, 2600);
  const tokens = (t) => (t.toLowerCase().match(/[a-z]{3,}/g) || []);
  // IDF over the catalog so rare, meaningful words ("postmortem") outvote common
  // ones ("board", "update") that appear in dozens of skills.
  const df = {};
  SKILLS.forEach((s) => new Set(tokens(s.title + ' ' + s.name + ' ' + s.description)).forEach((w) => { df[w] = (df[w] || 0) + 1; }));
  const idf = (w) => 1 / Math.log(3 + (df[w] || 0));
  function matches(q) {
    const qt = new Set(tokens(q));
    if (!qt.size) return [];
    return SKILLS.map((s) => {
      let score = 0;
      for (const w of new Set(tokens(s.description))) if (qt.has(w)) score += idf(w);
      for (const w of new Set(tokens(s.title))) if (qt.has(w)) score += idf(w) * 1.5;
      for (const w of s.name.split('-')) if (w.length >= 3 && qt.has(w)) score += idf(w) * 1.5;
      return { s, score };
    }).filter((x) => x.score > 0.4).sort((a, b) => b.score - a.score).slice(0, 3).map((x) => x.s);
  }
  function show(q) {
    const top = matches(q);
    if (!top.length) {
      results.hidden = !q.trim();
      results.innerHTML = q.trim() ? '<div class="cmd-none">Nothing close yet — keep typing, or <button class="link-btn" type="button" id="cmdBrowse">browse everything below</button>.</div>' : '';
      const br = el('cmdBrowse');
      if (br) br.onclick = () => { results.hidden = true; el('gallery').scrollIntoView({ behavior: 'smooth' }); };
      return;
    }
    results.hidden = false;
    results.innerHTML = top.map((s, i) =>
      `<button class="cmd-hit${i === 0 ? ' best' : ''}" type="button" data-name="${escapeHtml(s.name)}">
        <span class="cmd-hit-t">${i === 0 ? '⭐ ' : ''}${escapeHtml(s.title)}</span>
        <span class="cmd-hit-b">${escapeHtml(s.plugin)}${s.eval ? ' · ✅ ' + s.eval.score + '/5' : ''}</span>
        <span class="cmd-hit-d">${escapeHtml((s.summary || s.description).slice(0, 90))}</span>
      </button>`).join('');
    results.querySelectorAll('.cmd-hit').forEach((btn) => btn.addEventListener('click', () => {
      const s = SKILLS.find((x) => x.name === btn.dataset.name);
      if (!s) return;
      if (window.pmTrack) pmTrack('cmd/pick/' + s.name);
      results.hidden = true;
      selectSkill(s);
    }));
  }
  let deb;
  input.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => show(input.value), 140); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const best = results.querySelector('.cmd-hit');
      if (best) best.click();
    }
    if (e.key === 'Escape') { results.hidden = true; input.blur(); }
  });
  el('cmdGo').addEventListener('click', () => {
    const best = results.querySelector('.cmd-hit');
    if (best) best.click(); else show(input.value);
  });
  // Deep link: ?q=… pre-fills the command bar (used by the browser extension's
  // right-click "Browse the whole library…" on a text selection).
  try {
    const q = new URLSearchParams(location.search).get('q');
    if (q) { input.value = q; show(q); input.focus(); }
  } catch (_) { /* ignore */ }
}

function makeCard(s) {
  const meta = TIER_META[s.tier] || TIER_META.stable;
  const card = document.createElement('button');
  card.className = 'skill-card';
  const ident = skillIdentity(s);
  card.style.setProperty('--chue', ident.hue);
  card.innerHTML =
    `<div class="card-tags"><span class="card-bundle"></span><span class="card-eval"></span><span class="card-proof"></span><span class="card-tier"></span></div>` +
    `<h3 class="card-title"></h3><p class="card-summary"></p>` +
    `<span class="card-mono" aria-hidden="true">${ident.mono}</span>`;
  card.querySelector('.card-bundle').textContent = s.plugin;
  const proofEl = card.querySelector('.card-proof');
  const proof = feedbackBadge(s.name, true);
  if (proof) { proofEl.textContent = proof; proofEl.title = 'Real 👍/👎 ratings from people who ran this'; } else { proofEl.remove(); }
  const evalEl = card.querySelector('.card-eval');
  if (s.eval) {
    evalEl.textContent = evalBadgeText(s);
    evalEl.title = `Eval-scored ${s.eval.score}/5 across ${s.eval.runs} model runs`;
  } else {
    evalEl.remove();
  }
  const tierEl = card.querySelector('.card-tier');
  tierEl.textContent = `${meta.dot} ${meta.label}`;
  tierEl.classList.add(meta.cls);
  card.querySelector('.card-title').textContent = s.title;
  card.querySelector('.card-summary').textContent = s.summary || s.description;
  const fav = document.createElement('span');
  fav.className = 'card-fav' + (isFav(s.name) ? ' on' : '');
  fav.textContent = '⭐';
  fav.title = isFav(s.name) ? 'Unfavourite' : 'Favourite';
  fav.addEventListener('click', (e) => { e.stopPropagation(); toggleFav(s.name); });
  card.querySelector('.card-tags').appendChild(fav);
  // ⓘ the skill's own page (banner, quality checks, anti-patterns, examples) —
  // card click still runs the skill; this is the read-more path.
  const info = document.createElement('a');
  info.className = 'card-info';
  info.href = 'skill/' + s.name + '.html';
  info.textContent = 'ⓘ';
  info.title = 'Open the full skill page — triggers, quality checks, anti-patterns, examples';
  info.addEventListener('click', (e) => e.stopPropagation());
  card.querySelector('.card-tags').appendChild(info);
  card.addEventListener('click', () => selectSkill(s));
  return card;
}

// ── Skill identity (matches scripts/build-skill-pages.mjs exactly, so a card's
// colour and monogram are the same as its skill page's) ──────────────────────
function skillHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function skillRng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let _bundleIndex = null;
function skillIdentity(s) {
  if (!_bundleIndex) {
    const bundles = [...new Set(SKILLS.map((x) => x.plugin))].sort();
    _bundleIndex = Object.fromEntries(bundles.map((b, i) => [b, i]));
  }
  const r = skillRng(skillHash(s.name));
  const baseHue = ((_bundleIndex[s.plugin] || 0) * 0.618034 % 1) * 360;
  const hue = Math.round((baseHue + (r() * 40 - 20) + 360) % 360);
  const mono = s.title.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return { hue, mono };
}

function galleryHead(text) {
  const h = document.createElement('h4');
  h.className = 'gallery-head';
  h.textContent = text;
  return h;
}

// The 56 bundles grouped into a handful of friendly domains, so a first-time visitor browses
// ~10 calm categories instead of a wall of cards. Any bundle not listed falls into "Industries & More".
const DOMAINS = [
  { key: 'product', emoji: '🚀', label: 'Product', bundles: ['pm-essentials', 'pm-discovery', 'pm-planning', 'pm-delivery', 'pm-strategy', 'pm-advanced', 'pm-rituals'] },
  { key: 'marketing', emoji: '📣', label: 'Marketing & Growth', bundles: ['pm-gtm', 'pm-growth', 'pm-copy', 'pm-social', 'pm-creator', 'pm-pmm'] },
  { key: 'engineering', emoji: '💻', label: 'Engineering & AI', bundles: ['pm-engineering', 'pm-craft', 'pm-qa', 'pm-ai', 'pm-dataeng', 'pm-security'] },
  { key: 'data', emoji: '📊', label: 'Data & Analytics', bundles: ['pm-data', 'pm-analytics'] },
  { key: 'design', emoji: '🎨', label: 'Design & Content', bundles: ['pm-design', 'pm-figma', 'pm-uxwriting', 'pm-writers', 'pm-visuals'] },
  { key: 'customers', emoji: '🤝', label: 'Customers & Sales', bundles: ['pm-cs', 'pm-support', 'pm-sales', 'pm-recruiting'] },
  { key: 'finance', emoji: '💰', label: 'Finance, Ops & Business', bundles: ['pm-finance', 'pm-money', 'pm-calculators', 'pm-accounting', 'pm-operations', 'pm-business', 'pm-consulting', 'pm-founders'] },
  { key: 'legal', emoji: '⚖️', label: 'Legal & Compliance', bundles: ['pm-legal', 'pm-compliance'] },
  { key: 'career', emoji: '🧑', label: 'You & Career', bundles: ['pm-personal', 'pm-career', 'pm-jobsearch', 'pm-comms', 'pm-people', 'pm-hr', 'pm-lifeadmin'] },
  { key: 'industries', emoji: '🌍', label: 'Industries & More', bundles: ['pm-health', 'pm-research', 'pm-education', 'pm-nonprofit', 'pm-crisis', 'pm-localization', 'pm-realestate', 'pm-ecommerce', 'pm-documents', 'pm-devrel', 'pm-gov', 'pm-cross'] },
];
const DOMAIN_BY_BUNDLE = {};
DOMAINS.forEach((d) => d.bundles.forEach((b) => { DOMAIN_BY_BUNDLE[b] = d.key; }));
const domainOf = (plugin) => DOMAIN_BY_BUNDLE[plugin] || 'industries';
// A calm, broadly-useful starter set for the landing (filtered to those that actually exist).
const CURATED_START = ['brief-builder', 'prd-template', 'executive-update', 'meeting-notes', 'go-to-market', 'competitive-analysis', 'rice-prioritisation', 'okr-builder', 'resume', 'cover-letter', 'roadmap-narrative', 'incident-postmortem'];

// The first-time-visitor landing: favourites/recents, a curated "start here" set, and category
// chips — instead of dumping all skills at once.
function renderLanding() {
  const gallery = el('gallery');
  const find = (n) => SKILLS.find((s) => s.name === n);
  const frag = document.createDocumentFragment();

  const favList = favs.map(find).filter(Boolean);
  const recentList = recents.map(find).filter(Boolean).filter((s) => !isFav(s.name));
  if (favList.length) { frag.appendChild(galleryHead('⭐ Your favourites')); favList.forEach((s) => frag.appendChild(makeCard(s))); }
  if (recentList.length) { frag.appendChild(galleryHead('🕘 Recently used')); recentList.slice(0, 8).forEach((s) => frag.appendChild(makeCard(s))); }

  const starts = CURATED_START.map(find).filter(Boolean);
  frag.appendChild(galleryHead('✨ Start here — popular & broadly useful'));
  starts.forEach((s) => frag.appendChild(makeCard(s)));

  // "Most run" — real aggregate usage from the worker's public counter, not
  // curation. Appears only once there is genuine signal, so an empty counter
  // never renders an empty section. Loads after first paint; failure is silent.
  const mostRunSlot = document.createElement('div');
  // The slot must not be a grid cell itself: as one, it held the whole strip and
  // stretched the cards beside it to its height. Its heading and cards join the grid.
  mostRunSlot.style.display = 'contents';
  frag.appendChild(mostRunSlot);
  fetch('https://pm-skills-mcp.pm-claude-skills.workers.dev/stats/skills')
    .then((r) => r.json())
    .then((data) => {
      const rows = (data.skills || []).map((r) => ({ ...r, s: find(r.skill) }))
        .filter((r) => r.s && r.count >= 3).slice(0, 8);
      if (rows.length < 4) return; // not enough signal to be honest about
      const inner = document.createDocumentFragment();
      inner.appendChild(galleryHead('🔥 Most run — live counts across everyone'));
      rows.forEach((r) => inner.appendChild(makeCard(r.s)));
      mostRunSlot.appendChild(inner);
    })
    .catch(() => {});

  // Browse-by-category chips (full-width row).
  frag.appendChild(galleryHead('🗂️ Browse by category'));
  const chips = document.createElement('div');
  chips.className = 'domain-chips';
  DOMAINS.forEach((d) => {
    const count = SKILLS.filter((s) => domainOf(s.plugin) === d.key).length;
    if (!count) return;
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'domain-chip';
    c.innerHTML = `<span class="dc-emoji">${d.emoji}</span><span class="dc-label">${escapeHtml(d.label)}</span><span class="dc-count">${count}</span>`;
    c.addEventListener('click', () => { activeDomain = d.key; showAll = false; renderGallery(); el('controls').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    chips.appendChild(c);
  });
  frag.appendChild(chips);

  const more = document.createElement('button');
  more.type = 'button'; more.className = 'link-btn show-all-link';
  more.textContent = `Show all ${SKILLS.length} skills →`;
  more.addEventListener('click', () => { showAll = true; renderGallery(); });
  frag.appendChild(more);

  gallery.appendChild(frag);
  el('count').textContent = `${SKILLS.length} skills · ${DOMAINS.length} categories`;
}

function renderGallery(featuredNames, roleLabel) {
  const gallery = el('gallery');
  gallery.innerHTML = '';

  // Role-based starter pack: a curated, ordered set with a "show all" escape.
  if (featuredNames && featuredNames.length) {
    const list = featuredNames.map((n) => SKILLS.find((s) => s.name === n)).filter(Boolean);
    const banner = document.createElement('div');
    banner.className = 'starter-banner';
    // The persona's face, if this pack came from a role. The onboarding chips
    // only appear on a first visit, so without this the faces are effectively
    // never seen after day one.
    const rp = roleLabel ? PERSONAS.find((x) => x.name === roleLabel) : null;
    const face = rp && rp.id
      ? `<img class="starter-face" src="personas/${rp.id}.svg" alt="" width="32" height="32" loading="lazy" onerror="this.remove()">`
      : '';
    banner.innerHTML =
      `<span>${face}<strong>Your starter pack${roleLabel ? ' for ' + escapeHtml(roleLabel) : ''}</strong> — try these first.</span>` +
      `<button class="link-btn" type="button">Show all ${SKILLS.length} skills →</button>`;
    banner.querySelector('.link-btn').addEventListener('click', () => { showAll = true; renderGallery(); });
    gallery.appendChild(banner);
    el('count').textContent = `${list.length} starter skills`;
    const frag = document.createDocumentFragment();
    for (const s of list) frag.appendChild(makeCard(s));
    gallery.appendChild(frag);
    showHero(false);
    return;
  }

  const q = el('search').value.toLowerCase().trim();
  const bundle = el('pluginFilter').value;
  const tier = el('tierFilter').value;
  const evalOnly = el('evalFilter').checked;
  // An explicit search or dropdown filter overrides the category/landing browse mode.
  if (q || bundle || tier || evalOnly) { activeDomain = null; showAll = false; }
  const isDefault = !q && !bundle && !tier && !evalOnly;
  showHero(isDefault);

  // First-time landing: calm, curated, category-first — not 391 cards.
  if (isDefault && !activeDomain && !showAll) { renderLanding(); return; }

  const norm = (x) => x.toLowerCase().replace(/[-_]+/g, ' '); // so "red team" matches "red-team"
  const nq = norm(q);
  const matches = SKILLS.filter((s) => {
    if (activeDomain && domainOf(s.plugin) !== activeDomain) return false;
    if (bundle && s.plugin !== bundle) return false;
    if (tier && (s.tier || 'stable') !== tier) return false;
    if (evalOnly && !s.eval) return false;
    if (!q) return true;
    return norm(s.title + ' ' + s.description + ' ' + (s.descriptionZh || '') + ' ' + s.name).includes(nq) || pinyinScore(s.name, q) > 0;
  }).sort((a, b) => evalOnly ? (b.eval?.score || 0) - (a.eval?.score || 0) : 0);

  const frag = document.createDocumentFragment();

  // A back-to-start banner whenever we're in a drilled-in view (category or "show all").
  if ((activeDomain || showAll) && !q && !bundle && !tier && !evalOnly) {
    const dom = DOMAINS.find((d) => d.key === activeDomain);
    const banner = document.createElement('div');
    banner.className = 'starter-banner';
    banner.innerHTML =
      `<span><strong>${dom ? escapeHtml(dom.emoji + ' ' + dom.label) : 'All ' + SKILLS.length + ' skills'}</strong>${dom ? ' — ' + matches.length + ' skills' : ''}</span>` +
      `<button class="link-btn" type="button">← Back to categories</button>`;
    banner.querySelector('.link-btn').addEventListener('click', () => { activeDomain = null; showAll = false; renderGallery(); });
    frag.appendChild(banner);
  }

  el('count').textContent = `${matches.length} skill${matches.length === 1 ? '' : 's'}`;

  if (!matches.length) {
    gallery.innerHTML = '<p class="empty-msg"><img src="simo/sleep.svg" width="88" height="88" alt="" /><br />Simo looked twice. No skills match your search.</p>';
    return;
  }

  // Inside a category (no search), group by bundle so it reads as sub-sections.
  if (activeDomain && !q) {
    const byBundle = {};
    for (const s of matches) (byBundle[s.plugin] = byBundle[s.plugin] || []).push(s);
    Object.keys(byBundle).sort().forEach((b) => {
      frag.appendChild(galleryHead(b));
      byBundle[b].forEach((s) => frag.appendChild(makeCard(s)));
    });
    gallery.appendChild(frag);
    return;
  }

  for (const s of matches) frag.appendChild(makeCard(s));
  gallery.appendChild(frag);
}

// Render a pre-generated sample into the output area — no key, no API call.
function showSample(s) {
  const x = SAMPLES[s.name];
  if (!x) return;
  el('outputWrap').hidden = false;
  el('compareGrid').hidden = true;
  el('compareGrid').innerHTML = '';
  const out = el('output');
  out.hidden = false;
  out.dataset.raw = x.output; // copy / download / Save-to-Brain operate on the real text
  const banner = `<div class="sample-banner">📄 <strong>Sample output</strong> — pre-generated for the example input below. Fill the form and hit <strong>${escapeHtml(runLabel())}</strong> to make your own.<br /><span class="sample-input">Example input: ${escapeHtml((x.input || '').slice(0, 220))}${(x.input || '').length > 220 ? '…' : ''}</span></div>`;
  out.innerHTML = banner + DOMPurify.sanitize(marked.parse(x.output));
  if (window.PMDiagrams) PMDiagrams.enhance(out, s.name);
  if (window.PMCharts) PMCharts.enhance(out, s.name);
  if (window.PMArtifacts) PMArtifacts.enhance(out);
  setStatus(`📄 Showing a pre-generated sample${x.source ? ' (' + x.source + ')' : ''} — no key used.`);
  el('outputWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showGallery() {
  current = null;
  el('runner').hidden = true;
  el('gallery').hidden = false;
  el('controls').hidden = false;
  renderGallery(); // refresh favourites/recents + hero state
  window.scrollTo({ top: 0 });
}

// ---------- Select & build form ----------
// 🔥 Trending strip — real usage from GoatCounter (web/trending.json, refreshed by a
// scheduled Action). Stays hidden until there's enough signal, so it's never empty/sad.
async function loadTrending() {
  let data;
  try { data = await (await fetch('trending.json', { cache: 'no-store' })).json(); } catch (_) { return; }
  const items = ((data && data.skills) || []).map((t) => SKILLS.find((s) => s.name === t.name)).filter(Boolean).slice(0, 6);
  if (items.length < 3) return; // not enough signal yet
  const box = el('trending');
  if (!box) return;
  box.innerHTML = '<span class="trend-lead">🔥 Trending this week</span>' +
    items.map((s) => `<button class="trend-chip" data-n="${s.name}" title="${escapeHtml(s.description)}">${escapeHtml(s.title)}</button>`).join('');
  box.hidden = false;
  box.querySelectorAll('.trend-chip').forEach((b) => b.addEventListener('click', () => {
    const t = SKILLS.find((s) => s.name === b.dataset.n);
    if (t) { if (window.pmTrack) pmTrack('trending/' + t.name); selectSkill(t); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  }));
}

function renderRelated(s) {
  const box = el('skillRelated');
  if (!box) return;
  const find = (n) => SKILLS.find((x) => x.name === n);
  const parts = [];
  if (s.readsFirst) {
    const f = find(s.readsFirst);
    if (f) parts.push(`<span class="rel-lead">Start with</span><button class="rel-chip rel-first" data-n="${f.name}" title="${escapeHtml(f.description)}">${escapeHtml(f.title)}</button>`);
  }
  const rel = (s.related || []).filter((n) => n !== s.readsFirst).map(find).filter(Boolean);
  if (rel.length) {
    parts.push(`<span class="rel-lead">Related</span>` + rel.map((r) => `<button class="rel-chip" data-n="${r.name}" title="${escapeHtml(r.description)}">${escapeHtml(r.title)}</button>`).join(''));
  }
  if (!parts.length) { box.hidden = true; return; }
  box.innerHTML = parts.join('');
  box.hidden = false;
  box.querySelectorAll('.rel-chip').forEach((btn) =>
    btn.addEventListener('click', () => {
      const t = find(btn.dataset.n);
      if (t) { selectSkill(t); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    }));
}

// Vision skills accept image attachments (whiteboard photos, competitor screenshots,
// slide photos, chart images) sent as content blocks to providers that support them.
const VISION_SKILLS = new Set(['whiteboard-to-spec', 'screenshot-teardown', 'deck-autopsy', 'chart-data-extractor']);
let attachedImages = []; // [{media_type, data(base64)}]

function renderVisionAttach(s) {
  let box = el('visionAttach');
  attachedImages = [];
  if (!VISION_SKILLS.has(s.name)) { if (box) box.remove(); return; }
  if (!box) {
    box = document.createElement('div');
    box.id = 'visionAttach';
    box.style.cssText = 'border:1px dashed var(--accent);border-radius:12px;padding:10px 14px;margin:10px 0;font-size:13px;';
    el('inputForm').insertAdjacentElement('beforebegin', box);
  }
  box.innerHTML = '<strong>📷 Attach image(s)</strong> — this skill reads pictures (up to 5, ~4&nbsp;MB each). ' +
    '<input type="file" id="visionFiles" accept="image/png,image/jpeg,image/webp,image/gif" multiple style="display:block;margin-top:8px" />' +
    '<div id="visionPreviews" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"></div>' +
    '<div class="copy-msg" id="visionMsg"></div>';
  el('visionFiles').addEventListener('change', (e) => {
    const files = [...e.target.files].slice(0, 5);
    attachedImages = [];
    el('visionPreviews').innerHTML = '';
    files.forEach((file) => {
      if (file.size > 4.5 * 1024 * 1024) { el('visionMsg').textContent = `${file.name} is too large (>4.5 MB) — resize it first.`; return; }
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || '');
        const m = url.match(/^data:([^;]+);base64,(.*)$/s);
        if (!m) return;
        attachedImages.push({ media_type: m[1], data: m[2] });
        const img = document.createElement('img');
        img.src = url;
        img.style.cssText = 'height:56px;border-radius:8px;border:1px solid var(--border)';
        el('visionPreviews').appendChild(img);
        el('visionMsg').textContent = `${attachedImages.length} image(s) attached — sent only to your chosen provider.`;
      };
      reader.readAsDataURL(file);
    });
  });
}

// Pull the skill bodies in after first paint and merge them into the records
// the gallery is already holding. Anything that needs `instructions` awaits
// this; it resolves immediately once done, so the cost is paid at most once.
// Pinyin search: "zb" or "zhoubao" finds 中文周报 (index: zh-pinyin.json, built by scripts/build-zh-pinyin.mjs).
let PINYIN = {};
fetch('zh-pinyin.json').then((r) => r.json()).then((j) => { PINYIN = j.skills || {}; }).catch(() => {});
function pinyinScore(name, query) {
  const e = PINYIN[name]; const q = String(query).toLowerCase().replace(/[\s']+/g, '');
  if (!e || q.length < 2 || !/^[a-z]+$/.test(q)) return 0;
  let best = 0;
  e.full.forEach((full, i) => {
    const ini = e.initials[i] || '';
    if (full === q || ini === q) best = Math.max(best, 6);
    else if (full.startsWith(q) || ini.startsWith(q)) best = Math.max(best, 4);
    else if ((q.length >= 4 && full.includes(q)) || (q.length <= 4 && ini.includes(q))) best = Math.max(best, 2.5);
  });
  return best;
}
// One bundle's skill bodies, fetched when one of its skills is opened or run.
// skills-body/<bundle>.json is built at deploy by web/build-skills.mjs; when it is
// missing (a local checkout), fall back to the whole skills.json.
const BUNDLE_BODIES = new Map();
function ensureBody(s) {
  if (!s || s.instructions) return Promise.resolve(true);
  const plugin = s.plugin || 'other';
  if (!BUNDLE_BODIES.has(plugin)) {
    BUNDLE_BODIES.set(plugin, fetch(`skills-body/${encodeURIComponent(plugin)}.json`)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((bodies) => {
        for (const x of ALL_SKILLS) if ((x.plugin || 'other') === plugin && bodies[x.name]) x.instructions = bodies[x.name];
        return true;
      })
      .catch(() => { BUNDLE_BODIES.delete(plugin); return hydrateBodies(); }));
  }
  return BUNDLE_BODIES.get(plugin).then(() => (s.instructions ? true : hydrateBodies()));
}
let BODIES = null;
function hydrateBodies() {
  if (BODIES) return BODIES;
  // Every bundle's bodies, a few requests at a time. Each file is cached on its
  // own, so a release that changes ten bundles re-downloads ten small files.
  const plugins = [...new Set(ALL_SKILLS.map((x) => x.plugin || 'other'))].filter((p) => !BUNDLE_BODIES.has(p));
  const one = (plugin) => fetch(`skills-body/${encodeURIComponent(plugin)}.json`)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((bodies) => { for (const x of ALL_SKILLS) if ((x.plugin || 'other') === plugin && bodies[x.name]) x.instructions = bodies[x.name]; });
  const workers = Array.from({ length: 6 }, async () => { while (plugins.length) await one(plugins.shift()); });
  BODIES = Promise.all(workers)
    .then(() => true)
    // A bare checkout has no skills-body/: fall back to the single file.
    .catch(() => fetch('skills.json').then((r) => r.json()).then((data) => {
      const byName = new Map(data.skills.map((x) => [x.name, x]));
      for (const s of ALL_SKILLS) {
        const full = byName.get(s.name);
        if (full && full.instructions) s.instructions = full.instructions;
      }
      return true;
    }))
    .catch(() => false); // search and run degrade rather than break
  return BODIES;
}

// A retired skill still opens from a direct link, but it says so and points at
// its successor. See docs/DEPRECATION.md.
function renderDeprecation(s) {
  let box = el('skillDeprecated');
  if (!box) {
    const desc = el('skillDesc');
    if (!desc || !desc.parentNode) return;
    box = document.createElement('div');
    box.id = 'skillDeprecated';
    box.className = 'deprecated-note';
    desc.parentNode.insertBefore(box, desc.nextSibling);
  }
  if (!s.deprecated) { box.hidden = true; box.innerHTML = ''; return; }
  const heir = s.supersededBy && ALL_SKILLS.find((x) => x.name === s.supersededBy);
  box.innerHTML = '🪦 <strong>Retired</strong> on ' + escapeHtml(String(s.deprecated)) + '. '
    + (heir
      ? 'Use <a href="?skill=' + encodeURIComponent(heir.name) + '">' + escapeHtml(heir.title) + '</a> instead.'
      : 'It still runs, but it is no longer maintained.');
  box.hidden = false;
}

function selectSkill(s) {
  current = s;
  try {
    COACH.on = !!(el('coachToggle') && el('coachToggle').checked);
    // The coach parses Quality Checks out of the body; re-run once it arrives.
    if (s.instructions) coachInit(s);
    else ensureBody(s).then(() => { if (current === s) { try { coachInit(s); } catch (_) {} } });
  } catch (_) {}
  renderVisionAttach(s);
  recordRecent(s.name);
  // Reset any remix from a previously-open skill (a shared remix link re-applies it after this).
  if (el('remixInput')) { el('remixInput').value = ''; updateRemixActive(); if (el('remixMsg')) el('remixMsg').textContent = ''; }
  showHero(false);
  el('gallery').hidden = true;
  el('controls').hidden = true;
  el('runner').hidden = false;
  el('skillBundle').textContent = s.plugin;
  const meta = TIER_META[s.tier] || TIER_META.stable;
  const tierTag = el('skillTier');
  tierTag.textContent = `${meta.dot} ${meta.label}`;
  tierTag.className = 'tier-tag ' + meta.cls;
  const evalTag = el('skillEval');
  if (s.eval) {
    evalTag.textContent = `✅ Eval-scored ${s.eval.score}/5`;
    evalTag.title = `Scored ${s.eval.score}/5 by an LLM judge across ${s.eval.runs} model runs`;
    evalTag.hidden = false;
  } else {
    evalTag.hidden = true;
  }
  const fbTag = el('skillFeedback');
  if (fbTag) {
    const badge = feedbackBadge(s.name);
    fbTag.textContent = badge;
    fbTag.hidden = !badge;
  }
  el('skillTitle').textContent = s.title;
  showOverlayNote(s);
  el('skillDesc').textContent = s.description;
  renderDeprecation(s);
  const srcEl = el('skillSource');
  if (s.source) {
    srcEl.innerHTML = `📚 Based on ${escapeHtml(s.source).replace(/\*(.+?)\*/g, '<em>$1</em>')}`;
    srcEl.hidden = false;
  } else {
    srcEl.hidden = true;
  }
  renderRelated(s);
  el('elsewhere').open = false;
  el('copyMsg').textContent = '';
  el('shareMsg').textContent = '';
  // Reset critique mode for the newly-selected skill.
  el('critiqueToggle').checked = false;
  el('critiqueWrap').hidden = true;
  el('critiqueInput').value = '';
  el('inputForm').hidden = false;
  el('compareToggle').closest('.compare-toggle').style.display = '';
  el('modelsToggle').checked = false;
  el('runBtn').textContent = runLabel();
  // Surface a pre-generated sample for this skill (zero setup, no key) if we have one.
  const sampleBtn = el('sampleBtn');
  if (sampleBtn) {
    const has = !!SAMPLES[s.name];
    sampleBtn.hidden = !has;
    sampleBtn.onclick = has ? () => showSample(s) : null;
  }
  el('outputWrap').hidden = true;
  el('output').innerHTML = '';
  el('output').hidden = false;
  el('compareGrid').hidden = true;
  el('compareGrid').innerHTML = '';
  setStatus('');
  window.scrollTo({ top: 0 });

  const form = el('inputForm');
  form.innerHTML = '';
  if (!s.inputs.length) {
    form.appendChild(makeField({ label: 'Your input / context', hint: 'Describe what you need. This skill did not declare structured inputs.', long: true }, 0));
  } else {
    s.inputs.forEach((inp, i) => form.appendChild(makeField(inp, i)));
  }
}

function makeField(inp, i) {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  const id = 'f_' + i;
  const opt = inp.optional ? ' <span class="opt">(optional)</span>' : '';
  const hint = inp.hint ? ` <span class="hint">— ${escapeHtml(inp.hint)}</span>` : '';
  wrap.innerHTML = `<label for="${id}">${escapeHtml(inp.label)}${opt}${hint}</label>`;
  const input = inp.long ? document.createElement('textarea') : document.createElement('input');
  input.id = id;
  input.dataset.label = inp.label;
  input.dataset.optional = inp.optional ? '1' : '';
  wrap.appendChild(input);
  return wrap;
}

// Stream one completion from the API into a target node. Returns the full text.
async function streamCompletion({ key, model, system, userMessage, node, signal, images }) {
  const acc = await PMProviders.stream({
    key, model, system, userMessage, signal, images,
    onDelta: (a) => { renderMarkdown(node, a, true); coachTick(a); },
    onProgress: (r) => setStatus(`⬇ Loading the in-browser model (one-time download)… ${Math.round((r.progress || 0) * 100)}%`),
  });
  renderMarkdown(node, acc, false);
  coachTick(acc, true);
  return acc;
}

// ── Explain-as-you-go coach: maps the streaming output onto the skill's own
// Quality Checks in real time. Deliberately heuristic (keyword co-occurrence),
// and labeled as such — it teaches what the skill demands, it does not grade.
let COACH = { items: [], on: false, lastLen: 0 };
function coachInit(skill) {
  const box = document.getElementById('coachBox');
  if (!box) return;
  const body = skill.instructions || '';
  const m = body.match(/##\s*Quality Checks[^\n]*\n([\s\S]*?)(?=\n##\s|$)/i);
  const items = m ? [...m[1].matchAll(/^[-*]\s*(?:\[[ x]\]\s*)?(.+)$/gm)].map((x) => x[1].trim()).filter((t) => t.length > 8).slice(0, 10) : [];
  COACH.items = items.map((t) => {
    const words = t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/)
      .filter((w) => w.length > 4 && !['every', 'their', 'should', 'which', 'section', 'output', 'includes', 'include', 'without', 'against'].includes(w));
    return { text: t, keys: [...new Set(words)].slice(0, 6), hit: false };
  });
  COACH.lastLen = 0;
  box.hidden = !COACH.on || !COACH.items.length;
  coachRender('');
}
function coachRender(acc) {
  const box = document.getElementById('coachBox');
  if (!box || box.hidden) return;
  const low = acc.toLowerCase();
  for (const it of COACH.items) if (!it.hit && it.keys.length && it.keys.filter((k) => low.includes(k)).length >= Math.min(2, it.keys.length)) it.hit = true;
  const done = COACH.items.filter((i) => i.hit).length;
  box.innerHTML = '<div style="font-size:11px;color:var(--muted);margin-bottom:6px">🎓 COACH — what this skill demands (heuristic guide, not a grade) · ' + done + '/' + COACH.items.length + '</div>' +
    COACH.items.map((i) => '<div style="font-size:12px;padding:3px 0;color:' + (i.hit ? 'var(--accent)' : 'var(--muted)') + '">' + (i.hit ? '✓ ' : '○ ') + i.text.replace(/</g, '&lt;').slice(0, 110) + '</div>').join('');
}
function coachTick(acc, final) {
  if (!COACH.on || !COACH.items.length) return;
  if (!final && acc.length - COACH.lastLen < 400) return;   // throttle
  COACH.lastLen = acc.length;
  coachRender(acc);
}

// Translate the already-generated output into the language picked in the 🌐 selector —
// no need to re-run the whole skill. Cheaper, faster, and keeps the structure.
async function translateOutput() {
  const out = el('output');
  const md = (out && out.dataset.raw || '').trim();
  if (!md) return setStatus('Run a skill first, then translate the result.', true);
  const langSel = el('outputLang');
  const lang = langSel ? langSel.value : '';
  if (!lang) return setStatus('Pick a language in the 🌐 selector first (English is selected — nothing to translate to).', true);
  const langLabel = langSel.selectedOptions[0] ? langSel.selectedOptions[0].textContent.trim() : lang;
  const key = el('apiKey').value.trim();
  if (!key && !P().local) { flagMissingKey(); return setStatus(`👆 Add your ${P().name} key (or pick In-browser) to translate.`, true); }

  if (window.pmTrack) pmTrack('translate/' + lang);
  el('translateBtn').disabled = true;
  setStatus(`🌐 Translating into ${langLabel}…`);
  controller = new AbortController();
  const system = `You are a professional translator. Translate the user's document into ${lang}. Preserve the markdown structure (headings, tables, lists, emphasis) exactly. Translate all prose, headings, and labels. Keep code, identifiers, URLs, and proper nouns unchanged. Use natural, professional ${lang} — meaning over word-for-word.`;
  try {
    const model = el('model').value;
    const acc = await streamCompletion({ key, model, system, userMessage: md, node: out, signal: controller.signal });
    out.dataset.raw = acc;
    // RTL scripts render right-to-left.
    const rtl = langSel.selectedOptions[0] && langSel.selectedOptions[0].dataset.rtl;
    out.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    setStatus(`🌐 Translated into ${langLabel}.`);
  } catch (e) {
    setStatus(e.name === 'AbortError' ? 'Stopped.' : (e.message || 'Translation failed.'), true);
  } finally {
    el('translateBtn').disabled = false;
    controller = null;
  }
}

// Ask the model for the single best-fit diagram/chart for the current output, then append + render it.
async function visualizeOutput() {
  const out = el('output');
  const md = (out && out.dataset.raw || '').trim();
  if (!md) return setStatus('Run a skill first, then add a visual.', true);
  const key = el('apiKey').value.trim();
  if (!key && !P().local) { flagMissingKey(); return setStatus(`👆 Add your ${P().name} key (or pick In-browser) to visualize.`, true); }
  if (/```(mermaid|chart)/.test(md)) return setStatus('This result already has a diagram/chart.', true);
  if (window.pmTrack) pmTrack('visualize/' + (current ? current.name : ''));
  el('visualizeBtn').disabled = true;
  setStatus('✨ Creating the best-fit visual…');
  controller = new AbortController();
  const system = `You turn a document into ONE visual that adds the most insight. Read it and output a SINGLE fenced code block — nothing else, no preamble.
- For a process, flow, structure, architecture, sequence, hierarchy, or timeline → a \`\`\`mermaid block (flowchart / sequenceDiagram / gantt / mindmap / erDiagram — pick what fits). Keep labels short and the syntax valid.
- For numeric data, metrics, comparisons, trends, or breakdowns → a \`\`\`chart block containing valid JSON: {"type":"bar|line|area|pie|doughnut","title":"...","labels":[...],"series":[{"name":"...","data":[numbers]}]}. data length must equal labels length; numbers only.
Use ONLY data/steps present in the document — do not invent. If it genuinely cannot be visualized, output exactly: NONE`;
  try {
    const model = el('model').value;
    const tmp = document.createElement('div'); // throwaway stream target; we only want the text
    const acc = await streamCompletion({ key, model, system, userMessage: md, node: tmp, signal: controller.signal });
    const m = acc.match(/```(?:mermaid|chart)[\s\S]*?```/);
    if (!m) { setStatus('Couldn’t find a good visual for this result — try a more structured output.', true); return; }
    out.dataset.raw = md + '\n\n' + m[0];
    renderMarkdown(out, out.dataset.raw, false); // re-render → PMDiagrams / PMCharts enhance it
    saveRun(out.dataset.raw);
    setStatus('✨ Added a visual — export it as PNG from the diagram/chart, or Save as image.');
  } catch (e) {
    setStatus(e.name === 'AbortError' ? 'Stopped.' : (e.message || 'Visualize failed.'), true);
  } finally {
    el('visualizeBtn').disabled = false;
    controller = null;
  }
}

const SKILL_SUFFIX =
  '\n\n---\nThe user has provided their inputs below. Execute this skill now and produce the complete output. Do not ask follow-up questions — work with what is given and note any reasonable assumptions.';

// ---------- Run ----------
async function run() {
  await ensureBody(current); // the skill body is the system prompt
  const key = el('apiKey').value.trim();
  const localModel = !!P().local; // in-browser model needs no key
  if (!key && !localModel) { flagMissingKey(); return setStatus(`👆 Paste your ${P().name} API key (top-right) to run — or pick "In-browser (no key)".`, true); }
  if (!current) return;
  const ab = await abInstructions(current);
  const ov = overlayFor(current.name);
  const instr = ab.text + (ov ? `\n\n## Local rules: ${ov.place}\nThe user is in ${ov.place}. Apply these local rules over general statements in the skill; they are a ${ov.status} summary last checked ${ov.checked}, so tell the user to confirm anything decisive with the sources: ${ov.sources.join(', ')}.\n\n${ov.body}` : '');
  CURRENT_ARM = ab.arm;
  if (window.pmTrack) pmTrack('run/' + current.name);
  if (window.pmUsage) pmUsage(current.name);

  const ctx = getContext();
  const brain = (window.PMBrain && PMBrain.isEnabled()) ? PMBrain.recallBlock() : '';
  const ctxBlock =
    (ctx ? `\n\n## About the user and their context (apply this throughout — match their product, audience, and voice)\n${ctx}` : '') +
    (brain ? `\n\n${brain}` : '');
  lastRunUsedBrain = !!brain;
  const model = el('model').value;
  const critique = el('critiqueToggle').checked;

  let userMessage, system, plainSystem = '', compare = false, compareModels = false;
  if (critique) {
    const draft = el('critiqueInput').value.trim();
    if (!draft) return setStatus('Paste a draft to grade first.', true);
    userMessage = draft;
    system = `You are a senior reviewer. Grade the user's existing artifact against the standard a top "${current.title}" should meet${current.source ? `, grounded in the framework it follows (${current.source.replace(/\*/g, '')})` : ''}. Do NOT rewrite it from scratch — improve THEIR draft.

Return, in this order:
1. **Score** — rate 1–5 on **structure, completeness, usefulness, grounding**, one line each with why.
2. **Top gaps** — the most important specific, actionable problems, ranked.
3. **Redline** — concrete edits and additions to fix the biggest gaps (quote what to change).

Use the following skill as the rubric for what "good" looks like:
${instr}${ctxBlock}`;
  } else {
    const fields = [...el('inputForm').querySelectorAll('input, textarea')];
    const missing = fields.filter((f) => !f.dataset.optional && !f.value.trim());
    if (missing.length) return setStatus(`Fill in: ${missing.map((f) => f.dataset.label).join(', ')}`, true);
    userMessage = buildUserMessage(fields);
    system = instr + SKILL_SUFFIX + ctxBlock;
    if (window.PMArtifacts) system += PMArtifacts.promptFor(current.name); // living artifact block, where the skill has a renderer
    plainSystem = ctx ? ctxBlock.trim() : '';
    compareModels = el('modelsToggle').checked;
    compare = !compareModels && el('compareToggle').checked;
  }

  // Output language: the frameworks are language-agnostic, so we just ask the model to
  // localize the whole response. Applied to the plain side too, for a fair compare.
  const outLang = el('outputLang') ? el('outputLang').value : '';
  if (outLang) {
    const langInstr = `\n\n## Output language\nWrite your ENTIRE response in ${outLang}. Translate all headings, labels, and prose. Keep code, identifiers, URLs, and proper nouns unchanged. Use natural, professional ${outLang}.` + await glossaryBlock(outLang);
    system += langInstr;
    plainSystem = plainSystem ? plainSystem + langInstr : langInstr.trim();
  }
  // Easy Read: plain language, same facts (web/easy-read.js).
  if (window.PMEasyRead && PMEasyRead.on()) { const er = PMEasyRead.instruction(); system += er; plainSystem = plainSystem ? plainSystem + er : er.trim(); }
  // Teach mode: coach the user through the method instead of writing it (web/teach-mode.js).
  if (window.PMTeachMode && PMTeachMode.on()) system += PMTeachMode.instruction();
  // Learn from outcomes: this user's own ledger results for this skill (web/outcome-memory.js).
  if (window.PMOutcomeMemory) system += PMOutcomeMemory.instruction(current.name);
  // Remix: layer the user's custom instructions on top of the skill (and the plain side).
  const remix = el('remixInput') ? el('remixInput').value.trim() : '';
  if (remix) {
    const remixInstr = `\n\n## User remix — apply on top of everything above\n${remix}`;
    system += remixInstr;
    plainSystem = plainSystem ? plainSystem + remixInstr : remixInstr.trim();
    if (window.pmTrack) pmTrack('remix/' + current.name);
  }

  // RTL scripts (Arabic, Urdu…) render right-to-left.
  const rtlOpt = el('outputLang') && el('outputLang').selectedOptions[0];
  const dir = rtlOpt && rtlOpt.dataset.rtl ? 'rtl' : 'ltr';
  el('output').dir = dir;
  el('compareGrid').dir = dir;

  el('outputWrap').hidden = false;
  el('runBtn').disabled = true;
  el('stopBtn').hidden = false;
  if (lastRunUsedBrain) setStatus('🧠 Grounding this run in your brain…');
  showRunFlow(true, (current && current.title) || 'Skill', lastRunUsedBrain);
  controller = new AbortController();

  // Single → #output. Compare-plain → 2 panes. Compare-models → one pane per model.
  const out = el('output');
  const grid = el('compareGrid');
  const MODELS = P().models; // the active provider's models (for compare-models)
  let withNode, plainNode;
  if (compareModels) {
    out.hidden = true; grid.hidden = false;
    grid.innerHTML = MODELS.map((m, i) =>
      `<div class="compare-pane"><div class="compare-label">🤖 ${m[1]}</div><article class="output markdown" id="paneM${i}"></article></div>`).join('');
  } else if (compare) {
    out.hidden = true;
    grid.hidden = false;
    grid.innerHTML =
      '<div class="compare-pane"><div class="compare-label">✨ With the skill</div><article class="output markdown" id="paneWith"></article></div>' +
      '<div class="compare-pane"><div class="compare-label">📄 Plain prompt (no skill)</div><article class="output markdown" id="panePlain"></article></div>';
    withNode = el('paneWith');
    plainNode = el('panePlain');
  } else {
    grid.hidden = true;
    out.hidden = false;
    out.innerHTML = '';
    out.dataset.raw = '';
  }

  let acc = '';
  try {
    setStatus(compareModels ? 'Running all 3 models…' : compare ? 'Running both…' : 'Running…');
    if (compareModels) {
      const outs = await Promise.all(MODELS.map((m, i) =>
        streamCompletion({ key, model: m[0], system, userMessage, node: el('paneM' + i), signal: controller.signal })));
      acc = outs[1] || outs[0]; // Sonnet pane for copy/download
    } else if (compare) {
      // Plain = the same inputs with no skill system prompt.
      [acc] = await Promise.all([
        streamCompletion({ key, model, system, userMessage, node: withNode, signal: controller.signal }),
        streamCompletion({ key, model, system: plainSystem, userMessage, node: plainNode, signal: controller.signal }),
      ]);
    } else {
      const images = (current && VISION_SKILLS.has(current.name) && attachedImages.length) ? attachedImages.slice(0, 5) : undefined;
      if (images) userMessage = `[${images.length} image(s) attached — treat them as the primary input]\n\n` + userMessage;
      acc = await streamCompletion({ key, model, system, userMessage, node: out, signal: controller.signal, images });
    }
    out.dataset.raw = acc; // copy/download use the skill output, in either mode
    saveRun(acc);
    setStatus('Done.');
    try { confettiBurst(); } catch (_) {}
    showFeedback();
  } catch (e) {
    if (e.name === 'AbortError') {
      setStatus('Stopped.');
    } else {
      setStatus(e.message || 'Request failed.', true);
    }
  } finally {
    el('runBtn').disabled = false;
    el('stopBtn').hidden = true;
    showRunFlow(false);
    controller = null;
  }
}

// ── Glossary packs (web/glossaries/): official terms for the output language ──
let GLOSS_INDEX = null;
const GLOSS_CACHE = {};
async function glossaryBlock(language) {
  if (!language) return '';
  if (!GLOSS_INDEX) GLOSS_INDEX = await fetch('glossaries/index.json').then((r) => (r.ok ? r.json() : { glossaries: {} })).then((j) => j.glossaries || {}).catch(() => ({}));
  const meta = GLOSS_INDEX[language]; if (!meta) return '';
  const g = GLOSS_CACHE[meta.code] || (GLOSS_CACHE[meta.code] = await fetch('glossaries/' + meta.code + '.json').then((r) => r.json()).catch(() => null));
  if (!g) return '';
  let place = ''; try { place = (localStorage.getItem(PLACE_KEY) || '').split('-')[0]; } catch (e) {}
  const regions = Object.keys(g.regions || {}).filter((r) => !place || !g.regions[place] || r === place);
  const lines = g.terms.slice(0, 200).map((t) => `- ${t.en}: ${regions.filter((r) => t[r]).map((r) => (regions.length > 1 ? `${t[r]} (${g.regions[r]})` : t[r])).join(' / ')}`);
  return `\n\n## Official terms (${language}${regions.length === 1 ? `, ${g.regions[regions[0]]}` : ''})\nWhere these concepts come up, use these terms, the ones local offices and forms use${regions.length > 1 ? ' (pick the region that fits the user)' : ''}:\n${lines.join('\n')}`;
}

// ── Jurisdiction overlays (overlays/, web/overlays.json) ─────────────────────
// "Where are you?": when the skill has an overlay for that place, its local rules
// (laws, deadlines, agencies) are added to the skill when it runs, and the page
// says so, including whether a local reviewer has checked it.
let OVERLAYS = {};
const PLACE_KEY = 'pm-place';
const overlayFor = (name) => { let p = ''; try { p = localStorage.getItem(PLACE_KEY) || ''; } catch (e) {} return (p && OVERLAYS[name] && OVERLAYS[name][p]) || null; };
function showOverlayNote(s) {
  const note = el('overlayNote'); if (!note || !s) return;
  const o = overlayFor(s.name), all = OVERLAYS[s.name] ? Object.values(OVERLAYS[s.name]).map((x) => x.place) : [];
  note.hidden = !o && !all.length;
  note.textContent = o ? `📍 Local rules for ${o.place} are included (${o.status === 'reviewed' ? 'checked by a local reviewer' : 'draft, not yet checked by a local reviewer'}; last checked ${o.checked}${o.stale ? ', may be out of date' : ''}).`
    : all.length ? `📍 Local rules available for: ${all.join(', ')}. Pick your place with 📍 below.` : '';
}
fetch('overlays.json').then((r) => (r.ok ? r.json() : { overlays: {} })).then((j) => {
  OVERLAYS = j.overlays || {};
  const sel = el('place'); if (!sel) return;
  const places = {};
  for (const o of Object.values(OVERLAYS)) for (const [code, v] of Object.entries(o)) places[code] = v.place;
  Object.entries(places).sort((a, b) => a[1].localeCompare(b[1])).forEach(([code, place]) => { const opt = document.createElement('option'); opt.value = code; opt.textContent = place; sel.appendChild(opt); });
  try { sel.value = localStorage.getItem(PLACE_KEY) || ''; } catch (e) {}
  sel.addEventListener('change', () => { try { localStorage.setItem(PLACE_KEY, sel.value); } catch (e) {} showOverlayNote(current); });
  showOverlayNote(current);
}).catch(() => {});

// ── Live A/B tests of skill versions (data/ab-tests.json, scripts/ab-decide.mjs) ──
// A tested skill is served as version A (the current skill) or B (a challenger)
// to each browser, at random and then sticky; its 👍/👎 is tagged @a or @b so
// the two versions are compared on real ratings. No test → no change.
let AB_TESTS = null;
const AB_CACHE = {};
function abTests() {
  if (!AB_TESTS) AB_TESTS = fetch('ab/tests.json').then((r) => (r.ok ? r.json() : { tests: [] })).then((j) => new Set((j.tests || []).map((t) => t.skill))).catch(() => new Set());
  return AB_TESTS;
}
function abArm(name) {
  const k = 'pm-ab-' + name;
  try { let a = localStorage.getItem(k); if (a !== 'a' && a !== 'b') { a = Math.random() < 0.5 ? 'a' : 'b'; localStorage.setItem(k, a); } return a; }
  catch (e) { return 'a'; }
}
// The instructions this browser runs for the skill, and its arm when tested.
async function abInstructions(skill) {
  const tests = await abTests();
  if (!tests.has(skill.name)) return { text: skill.instructions, arm: null };
  const arm = abArm(skill.name);
  if (arm === 'a') return { text: skill.instructions, arm };
  if (!AB_CACHE[skill.name]) AB_CACHE[skill.name] = fetch('ab/' + encodeURIComponent(skill.name) + '.md').then((r) => (r.ok ? r.text() : null)).catch(() => null);
  const md = await AB_CACHE[skill.name];
  return md ? { text: md.replace(/^---[\s\S]*?---\r?\n/, ''), arm } : { text: skill.instructions, arm: null };
}
let CURRENT_ARM = null;

// ── Opt-in feedback (anonymous) ─────────────────────────────────────────────
// Reveal a 👍/👎 bar after a successful run. A click sends an anonymous
// GoatCounter event (counts only — never the inputs/outputs/key) and opens a
// prefilled GitHub issue for the optional "what I'd change" note. This is the
// real-usage signal a fork can't copy; it stays privacy-clean and backend-free.
function showFeedback() {
  const bar = el('feedbackBar'); if (!bar) return;
  bar.hidden = false;
  el('fbThanks').hidden = true;
  el('fbImprove').hidden = true;
  el('fbUp').hidden = false;
  el('fbDown').hidden = false;
}
function sendFeedback(kind) {
  const name = ((current && current.name) || 'unknown') + (CURRENT_ARM ? '@' + CURRENT_ARM : '');
  try { if (window.pmTrack) pmTrack('feedback/' + name + '/' + kind); } catch (e) {}
  el('fbUp').hidden = true;
  el('fbDown').hidden = true;
  el('fbThanks').hidden = false;
  const improve = el('fbImprove');
  if (kind === 'up') {
    // Turn a thumbs-up into a real, attributable ROI story (the proof the project actually needs).
    improve.href = 'https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=roi-story.yml&skill=' + encodeURIComponent(name);
    improve.textContent = '📈 Share how it helped (30s) — we’ll feature it →';
  } else {
    improve.href = 'https://github.com/mohitagw15856/pm-claude-skills/issues/new?labels=feedback&title=' +
      encodeURIComponent(`Feedback on ${name} (👎)`) +
      '&body=' + encodeURIComponent(`Skill: ${name}\nRating: down\n\nWhat I'd change / what would make it better:\n`);
    improve.textContent = 'Tell us what you’d change →';
  }
  improve.hidden = false;
}

// The animated "inputs → (brain) → skill → output" pipeline shown while a run streams.
function showRunFlow(on, label, brainOn) {
  const f = el('runFlow');
  if (!f) return;
  f.hidden = !on;
  if (on) {
    el('rfSkill').textContent = '⚙️ ' + (label || 'Skill');
    el('rfBrain').hidden = !brainOn;
    el('rfBrainPipe').hidden = !brainOn;
  }
}

// Format the current skill's instructions for another assistant, mirroring the
// per-platform renderers in scripts/build-exports.mjs.
function promptFor(platform) {
  if (!current) return '';
  const body = current.instructions;
  if (platform === 'gemini') {
    return `You are a specialised assistant. ${current.description}\n\nFollow these instructions:\n\n${body}`;
  }
  return body; // chatgpt + claude use the body directly
}

async function copyPrompt(platform) {
  const text = promptFor(platform);
  if (!text) return;
  if (window.pmTrack && current) pmTrack('copy/' + platform + '/' + current.name);
  const labels = { chatgpt: 'ChatGPT', gemini: 'Gemini', claude: 'raw' };
  try {
    await navigator.clipboard.writeText(text);
    el('copyMsg').textContent = `Copied ${labels[platform]} prompt — paste it into the tool's instructions.`;
  } catch (_) {
    el('copyMsg').textContent = 'Copy failed — your browser blocked clipboard access.';
  }
}

function buildUserMessage(fields) {
  return fields
    .filter((f) => f.value.trim())
    .map((f) => `## ${f.dataset.label}\n${f.value.trim()}`)
    .join('\n\n');
}

function renderMarkdown(node, text, streaming) {
  node.innerHTML = DOMPurify.sanitize(marked.parse(text, { breaks: true }));
  node.classList.toggle('cursor', streaming);
  // Once streaming settles, turn any ```mermaid / ```chart blocks into real diagrams & charts.
  if (!streaming) {
    if (window.PMDiagrams) PMDiagrams.enhance(node, current && current.name);
    if (window.PMCharts) PMCharts.enhance(node, current && current.name);
    if (window.PMArtifacts) PMArtifacts.enhance(node);
  }
}

function downloadOutput() {
  const raw = el('output').dataset.raw || '';
  if (!raw) return;
  const blob = new Blob([raw], { type: 'text/markdown' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${current.name}-output.md`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---------- Workspace: saved runs & history (local, this browser only) ----------
function saveRun(output) {
  if (!current || !output || !output.trim()) return;
  workspace.unshift({ name: current.name, title: current.title, provider: providerId(), model: el('model').value, output, ts: Date.now() });
  workspace = workspace.slice(0, 50);
  lsSet(WORKSPACE_STORE, workspace);
  updateHistoryBtn();
}
function updateHistoryBtn() {
  const b = el('historyBtn');
  if (b) b.textContent = '🕘 History' + (workspace.length ? ` (${workspace.length})` : '');
}
function relTime(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}
function toggleHistory() {
  const panel = el('historyPanel');
  if (panel.hidden) { renderHistory(); panel.hidden = false; panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  else panel.hidden = true;
}
function renderHistory() {
  const panel = el('historyPanel');
  if (!workspace.length) {
    panel.innerHTML = '<p class="empty-msg">No saved runs yet. Run a skill and it\'s saved here automatically — stored only in this browser.</p>';
    return;
  }
  const provName = (id) => (PMProviders.PROVIDERS[id] && PMProviders.PROVIDERS[id].name) || id;
  panel.innerHTML =
    `<div class="hist-head"><strong>🕘 Your saved runs</strong> <span class="hist-sub">${workspace.length} saved · this browser only</span><button id="histClear" class="ghost" type="button">Clear all</button></div>` +
    '<div class="hist-list">' + workspace.map((r, i) =>
      `<div class="hist-item"><button class="hist-open" data-i="${i}"><span class="hist-title">${escapeHtml(r.title)}</span><span class="hist-meta">${escapeHtml(r.name)} · ${escapeHtml(provName(r.provider))} · ${relTime(r.ts)}</span></button><button class="hist-del" data-i="${i}" title="Delete this run">✕</button></div>`).join('') + '</div>';
  panel.querySelectorAll('.hist-open').forEach((b) => b.addEventListener('click', () => restoreRun(+b.dataset.i)));
  panel.querySelectorAll('.hist-del').forEach((b) => b.addEventListener('click', () => {
    workspace.splice(+b.dataset.i, 1); lsSet(WORKSPACE_STORE, workspace); updateHistoryBtn(); renderHistory();
  }));
  el('histClear').addEventListener('click', () => {
    if (confirm('Clear all saved runs? This only affects this browser.')) { workspace = []; lsSet(WORKSPACE_STORE, workspace); updateHistoryBtn(); renderHistory(); }
  });
}
function restoreRun(i) {
  const r = workspace[i];
  if (!r) return;
  el('historyPanel').hidden = true;
  const skill = SKILLS.find((s) => s.name === r.name);
  if (skill) selectSkill(skill);
  el('outputWrap').hidden = false;
  el('compareGrid').hidden = true;
  const out = el('output');
  out.hidden = false;
  out.dataset.raw = r.output;
  renderMarkdown(out, r.output, false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setStatus(`Restored — ${r.title} (${relTime(r.ts)})`);
}

// Export the current output as a real document (.md/.doc/PDF/.pptx/.xlsx).
function onExport(e) {
  const fmt = e.target.value;
  e.target.value = '';
  const md = el('output').dataset.raw || '';
  if (!fmt || !md) return;
  const title = (current && current.title) || 'pm-skills-output';
  if (window.pmTrack) pmTrack('export/' + fmt);
  try {
    if (fmt === 'md') return downloadOutput();
    if (fmt === 'docx') return PMExport.word(md, title);
    if (fmt === 'pdf' || fmt.indexOf('pdf:') === 0) {
      const theme = fmt.indexOf('pdf:') === 0 ? fmt.slice(4) : 'paper';
      return PMExport.pdf(md, title, { theme, accent: brandAccent() });
    }
    if (fmt === 'pptx') return PMExport.pptx(md, title);
    if (fmt === 'xlsx') return PMExport.xlsx(md, title);
    if (fmt === 'ics') return PMExport.ics(md, title);
  } catch (err) {
    setStatus('Export failed: ' + (err.message || err), true);
  }
}

// ---------- Helpers ----------
function setStatus(msg, isErr) {
  const s = el('status');
  s.textContent = msg;
  s.className = 'status' + (isErr ? ' err' : '');
}

// Draw the eye to the API-key field when someone tries to run without one.
function flagMissingKey() {
  const f = el('apiKey');
  const wrap = f.closest('.key-field');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  f.focus();
  if (wrap) { wrap.classList.remove('pulse'); void wrap.offsetWidth; wrap.classList.add('pulse'); setTimeout(() => wrap.classList.remove('pulse'), 1500); }
}

function parseApiError(text, status) {
  try {
    const j = JSON.parse(text);
    if (j.error && j.error.message) {
      if (status === 401) return 'Invalid API key (401). Check the key and try again.';
      if (status === 429) return 'Rate limit or insufficient credits (429): ' + j.error.message;
      return `API error ${status}: ${j.error.message}`;
    }
  } catch (_) {}
  return `Request failed (${status}).`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}


// ── The slot machine: spin the whole library, land somewhere useful. Pure fun
// with a discovery payoff — every spin surfaces a skill the visitor has never
// seen, wearing its generative identity colors.
let SLOT_SPINNING = false;
function spinSlot() {
  if (SLOT_SPINNING || !SKILLS.length) return;
  SLOT_SPINNING = true;
  const reel = el('slotReel');
  reel.hidden = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const winner = SKILLS[Math.floor(Math.random() * SKILLS.length)];
  if (window.pmTrack) pmTrack('slot/spin');
  let hops = reduced ? 1 : 24, delay = 42;
  (function hop() {
    const s = hops > 1 ? SKILLS[Math.floor(Math.random() * SKILLS.length)] : winner;
    const hue = skillIdentity(s).hue;
    reel.innerHTML = '<span style="color:hsl(' + hue + ' 70% 65%)">' + (hops > 1 ? '🎰 ' : '✨ ') + s.title + '</span>';
    if (--hops > 0) { delay = Math.min(220, delay * 1.14); return setTimeout(hop, delay); }
    SLOT_SPINNING = false;
    selectSkill(winner);
    confettiBurst();
    setTimeout(() => { reel.hidden = true; }, 2600);
  })();
}

// ── Confetti: 60 particles, one second, zero libraries. Fires on run
// completion and slot wins; sits out when the user prefers reduced motion.
function confettiBurst() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
  c.width = innerWidth; c.height = innerHeight;
  document.body.appendChild(c);
  const x = c.getContext('2d');
  const P = Array.from({ length: 60 }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 240, y: innerHeight * 0.35,
    vx: (Math.random() - .5) * 9, vy: -4 - Math.random() * 7,
    hue: Math.random() * 360, r: 3 + Math.random() * 4, rot: Math.random() * 6.28,
  }));
  let frames = 65;
  (function tick() {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of P) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.rot += 0.12;
      x.save(); x.translate(p.x, p.y); x.rotate(p.rot);
      x.fillStyle = 'hsl(' + p.hue + ' 85% 60%)';
      x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      x.restore();
    }
    if (--frames > 0) requestAnimationFrame(tick);
    else c.remove();
  })();
}


// ── The five-second wow: one click → a real skill runs on a real messy brief,
// free (sponsored trial when available, else the in-browser model). Time-to-wow
// is the conversion bottleneck for every visitor a post brings — this removes it.
const DEMO = {
  skill: 'meeting-notes',
  values: ["Team sync about the Q3 launch. Priya said infra migration slips two weeks because the vendor contract isn't signed - legal has it since Tuesday. Marcus wants to launch anyway with the old infra, Dana disagreed, said support load would double. Decision: launch date holds, migration decoupled, revisit in two weeks. Marcus owns the vendor escalation by Friday. Also - hiring: the staff eng offer was declined, recruiter restarts search Monday. Someone should tell the CEO before the board pre-read goes out Thursday."],
};
async function instantDemo() {
  const s = SKILLS.find((x) => x.name === DEMO.skill);
  if (!s) return;
  if (window.pmTrack) pmTrack('demo/instant');
  selectSkill(s);
  const fields = [...el('inputForm').querySelectorAll('input, textarea')];
  if (fields[0]) fields[0].value = DEMO.values[0];
  // no key? prefer the sponsored trial, else the in-browser model — never block the wow on a paste-a-key wall
  if (!el('apiKey').value.trim()) {
    const ps = el('provider');
    if (ps.querySelector('option[value="tryclaude"]')) { ps.value = 'tryclaude'; }
    else { ps.value = 'webllm'; }
    ps.dispatchEvent(new Event('change'));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => { try { run(); } catch (_) {} }, 350);
}
if (el('instantDemo')) el('instantDemo').addEventListener('click', instantDemo);


// ── First-visit tour: five spotlights, one minute, once. New visitors see
// three of sixty surfaces without this; retention lives in the other 57.
(function () {
  if (localStorage.getItem('pm_tour_done') || navigator.webdriver) return;
  const STEPS = [
    ['#cmdInput', 'Describe any task in your own words — the command bar routes you to the right skill instantly. No API, no signup.'],
    ['#instantDemo', 'Zero setup: this button runs a real skill on a real messy brief, free, in about five seconds.'],
    ['#slotGo', 'Feeling lucky? The slot machine spins all 520 skills and lands somewhere useful.'],
    ['.toolbar-nav', 'Everything lives up here — Create, Compete, Learn, Trust, Explore. Or press “/” anywhere to jump to any page.'],
    ['#instantDemo', 'That’s the tour. Seriously though — press this button once. 🎉'],
  ];
  let i = 0, box, ring;
  function cleanup() { box && box.remove(); ring && ring.remove(); localStorage.setItem('pm_tour_done', '1'); }
  function show() {
    const t = document.querySelector(STEPS[i][0]);
    if (!t) { i++; return i < STEPS.length ? show() : cleanup(); }
    const r = t.getBoundingClientRect();
    if (!ring) {
      ring = document.createElement('div');
      ring.style.cssText = 'position:fixed;border:2px solid #c9a227;border-radius:12px;box-shadow:0 0 0 4000px rgba(5,7,12,.55);pointer-events:none;z-index:9998;transition:all .3s';
      document.body.appendChild(ring);
    }
    ring.style.left = (r.left - 6) + 'px'; ring.style.top = (r.top - 6) + 'px';
    ring.style.width = (r.width + 12) + 'px'; ring.style.height = (r.height + 12) + 'px';
    if (!box) {
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;z-index:9999;background:#161b22;border:1px solid #30363d;border-radius:12px;padding:14px 16px;max-width:300px;font-size:13.5px;color:#e6edf3;box-shadow:0 8px 30px rgba(0,0,0,.5)';
      document.body.appendChild(box);
    }
    box.innerHTML = STEPS[i][1] +
      '<div style="margin-top:10px;display:flex;gap:8px;justify-content:space-between;align-items:center">' +
      '<span style="color:#8b949e;font-size:11px">' + (i + 1) + '/' + STEPS.length + '</span><span>' +
      '<button id="tourSkip" style="background:none;border:0;color:#8b949e;cursor:pointer;font-size:12px">skip</button> ' +
      '<button id="tourNext" style="background:#8a5cf5;border:0;color:#fff;border-radius:8px;padding:6px 14px;font-weight:700;cursor:pointer">' + (i === STEPS.length - 1 ? 'Done' : 'Next') + '</button></span></div>';
    const below = r.bottom + 170 < innerHeight;
    box.style.top = (below ? r.bottom + 12 : Math.max(8, r.top - box.offsetHeight - 12)) + 'px';
    box.style.left = Math.min(Math.max(8, r.left), innerWidth - 320) + 'px';
    box.querySelector('#tourNext').onclick = () => { i++; i < STEPS.length ? show() : (cleanup(), window.pmTrack && pmTrack('tour/done')); };
    box.querySelector('#tourSkip').onclick = () => { cleanup(); if (window.pmTrack) pmTrack('tour/skip'); };
  }
  setTimeout(() => { if (document.querySelector('#cmdInput')) { show(); if (window.pmTrack) pmTrack('tour/start'); } }, 1400);
})();
