// Spaced review and a forgiving streak for the Daily Challenge.
//
// A challenge you complete comes back for another attempt after 1, 3, 7, 16 and then 35 days:
// the gaps widen each time you say it went well, and reset when you say it was hard. A review
// that is overdue simply stays due; nothing is lost by being away.
//
// The streak forgives one missed day in any seven, because a habit that breaks on one bad day
// teaches people to stop. Pure functions, no DOM, so the same file runs in the page and in tests.
(function (root, factory) {
  root.SpacedReview = factory();
})(typeof globalThis !== 'undefined' ? globalThis : self, function () {
  'use strict';
  var INTERVALS = [1, 3, 7, 16, 35];
  var isDay = function (n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; };

  // Record the first completion of a challenge: it becomes due again tomorrow.
  function start(items, id, today) {
    var out = clean(items);
    if (typeof id !== 'string' || !id || !isDay(today)) return out;
    if (out.some(function (it) { return it.id === id; })) return out;
    out.push({ id: id, step: 0, due: today + INTERVALS[0], reviews: 0 });
    return out;
  }

  // Record a review. "good" moves to the next, longer gap; anything else starts the gaps again.
  function review(items, id, today, outcome) {
    return clean(items).map(function (it) {
      if (it.id !== id || !isDay(today)) return it;
      var step = outcome === 'good' ? Math.min(it.step + 1, INTERVALS.length - 1) : 0;
      return { id: it.id, step: step, due: today + INTERVALS[step], reviews: it.reviews + 1 };
    });
  }

  // What is due today, most overdue first.
  function due(items, today) {
    return clean(items).filter(function (it) { return it.due <= today; }).sort(function (a, b) { return a.due - b.due || (a.id < b.id ? -1 : 1); });
  }

  // Drop anything malformed, so a damaged saved state cannot break the page.
  function clean(items) {
    if (!Array.isArray(items)) return [];
    var seen = {};
    return items.filter(function (it) {
      if (!it || typeof it.id !== 'string' || !it.id || seen[it.id]) return false;
      if (!isDay(it.due) || !isDay(it.step) || it.step < 0 || it.step >= INTERVALS.length) return false;
      seen[it.id] = true;
      return true;
    }).map(function (it) { return { id: it.id, step: it.step, due: it.due, reviews: isDay(it.reviews) && it.reviews >= 0 ? it.reviews : 0 }; });
  }

  // The streak after completing something today. One missed day is forgiven if no other
  // missed day was forgiven in the previous seven.
  function nextStreak(state, today) {
    var s = state && typeof state === 'object' ? state : {};
    var streak = isDay(s.streak) && s.streak > 0 ? s.streak : 0;
    var last = isDay(s.lastDay) ? s.lastDay : null;
    var grace = isDay(s.graceDay) ? s.graceDay : null;
    if (last === today) return { streak: streak, lastDay: today, graceDay: grace, forgiven: false };
    if (last === today - 1) return { streak: streak + 1, lastDay: today, graceDay: grace, forgiven: false };
    if (last === today - 2 && streak > 0 && (grace === null || today - 1 - grace >= 7)) return { streak: streak + 1, lastDay: today, graceDay: today - 1, forgiven: true };
    return { streak: 1, lastDay: today, graceDay: grace, forgiven: false };
  }

  return { INTERVALS: INTERVALS, start: start, review: review, due: due, clean: clean, nextStreak: nextStreak };
});
