// node study/why.js : could one of our own assumptions explain the gap in the first nights? Everything here was done after the result was known.
'use strict';
const fs = require('fs'), path = require('path'), C = require('../clock.js'), { predict, GROUPS, BASE, mean, MODELS } = require('./compare.js');
const early = GROUPS.filter((g) => ['1', '2a', '2b'].includes(g.id)), six = GROUPS.filter((g) => g.scheduled), real = (g) => g.final - g.base, out = {};
const test = (name, L = BASE, change, hours) => {
  out[name] = Object.fromEntries(MODELS.map((m) => { const x = six.map((g) => predict(g, L, m, {}, change, hours).moved); return [m.name, { early: mean(x.slice(1, 4)), error: mean(x.map((v, i) => Math.abs(v - real(six[i])))) }]; }));
  console.log(name.padEnd(52), MODELS.map((m) => `${out[name][m.name].early.toFixed(1).padStart(5)} /${out[name][m.name].error.toFixed(1).padStart(4)}`).join('  '));
};
console.log('mean move of the three groups measured after 2 or 3 nights, measured', mean(early.map(real)).toFixed(1), ' / error over six groups\n' + ' '.repeat(52), MODELS.map((m) => m.name.padStart(11)).join('  '));
test('as planned');
for (const h of [5, 6, 8, 9]) test(`low point ${h} h after the melatonin onset, not 7`, BASE, undefined, h);
test('bright pulses of 10 000 lux', { ...BASE, pulse: 10000 });
test('bright pulses twice as long', BASE, (b) => b.map((x) => x[2] === BASE.pulse ? [x[0], x[0] + 2 * (x[1] - x[0]), x[2]] : x));
test('no light at all on the way home', BASE, (b, g) => b.map((x) => x[2] === BASE.outside * BASE.dark && C.clock(x[0]) === 7.5 ? [x[0], x[1], 1] : x));
test('no light outside after waking', BASE, (b, g) => b.map((x) => x[2] === BASE.outside * BASE.dark && C.clock(x[0]) >= 12 ? [x[0], x[1], BASE.home] : x));
test('brighter evenings at home, 200 lux', { ...BASE, evening: 200 });
test('no bright pulses', BASE, (b) => b.filter((x) => x[2] !== BASE.pulse));
fs.writeFileSync(path.join(__dirname, 'why.json'), JSON.stringify(out));
