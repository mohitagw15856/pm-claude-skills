// The skill catalogue, loaded in two parts so that no page downloads the whole
// library to show a list.
//
//   PMSkillsData.index()      -> { count, total, skills }  every field except the body
//   PMSkillsData.body(skill)  -> the skill's instructions, fetched with its bundle
//   PMSkillsData.bodies(list) -> the same for several skills; resolves to the list
//
// skills-index.json and skills-body/<bundle>.json are written by
// web/build-skills.mjs. body() also sets skill.instructions, so code written for
// the single-file catalogue keeps working once it has waited for it.
(function () {
  var idx = null;
  var bundles = {};
  function json(r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }
  function index() {
    if (!idx) idx = fetch('skills-index.json').then(json);
    return idx;
  }
  function body(s) {
    if (!s) return Promise.resolve('');
    if (s.instructions) return Promise.resolve(s.instructions);
    var b = s.plugin || 'other';
    if (!bundles[b]) bundles[b] = fetch('skills-body/' + encodeURIComponent(b) + '.json').then(json).catch(function () { delete bundles[b]; return {}; });
    return bundles[b].then(function (m) { s.instructions = m[s.name] || ''; return s.instructions; });
  }
  function bodies(list) {
    return Promise.all((list || []).map(body)).then(function () { return list; });
  }
  window.PMSkillsData = { index: index, body: body, bodies: bodies };
})();
