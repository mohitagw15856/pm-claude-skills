/**
 * A skill picker for Google Docs.
 *
 * Adds a "PM Skills" menu to a document. "Find a skill" opens a side panel: type what
 * you need, pick a skill, and the panel puts a ready prompt on your clipboard, made of
 * the skill's instructions and the text you have selected in the document. Paste it
 * into Claude or any assistant.
 *
 * Untested: this file has not been run inside Google Docs by the maintainers. Read it
 * before you use it; it is short.
 *
 * What leaves the document: the words you type in the search box go to the library's
 * public search address. The text you select never leaves your browser: it is read by
 * this script and handed to your clipboard. No model is called and no key is needed.
 *
 * Set up: in a document, Extensions > Apps Script, paste this file, save, reload the
 * document. Google will ask you to allow the script to read the current document and
 * to fetch from an outside address.
 */
var PM_SKILLS_API = 'https://pm-skills-mcp.pm-claude-skills.workers.dev/v1';

function onOpen() {
  DocumentApp.getUi().createMenu('PM Skills').addItem('Find a skill', 'showSkillPicker').addToUi();
}

function showSkillPicker() {
  var html = HtmlService.createHtmlOutput(PICKER_HTML).setTitle('PM Skills');
  DocumentApp.getUi().showSidebar(html);
}

/** Called from the panel. Returns [{name, title, description}]. */
function searchSkills(query) {
  query = String(query || '').slice(0, 200);
  if (!query) return [];
  var res = UrlFetchApp.fetch(PM_SKILLS_API + '/search?q=' + encodeURIComponent(query), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('The search did not answer (' + res.getResponseCode() + ').');
  var skills = JSON.parse(res.getContentText()).skills || [];
  return skills.slice(0, 8).map(function (s) { return { name: s.name, title: s.title || s.name, description: String(s.description || '').slice(0, 200) }; });
}

/** Called from the panel. Returns the prompt: the skill, then the selected text. */
function buildPrompt(name) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(name || ''))) throw new Error('Not a skill name.');
  var res = UrlFetchApp.fetch(PM_SKILLS_API + '/skills/' + name + '?format=md', { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Could not fetch that skill (' + res.getResponseCode() + ').');
  var selected = selectedText_();
  return res.getContentText() + '\n\n' + (selected
    ? 'Apply the skill above to this text:\n\n' + selected
    : 'Apply the skill above. I will paste the material next.');
}

function selectedText_() {
  var sel = DocumentApp.getActiveDocument().getSelection();
  if (!sel) return '';
  return sel.getRangeElements().map(function (r) {
    var el = r.getElement();
    if (!el.editAsText) return '';
    var t = el.asText().getText();
    return r.isPartial() ? t.substring(r.getStartOffset(), r.getEndOffsetInclusive() + 1) : t;
  }).filter(String).join('\n');
}

// The panel. Results are written with textContent, never as HTML, because they come from the network.
var PICKER_HTML = '<!DOCTYPE html><html><head><base target="_top"><style>' +
  'body{font:14px/1.4 system-ui,sans-serif;margin:12px}input{width:100%;box-sizing:border-box;padding:8px;font-size:14px}' +
  'button{display:block;width:100%;text-align:left;margin:8px 0;padding:8px;border:1px solid #ccc;border-radius:6px;background:#fff;cursor:pointer}' +
  'button small{display:block;color:#555}#note{color:#555;margin-top:8px}' +
  '</style></head><body>' +
  '<label for="q">What do you need to do?</label><input id="q" placeholder="meeting notes" />' +
  '<div id="out" aria-live="polite"></div><p id="note">Select text in the document first if you want it included.</p>' +
  '<script>' +
  'var q=document.getElementById("q"),out=document.getElementById("out"),note=document.getElementById("note");' +
  'q.addEventListener("keydown",function(e){if(e.key!=="Enter")return;note.textContent="Searching...";' +
  'google.script.run.withFailureHandler(function(err){note.textContent=err.message;}).withSuccessHandler(function(list){' +
  'out.textContent="";note.textContent=list.length?"Pick one to copy a ready prompt.":"Nothing matched.";' +
  'list.forEach(function(s){var b=document.createElement("button"),t=document.createElement("strong"),d=document.createElement("small");' +
  't.textContent=s.title;d.textContent=s.description;b.appendChild(t);b.appendChild(d);' +
  'b.addEventListener("click",function(){note.textContent="Building the prompt...";' +
  'google.script.run.withFailureHandler(function(err){note.textContent=err.message;}).withSuccessHandler(function(p){' +
  'navigator.clipboard.writeText(p).then(function(){note.textContent="Copied. Paste it into Claude.";},function(){note.textContent="Your browser blocked the copy. Allow clipboard access and try again.";});' +
  '}).buildPrompt(s.name);});out.appendChild(b);});}).searchSkills(q.value);});' +
  '</script></body></html>';
