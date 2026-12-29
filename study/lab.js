// node study/lab.js : do the five models still do what they were built for? One long light pulse in the laboratory.
// Khalsa et al. 2003 (PMC2342968): 6.7 h, about 10,000 lux; and Zeitzer et al. 2000 (PMC2270041): 6.5 h, 3 to 9100 lux.
'use strict';
const fs = require('fs'), path = require('path'), C = require('../clock.js');
const MODELS = [C.hannay, C.two, C.forger, C.jewett, C.hilaire];
// three weeks at home with bed from 23 to 7, then the laboratory: 16 hours awake in 90 lux, 8 hours of sleep; the pulse is given in a
// constant dim room (10 lux); the low point is read before and three days later. shift = with pulse minus without pulse
function shift(model, centre, hours, lux) {
  const day = (t) => C.clock(t) >= 7 && C.clock(t) < 23, base = (t) => t < 504 ? (day(t) ? 300 : 0) : t < 576 ? (day(t) ? 90 : 0) : 10;
  const free = C.run({ model, light: base, to: 768, keep: 0 }), low = free.lows.find((x) => x > 590), a = low + centre - hours / 2 + (centre < -14 ? 24 : 0);
  const r = C.run({ model, light: (t) => t >= a && t < a + hours ? lux : base(t), to: 768 });
  const last = (l) => l[l.length - 1]; let d = last(free.lows) - last(r.lows); d = ((d + 12) % 24 + 24) % 24 - 12; return d; // plus = earlier (advance)
}
const out = { prc: {}, dose: {} };
for (const m of MODELS) {
  out.prc[m.name] = []; for (let c = -12; c < 12; c += 1) out.prc[m.name].push([c, shift(m, c, 6.7, 9500)]);
  const p = out.prc[m.name], hi = p.reduce((a, b) => b[1] > a[1] ? b : a), lo = p.reduce((a, b) => b[1] < a[1] ? b : a);
  out.dose[m.name] = [3, 10, 30, 60, 100, 180, 300, 550, 1000, 3000, 9100].map((L) => [L, shift(m, -3.5, 6.5, L)]);
  console.log(m.name.padEnd(11), `largest advance ${hi[1].toFixed(2)} h at ${hi[0]} h, largest delay ${lo[1].toFixed(2)} h at ${lo[0]} h, together ${(hi[1] - lo[1]).toFixed(2)} h`, '| dose', out.dose[m.name].map((x) => `${x[0]}:${(-x[1]).toFixed(1)}`).join(' '));
}
console.log('measured    largest advance 2.32 h at 4 h, largest delay 2.70 h at -4.6 h, together 5.02 h | dose: about 3 h at most, half at about 100 lux');
fs.writeFileSync(path.join(__dirname, 'lab.json'), JSON.stringify(out));
