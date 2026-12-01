#!/usr/bin/env node
// The Daily Challenge's spaced review and forgiving streak (web/spaced-review.js).
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
// The page loads this file with a script tag, so run it the same way: as a plain script.
const sandbox = {};
runInNewContext(readFileSync(new URL('../../web/spaced-review.js', import.meta.url), 'utf8'), sandbox);
const S = sandbox.SpacedReview;
let fails = 0; let n = 0;
const eq = (label, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };

let items = S.start([], 'prd-template', 100);
eq('a first completion is due the next day', items, [{ id: 'prd-template', step: 0, due: 101, reviews: 0 }]);
eq('completing it again does not add a second copy', S.start(items, 'prd-template', 105).length, 1);
eq('nothing is due on the day itself', S.due(items, 100), []);
eq('it is due the next day', S.due(items, 101).map((i) => i.id), ['prd-template']);
let t = 101; const gaps = [];
for (let k = 0; k < 6; k++) { items = S.review(items, 'prd-template', t, 'good'); gaps.push(items[0].due - t); t = items[0].due; }
eq('gaps widen with each good review and stop at the longest', gaps, [3, 7, 16, 35, 35, 35]);
items = S.review(items, 'prd-template', t, 'hard');
eq('a hard review starts the gaps again', [items[0].step, items[0].due - t, items[0].reviews], [0, 1, 7]);
eq('an overdue review stays due, however long the absence', S.due(items, t + 400).length, 1);
eq('the most overdue comes first', S.due([{ id: 'b', step: 0, due: 50, reviews: 0 }, { id: 'a', step: 0, due: 40, reviews: 0 }], 60).map((i) => i.id), ['a', 'b']);
eq('damaged saved state is dropped, not thrown on', S.clean([null, { id: '' }, { id: 'x', step: 9, due: 1 }, { id: 'y', step: 0, due: 'soon' }, { id: 'ok', step: 1, due: 5 }, { id: 'ok', step: 0, due: 6 }, 'text']), [{ id: 'ok', step: 1, due: 5, reviews: 0 }]);
eq('state that is not a list is treated as empty', [S.clean('x'), S.due(undefined, 5), S.start(null, 'a', 1).length], [[], [], 1]);

eq('first ever day starts a streak of one', S.nextStreak({}, 10), { streak: 1, lastDay: 10, graceDay: null, forgiven: false });
eq('the next day adds one', S.nextStreak({ streak: 4, lastDay: 10 }, 11).streak, 5);
eq('the same day changes nothing', S.nextStreak({ streak: 4, lastDay: 10 }, 10).streak, 4);
eq('one missed day is forgiven', S.nextStreak({ streak: 4, lastDay: 10 }, 12), { streak: 5, lastDay: 12, graceDay: 11, forgiven: true });
eq('a second missed day within seven is not', S.nextStreak({ streak: 5, lastDay: 12, graceDay: 11 }, 14).streak, 1);
eq('but is forgiven again after seven days', S.nextStreak({ streak: 9, lastDay: 18, graceDay: 11 }, 20).forgiven, true);
eq('two missed days in a row reset it', S.nextStreak({ streak: 4, lastDay: 10 }, 13).streak, 1);
eq('nonsense state is treated as a fresh start', S.nextStreak({ streak: 'many', lastDay: 'x' }, 5).streak, 1);

eq('a new learner starts on standard', [S.level([]), S.level(['good', 'good']), S.level(undefined)], ['standard', 'standard', 'standard']);
eq('mostly good recent reviews raise the level', S.level(['good', 'good', 'good', 'hard', 'good']), 'stretch');
eq('mostly hard recent reviews lower it', S.level(['hard', 'good', 'hard', 'hard']), 'gentle');
eq('a mixed record stays standard', S.level(['good', 'hard', 'good', 'hard', 'good']), 'standard');
eq('only the last five outcomes count, so the level follows the learner', S.level(['hard', 'hard', 'hard', 'hard', 'good', 'good', 'good', 'good', 'good']), 'stretch');
eq('outcomes are capped and nonsense is dropped', [S.addOutcome(['good', 'x', 'hard', 'good', 'good', 'good'], 'hard'), S.addOutcome(null, 'maybe')], [['hard', 'good', 'good', 'good', 'hard'], []]);
eq('the level adds one line and never changes the task', [S.applyLevel('Write a PRD.', 'standard'), S.applyLevel('Write a PRD.', 'stretch').startsWith('Write a PRD. Stretch:'), S.applyLevel('Write a PRD.', 'nonsense')], ['Write a PRD.', true, 'Write a PRD.']);
console.log(fails ? `spaced-review: ${fails} failure(s)` : `spaced-review: ${n} passed ✓`);
process.exit(fails ? 1 : 0);
