// node study/compare.js  -> study/results.json. Follows PROTOCOL.md.
'use strict';
const fs = require('fs'), path = require('path'), C = require('../clock.js'), { BASE, RANGE, GROUPS, blocks } = require('./days.js'), { follow } = require('./habits.js');
const  mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, H = (d, h) => (d - 1) * 24 + h;
const MODELS = [C.hannay, C.two, C.forger, C.jewett, C.hilaire];
function predict(g, L, model, par, change = (x) => x, DLMO = 7) { // DLMO: hours from the melatonin onset to the low point
  const light = C.plan(change(blocks(g, L), g), 0), to = H(g.end + 1, 26);
  // the low point that belongs to the night of the assessment, minus the 7 hours to the melatonin onset
  const at = (lows, d) => { const t = lows.find((x) => x - DLMO >= H(d, 14)); return t - DLMO - H(d, 0); };
  const r = C.run({ model, light, from: 0, to, par }), base = at(r.lows, 15), out = { base, final: at(r.lows, g.end) };
  // second question: the same model, but started on day 23 at the measured baseline
  const f = follow(model, light, g.base, to, DLMO, par); out.moved = f.moves[f.lows.findIndex((x) => x - DLMO >= H(g.end, 14))];
  return out;
}
let seed = 20261230; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const draws = Array.from({ length: +(process.argv[2] || 300) }, () => Object.fromEntries(Object.entries(BASE).map(([k, v]) => [k, RANGE[k] ? Math.exp(Math.log(RANGE[k][0]) + rnd() * Math.log(RANGE[k][1] / RANGE[k][0])) : v])));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y), i = p * (s.length - 1), f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
if (require.main !== module) { module.exports = { predict, GROUPS, BASE, draws, mean, H, q, MODELS }; return; }
const only = process.argv[3];
if (only) { // child process: one model
  const m = MODELS.find((x) => x.name === only);
  process.stdout.write(JSON.stringify(GROUPS.map((g) => {
    const x = predict(g, BASE, m), u = draws.map((L) => predict(g, L, m)), band = (f) => [q(u.map(f), 0.05), q(u.map(f), 0.95)];
    return { base: x.base, shift: x.final - x.base, band: band((y) => y.final - y.base), moved: x.moved, movedBand: band((y) => y.moved), reach: mean(u.map((y) => y.moved >= g.final - g.base ? 1 : 0)), draws: u.map((y) => [y.final - y.base, y.moved]) };
  })));
  return;
}
const { execFile } = require('child_process');
Promise.all(MODELS.map((m) => new Promise((ok, no) => execFile(process.execPath, [__filename, String(draws.length), m.name], { maxBuffer: 1e8 }, (e, o) => e ? no(e) : ok(JSON.parse(o)))))).then((all) => {
  const out = GROUPS.map((g, i) => ({ id: g.id, name: g.name, scheduled: !!g.scheduled, n: g.n, sd: g.sd, measured: { base: g.base, final: g.final, shift: g.final - g.base }, models: Object.fromEntries(MODELS.map((m, k) => { const { draws: _, ...r } = all[k][i]; return [m.name, r]; })) }));
  const pick = (own) => out.map((g, i) => [g, i]).filter(([g]) => g.scheduled !== own), err = (own, f) => mean(pick(own).map(([g, i]) => Math.abs(f(g, i) - g.measured.shift)));
  const six = out.filter((g) => g.scheduled), four = out.filter((g) => !g.scheduled), rest = (a) => (g) => mean(a.filter((x) => x !== g).map((x) => x.measured.shift));
  const error = { benchmark: err(false, rest(six)), benchmarkOwnHabits: err(true, rest(four)) };
  MODELS.forEach((m, k) => {
    const each = draws.map((_, d) => [0, 1].map((j) => err(false, (g, i) => all[k][i].draws[d][j])));
    error[m.name] = { first: err(false, (g) => g.models[m.name].shift), firstBand: [q(each.map((x) => x[0]), 0.05), q(each.map((x) => x[0]), 0.95)], fromMeasured: err(false, (g) => g.models[m.name].moved), fromMeasuredBand: [q(each.map((x) => x[1]), 0.05), q(each.map((x) => x[1]), 0.95)], ownFirst: err(true, (g) => g.models[m.name].shift), ownHabits: err(true, (g) => g.models[m.name].moved) };
  });
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify({ light: BASE, range: RANGE, draws: draws.length, groups: out, error }, null, 1));
  const f2 = (x) => x.toFixed(1).padStart(5);
  for (const g of out) console.log((g.id + ' ' + g.name).padEnd(46), 'measured', f2(g.measured.shift), '|', MODELS.map((m) => { const x = g.models[m.name]; return `${f2(x.moved)} (${x.movedBand.map((v) => v.toFixed(1)).join('..')}) ${(100 * x.reach).toFixed(0)}%`; }).join(' | '));
  console.log(JSON.stringify(error, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v, 0));
});
