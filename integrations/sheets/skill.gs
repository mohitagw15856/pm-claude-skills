/**
 * =SKILL("skill-name", A2) for Google Sheets.
 *
 * Runs one skill of the PM Skills library on the text of a cell and returns the
 * answer. Untested: this file has not been run inside a Google Sheet by the
 * maintainers. Read it before you use it; it is forty lines.
 *
 * Set up, once per spreadsheet (Extensions > Apps Script > Project Settings >
 * Script properties):
 *   SKILL_ENDPOINT   an OpenAI-compatible base address, for example https://api.example.com/v1
 *   SKILL_MODEL      the model to use at that endpoint
 *   SKILL_KEY        the key for that endpoint
 *
 * What leaves the sheet: the cell's text and the skill's instructions go to the
 * endpoint you set, on your key, at your cost. The skill text is fetched from the
 * public repository. Do not use this on client-confidential material unless the
 * endpoint is one your organisation has approved for it. For a route where
 * nothing leaves your machine, export the sheet as CSV and use
 * scripts/sheet-skill.mjs --privileged instead.
 *
 * A custom function must finish in 30 seconds; a long answer from a slow model
 * will time out. Sheets recalculates a formula when its inputs change, and each
 * recalculation is a paid call.
 *
 * @param {string} skill The skill's name, for example "law-governing-language-check".
 * @param {string} text The text to run it on.
 * @return {string} The model's answer.
 * @customfunction
 */
function SKILL(skill, text) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(skill || ''))) throw new Error('Name a skill, for example "meeting-notes".');
  if (text === '' || text === null || text === undefined) return '';
  var props = PropertiesService.getScriptProperties();
  var endpoint = props.getProperty('SKILL_ENDPOINT');
  var model = props.getProperty('SKILL_MODEL');
  var key = props.getProperty('SKILL_KEY');
  if (!endpoint || !model) throw new Error('Set SKILL_ENDPOINT and SKILL_MODEL in Script properties first.');
  if (!/^https:\/\//.test(endpoint)) throw new Error('SKILL_ENDPOINT must start with https://');

  var cache = CacheService.getScriptCache();
  var instructions = cache.get('skill:' + skill);
  if (!instructions) {
    var raw = UrlFetchApp.fetch('https://raw.githubusercontent.com/mohitagw15856/pm-claude-skills/main/skills/' + skill + '/SKILL.md', { muteHttpExceptions: true });
    if (raw.getResponseCode() !== 200) throw new Error('No skill named ' + skill + '.');
    instructions = raw.getContentText();
    if (instructions.length < 90000) cache.put('skill:' + skill, instructions, 21600);
  }

  var headers = {};
  if (key) headers.Authorization = 'Bearer ' + key;
  var res = UrlFetchApp.fetch(endpoint.replace(/\/$/, '') + '/chat/completions', {
    method: 'post',
    contentType: 'application/json',
    headers: headers,
    muteHttpExceptions: true,
    payload: JSON.stringify({ model: model, temperature: 0.2, messages: [{ role: 'system', content: instructions }, { role: 'user', content: String(text) }] })
  });
  if (res.getResponseCode() !== 200) throw new Error('The endpoint answered ' + res.getResponseCode() + '.');
  var body = JSON.parse(res.getContentText());
  return (body.choices && body.choices[0] && body.choices[0].message && body.choices[0].message.content) || '';
}
