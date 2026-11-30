// A short check for understanding at the end of a lesson page.
//
// Put <section id="quiz" data-src="learn-quiz.json" hidden></section> on a page and load this
// file. Each question is answered once; the reason appears straight away, right or wrong, and
// the best score is kept in this browser only. Nothing is sent anywhere.
(function () {
  'use strict';
  var host = document.getElementById('quiz');
  if (!host) return;
  var src = host.getAttribute('data-src');
  if (!/^[a-z0-9-]+\.json$/.test(src || '')) return;
  var el = function (tag, text, cls) { var n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };

  function valid(d) {
    return d && typeof d.id === 'string' && Array.isArray(d.questions) && d.questions.length > 0 && d.questions.every(function (q) {
      return q && typeof q.q === 'string' && Array.isArray(q.options) && q.options.length >= 2 && q.options.every(function (o) { return typeof o === 'string'; }) &&
        typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.options.length && Math.floor(q.answer) === q.answer && typeof q.why === 'string';
    });
  }

  fetch(src).then(function (r) { if (!r.ok) throw new Error('missing'); return r.json(); }).then(function (data) {
    if (!valid(data)) return;
    var KEY = 'pm_quiz_' + data.id;
    var best = null;
    try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved && typeof saved.best === 'number') best = saved.best; } catch (_) { /* no saved score */ }
    var total = data.questions.length; var answered = 0; var right = 0;

    host.appendChild(el('h2', 'Check your understanding'));
    var intro = el('p', total + ' quick questions. You get the reason after each answer.' + (best !== null ? ' Your best so far: ' + best + ' of ' + total + '.' : ''), 'quiz-intro');
    host.appendChild(intro);
    var score = el('p', '', 'quiz-score');
    score.setAttribute('role', 'status');

    data.questions.forEach(function (q, qi) {
      var set = el('fieldset', null, 'quiz-q');
      set.appendChild(el('legend', (qi + 1) + '. ' + q.q));
      var feedback = el('p', '', 'quiz-why');
      feedback.setAttribute('role', 'status');
      q.options.forEach(function (opt, oi) {
        var label = el('label', null, 'quiz-opt');
        var input = document.createElement('input');
        input.type = 'radio'; input.name = 'quiz-' + qi; input.value = String(oi);
        input.addEventListener('change', function () {
          if (set.getAttribute('data-done')) return;
          set.setAttribute('data-done', '1');
          var ok = oi === q.answer;
          answered++; if (ok) right++;
          Array.prototype.forEach.call(set.querySelectorAll('input'), function (i) { i.disabled = true; });
          label.classList.add(ok ? 'is-right' : 'is-wrong');
          feedback.textContent = (ok ? 'Correct. ' : 'Not quite. The answer is "' + q.options[q.answer] + '". ') + q.why;
          if (answered === total) {
            if (best === null || right > best) { best = right; try { localStorage.setItem(KEY, JSON.stringify({ best: best })); } catch (_) { /* private mode */ } }
            score.textContent = 'You got ' + right + ' of ' + total + '.' + (right === total ? ' All correct.' : ' Reload the page to try again.');
            if (window.pmTrack) window.pmTrack('quiz/' + data.id + '/done');
          }
        });
        label.appendChild(input);
        label.appendChild(document.createTextNode(' ' + opt));
        set.appendChild(label);
      });
      set.appendChild(feedback);
      host.appendChild(set);
    });
    host.appendChild(score);
    host.hidden = false;
  }).catch(function () { /* the lesson reads fine without the quiz */ });
})();
