// The five studies as light plans. Hour 0 = midnight at the start of day 1. The report counts days from 18:00 to 18:00:
// its "day d" runs from 18:00 of our day d to 18:00 of day d+1. All values in lux at the eye. See PROTOCOL.md.
(function (root) {
'use strict';
const BASE = { lab: 40, pulse: 3600, assess: 3, outside: 8000, dark: 0.15, light: 0.36, home: 150, evening: 50 };
const RANGE = { lab: [15, 50], pulse: [3000, 5900], assess: [1, 5], outside: [2000, 20000], home: [50, 500], evening: [20, 150] };
const GROUPS = [
  { id: '0', name: 'No night shift yet', scheduled: true, nights: [], off: [], end: 23, n: 11, base: 21 + 0 / 60, final: 21.5, sd: 28 / 60 },
  { id: '1', name: '2 nights', scheduled: true, nights: [23, 24], off: [], end: 25, n: 11, pulses: [5, 15], base: 21.4, final: 24.6, sd: 84 / 60 },
  { id: '2a', name: '3 nights, 2 days off', scheduled: true, nights: [23, 24, 25], off: [26, 27], end: 28, n: 9, pulses: [5, 15], base: 20.8, final: 24 + 59 / 60, sd: 72 / 60 },
  { id: '2b', name: '3 nights, 2 days off, longer light', scheduled: true, nights: [23, 24, 25], off: [26, 27], end: 28, n: 10, pulses: [6, 20], base: 20.15, final: 23 + 55 / 60, sd: 102 / 60 },
  { id: '3', name: '3 nights, 2 off, 4 nights', scheduled: true, nights: [23, 24, 25, 28, 29, 30, 31], off: [26, 27], end: 32, n: 12, pulses: [5, 15], base: 20 + 58 / 60, final: 28 + 34 / 60, sd: 96 / 60 },
  { id: '4', name: '3 nights, 2 off, 5 nights, 2 off', scheduled: true, nights: [23, 24, 25, 28, 29, 30, 31, 32], off: [26, 27, 33, 34], end: 35, n: 9, pulses: [4, 15], base: 21.3, final: 27 + 22 / 60, sd: 120 / 60 },
  { id: '1c', name: '2 nights, own habits', nights: [23, 24], off: [], end: 25, n: 12, base: 21, final: 21.8, sd: 78 / 60 },
  { id: '2c', name: '3 nights, 2 days off, own habits', nights: [23, 24, 25], off: [26, 27], end: 28, n: 12, base: 20 + 59 / 60, final: 22, sd: 108 / 60 },
  { id: '3c', name: '3 nights, 2 off, 4 nights, own habits', nights: [23, 24, 25, 28, 29, 30, 31], off: [26, 27], end: 32, n: 12, base: 21 + 4 / 60, final: 24 + 39 / 60, sd: 174 / 60 },
  { id: '4c', name: '3 nights, 2 off, 5 nights, 2 off, own habits', nights: [23, 24, 25, 28, 29, 30, 31, 32], off: [26, 27, 33, 34], end: 35, n: 10, base: 20.65, final: 23.4, sd: 228 / 60 },
];
function blocks(g, L) {
  const b = [], H = (d, h) => (d - 1) * 24 + h, exp = g.scheduled, end = g.end;
  for (let d = 1; d <= end + 2; d++) b.push([H(d, 7), H(d, 18), L.home], [H(d, 18), H(d, 31), L.evening]); // awake at home unless something below says otherwise
  const mornings = (d) => b.push([H(d, 23), H(d + 1, 7), 0], [H(d + 1, 8.25), H(d + 1, 8.5), L.outside * L.dark]);
  for (let d = 0; d < 23; d++) if (d !== 15) mornings(d);
  b.push([H(15, 15.5), H(16, 12), L.assess]); // baseline assessment, awake in dim light
  for (const d of g.nights) {
    const last = !g.nights.includes(d + 1);
    b.push([H(d, 22.5), H(d + 1, 7), L.lab]);
    if (exp) {
      const [k, m] = g.pulses, first = m === 15 ? 0.75 : 40 / 60;
      for (let i = 0; i < k; i++) b.push([H(d + 1, first + i), H(d + 1, first + i + m / 60), L.pulse]);
      const wake = last ? 13.5 : 15.5;
      b.push([H(d + 1, 7), H(d + 1, 8.5), L.evening], [H(d + 1, 7.5), H(d + 1, 7.5 + 13 / 60), L.outside * L.dark], [H(d + 1, 8.5), H(d + 1, wake), 0], [H(d + 1, wake + 0.5), H(d + 1, wake + 0.5 + 28 / 60), L.outside * L.dark]);
      if (last) b.push([H(d + 1, 23), H(d + 2, 0), L.evening]);
    } else b.push([H(d + 1, 7.5), H(d + 1, 7.5 + 23 / 60), L.outside * L.light], [H(d + 1, 9), H(d + 1, 16), 0]);
  }
  for (const d of g.off) b.push(...(exp ? [[H(d + 1, 0), H(d + 1, 3), L.evening], [H(d + 1, 3), H(d + 1, 12), 0], [H(d + 1, 12.5), H(d + 1, 12.5 + 28 / 60), L.outside * L.dark]]
    : [[H(d + 1, 0), H(d + 1, 8.5), 0], [H(d + 1, 9), H(d + 1, 9 + 23 / 60), L.outside * L.light]]));
  b.push([H(end, 18), H(end + 1, 42), L.assess]);
  return b;
}
const api = { BASE, RANGE, GROUPS, blocks };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Days = api;
})(typeof self !== 'undefined' ? self : this);
