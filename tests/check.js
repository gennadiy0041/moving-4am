// node tests/check.js
'use strict';
const assert = require('assert'), C = require('../clock.js'), H = require('../study/habits.js'), D = require('../study/days.js'), { predict } = require('../study/compare.js');
const MODELS = [C.hannay, C.two, C.forger, C.jewett, C.hilaire]; let n = 0; const ok = (name, f) => { f(); n++; console.log('ok', name); };
const day = (L) => (t) => C.clock(t) >= 7 && C.clock(t) < 23 ? L : 0;
for (const m of MODELS) {
  ok(m.name + ': a normal day keeps the low point in the late night', () => { const l = C.run({ model: m, light: day(300), to: 24 * 60 }).lows, x = C.clock(l[l.length - 1]); assert(x > 2.5 && x < 6, C.hhmm(x)); });
  ok(m.name + ': one low point a day, also with bright pulses', () => { const l = H.follow(m, C.plan(H.habitPlan({ work: true, walk: true }))).lows; for (let i = 1; i < l.length; i++) assert(l[i] - l[i - 1] > 18 && l[i] - l[i - 1] < 31, `${l[i] - l[i - 1]}`); });
  ok(m.name + ': half the step gives the same answer', () => { const f = (dt) => C.run({ model: m, light: day(300), to: 480, dt }).lows.pop(); assert(Math.abs(f(1 / 30) - f(1 / 60)) < 0.01); });
  ok(m.name + ': light before the low point moves it later, after it earlier', () => { const f = (a) => C.run({ model: m, light: (t) => t >= a && t < a + 5 ? 9500 : t < 504 ? day(300)(t) : 5, to: 600 }).lows.pop(), none = C.run({ model: m, light: (t) => t < 504 ? day(300)(t) : 5, to: 600 }).lows.pop(); assert(f(504 - 1) > none + 0.5); assert(f(504 + 6.5) < none - 0.3); });
  ok(m.name + ': the page and the study give the same move', () => { for (const g of D.GROUPS) { const a = predict(g, D.BASE, m).moved, r = H.follow(m, C.plan(D.blocks(g, D.BASE)), g.base, g.end * 24 + 26), i = r.lows.findIndex((x) => x - 7 >= (g.end - 1) * 24 + 14); assert(Math.abs(r.moves[i] - a) < 0.02, `${g.id} ${r.moves[i]} ${a}`); } });
}
ok('later blocks win over earlier ones', () => { const p = C.plan([[0, 10, 1], [2, 3, 5]], 9); assert.deepStrictEqual([p(1), p(2.5), p(4), p(11)], [1, 5, 1, 9]); });
ok('hours and minutes', () => assert.deepStrictEqual([C.hhmm(25.5), C.hhmm(-0.25), C.hhmm(23.9999)], ['01:30', '23:45', '00:00']));
ok('measured values as in Table 1 of the report', () => assert.deepStrictEqual(D.GROUPS.map((g) => C.hhmm(g.base) + '>' + C.hhmm(g.final)), ['21:00>21:30', '21:24>00:36', '20:48>00:59', '20:09>23:55', '20:58>04:34', '21:18>03:22', '21:00>21:48', '20:59>22:00', '21:04>00:39', '20:39>23:24']));
console.log(n, 'checks passed');
