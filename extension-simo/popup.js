// Reads the page only when the button is pressed, and only the tab you are on.
document.getElementById('page').addEventListener('click', async function () {
  var out = document.getElementById('out');
  try {
    var tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    var got = await chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, func: function () { var s = String(window.getSelection()); return s.trim() ? s : document.body.innerText; } });
    simoShow(out, simoFindings(document.getElementById('kind').value, got[0].result || ''));
  } catch (e) { out.textContent = 'I could not read this page. Browsers do not let an extension read some pages, such as their own settings.'; }
});
