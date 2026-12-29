// node study/habits.js : which habit moves the clock most? A full factorial experiment inside the models, 2 x 2 x 2 x 2 = 16 plans, five models.
// Three night shifts, two days off, four night shifts, as in study 3, but in the ordinary light of a workplace. Start: melatonin onset 21:00.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, C = node ? require('../clock.js') : root.Clock;
const HABITS = {
  work: ['bright light at work', 'Five times 15 minutes of 3600 lux, once an hour from 00:45 to 05:00. Otherwise 200 lux.'],
  glasses: ['dark glasses on the way home', 'Half an hour outside from 07:15. With glasses that let 15 % through, or without.'],
  dayoff: ['late sleep on days off', 'Days off: asleep from 03:00 to 12:00, or back to 23:00 to 07:00.'],
  walk: ['going outside after waking', 'Half an hour outside in the afternoon, half an hour after waking, or not.'],
};
const NIGHTS = [23, 24, 25, 28, 29, 30, 31], OFF = [26, 27], H = (d, h) => (d - 1) * 24 + h;
function habitPlan(f, L = { office: 200, pulse: 3600, outside: 8000, dark: 0.15, home: 150, evening: 50 }) {
  const b = [];
  for (let d = 1; d <= 34; d++) b.push([H(d, 7), H(d, 18), L.home], [H(d, 18), H(d, 31), L.evening]);
  for (let d = 0; d < 23; d++) b.push([H(d, 23), H(d + 1, 7), 0], [H(d + 1, 8.25), H(d + 1, 8.5), L.outside]);
  for (const d of NIGHTS) {
    const wake = NIGHTS.includes(d + 1) ? 15.5 : 13.5;
    b.push([H(d, 22.5), H(d + 1, 7), L.office], [H(d + 1, 7), H(d + 1, 8.5), L.evening], [H(d + 1, 7.25), H(d + 1, 7.75), L.outside * (f.glasses ? L.dark : 1)], [H(d + 1, 8.5), H(d + 1, wake), 0]);
    if (f.work) for (let i = 0; i < 5; i++) b.push([H(d + 1, 0.75 + i), H(d + 1, 1 + i), L.pulse]);
    if (f.walk) b.push([H(d + 1, wake + 0.5), H(d + 1, wake + 1), L.outside]);
  }
  for (const d of OFF) {
    b.push(f.dayoff ? [H(d + 1, 3), H(d + 1, 12), 0] : [H(d, 23), H(d + 1, 7), 0]);
    if (f.walk) b.push(f.dayoff ? [H(d + 1, 12.5), H(d + 1, 13), L.outside] : [H(d + 1, 12.5), H(d + 1, 13), L.outside]);
  }
  return b;
}
// low points from day 23 on, for one model started at the given melatonin onset
function follow(model, light, onset = 21, to = H(33, 12), wait = 7, par) {
  const t0 = H(23, 18), r = C.run({ model, light, par, to: t0 + 1, keep: 1 / 30 }), usual = r.lows.filter((x) => x < t0).pop() - wait - H(22, 0);
  const at = (t) => { const k = Math.min(t, t0) * 30, i = Math.floor(k + 1e-9), a = r.trace[i][3], b = r.trace[i + 1][3]; return a.map((v, j) => v + (b[j] - v) * (k - i)); };
  const s = at(t0 - (onset - usual) - (onset < usual ? 24 : 0));
  s[s.length - 1] = at(t0)[s.length - 1]; // the light path stays as it is at that hour
  const out = C.run({ model, light, par, from: t0, to, state: s, keep: 0.25 });
  // how far the low point has moved, counted from one low point to the next, so that a move of more than half a day stays readable
  let sum = out.lows[0] - wait - H(23, 0) - onset; sum = ((sum + 12) % 24 + 24) % 24 - 12;
  out.moves = out.lows.map((x, i) => i ? (sum += x - out.lows[i - 1] - 24) : sum);
  return out;
}
const api = { HABITS, NIGHTS, OFF, habitPlan, follow };
if (node) module.exports = api; else root.Habits = api;
if (node && require.main === module) {
  const MODELS = [C.hannay, C.two, C.forger, C.jewett, C.hilaire], keys = Object.keys(HABITS), out = { effect: {}, plans: [] }, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  for (let i = 0; i < 16; i++) {
    const f = Object.fromEntries(keys.map((k, j) => [k, !!(i >> j & 1)])), light = C.plan(habitPlan(f), 0);
    out.plans.push({ ...f, move: Object.fromEntries(MODELS.map((m) => { const l = follow(m, light).moves; return [m.name, l[l.length - 1]]; })) });
  }
  for (const k of keys) {
    out.effect[k] = Object.fromEntries(MODELS.map((m) => [m.name, mean(out.plans.filter((p) => p[k]).map((p) => p.move[m.name])) - mean(out.plans.filter((p) => !p[k]).map((p) => p.move[m.name]))]));
    console.log(HABITS[k][0].padEnd(32), MODELS.map((m) => `${m.name} ${out.effect[k][m.name].toFixed(1).padStart(4)}`).join('  '), ' raises the move in', out.plans.filter((p) => !p[k]).map((p) => out.plans.find((o) => o[k] && keys.every((y) => y === k || o[y] === p[y]))).map((o, i) => MODELS.map((m) => o.move[m.name] > out.plans.filter((p) => !p[k])[i].move[m.name] ? 1 : 0).reduce((a, b) => a + b)).reduce((a, b) => a + b), 'of 40');
  }
  const show = (n, p) => console.log(n.padEnd(32), MODELS.map((m) => `${m.name} ${p.move[m.name].toFixed(1).padStart(4)}`).join('  '));
  show('none of the four', out.plans[0]); show('all four', out.plans[15]);
  require('fs').writeFileSync(require('path').join(__dirname, 'habits.json'), JSON.stringify(out));
}
})(typeof self !== 'undefined' ? self : this);
