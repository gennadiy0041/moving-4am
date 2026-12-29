/* The body clock as a crowd of neurons.
   Single population model of Hannay, Booth and Forger (2019), J Biol Rhythms 34(6), doi 10.1177/0748730419878298.
   Parameter values as in the open package "circadian" (Arcascope, MIT licence). Written again here, checked against that package.
   Also Forger, Jewett and Kronauer (1999), an older model without neurons, as a second opinion.
   State of Hannay19: R how well the neurons keep time together (0 to 1), psi their mean phase (pi = low point), n the part of the light path in use.
   Light is in lux at the eye. Time is in hours. No dependencies; runs in the page and in Node. */
(function (root) {
  'use strict';
  const H = { tau: 23.84, K: 0.06358, gamma: 0.024, Beta1: -0.09318, A1: 0.3855, A2: 0.1977, BetaL1: -0.0026, BetaL2: -0.957756, sigma: 0.0400692, G: 33.75, alpha0: 0.05, delta: 0.0075, p: 1.5, I0: 9325 };
  const F = { taux: 24.2, mu: 0.23, G: 33.75, alpha0: 0.05, beta: 0.0075, p: 0.5, I0: 9500, k: 0.55 };

  const hannay = {
    name: 'Hannay19', start: [0.82041911, 1.71383697, 0.52318122], par: H,
    rate(s, lux, q) {
      const [R, psi, n] = s, Lp = Math.pow(lux, q.p), alpha = q.alpha0 * Lp / (Lp + q.I0), B = q.G * (1 - n) * alpha, R3 = R * R * R, R4 = R3 * R, R8 = R4 * R4;
      const amp = q.A1 * 0.5 * B * (1 - R4) * Math.cos(psi + q.BetaL1) + q.A2 * 0.5 * B * R * (1 - R8) * Math.cos(2 * psi + q.BetaL2);
      const pha = q.sigma * B - q.A1 * B * 0.5 * (R3 + 1 / R) * Math.sin(psi + q.BetaL1) - q.A2 * B * 0.5 * (1 + R8) * Math.sin(2 * psi + q.BetaL2);
      return [-q.gamma * R + q.K * Math.cos(q.Beta1) / 2 * R * (1 - R4) + amp, 2 * Math.PI / q.tau + q.K / 2 * Math.sin(q.Beta1) * (1 + R4) + pha, 60 * (alpha * (1 - n) - q.delta * n)];
    },
    // the low point is where the mean phase passes pi; low(a, b) is the part of the step at which this happens, or -1
    low(a, b) { const f = (x) => (x - Math.PI) / (2 * Math.PI), i = Math.floor(f(a[1])), j = Math.floor(f(b[1])); return j > i ? ((j * 2 * Math.PI + Math.PI) - a[1]) / (b[1] - a[1]) : -1; },
    amp: (s) => s[0],
    phase: (s) => ((s[1] % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
  };
  const forger = {
    name: 'Forger99', start: [-0.0843259, -1.09607546, 0.45584306], par: F,
    rate(s, lux, q) {
      const [x, c, n] = s, alpha = q.alpha0 * Math.pow(lux / q.I0, q.p), B = q.G * (1 - n) * alpha * (1 - 0.4 * x) * (1 - 0.4 * c);
      return [Math.PI / 12 * (c + B), Math.PI / 12 * (q.mu * (c - 4 / 3 * c * c * c) - x * (Math.pow(24 / (0.99669 * q.taux), 2) + q.k * B)), 60 * (alpha * (1 - n) - q.beta * n)];
    },
    amp: (s) => Math.hypot(s[0], s[1]),
    phase: (s) => (Math.atan2(-s[1], s[0]) + 2 * Math.PI) % (2 * Math.PI),
  };

  function step(m, s, h, a, b, c, q) { // Runge-Kutta 4; light at the start, the middle and the end of the step
    const k1 = m.rate(s, a, q), k2 = m.rate(s.map((v, i) => v + h / 2 * k1[i]), b, q), k3 = m.rate(s.map((v, i) => v + h / 2 * k2[i]), b, q), k4 = m.rate(s.map((v, i) => v + h * k3[i]), c, q);
    return s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }

  /* light(t) gives lux at hour t. Hour 0 is midnight. Returns the low points and, on request, a trace. */
  function run({ model = hannay, light, from = 0, to, state = model.start, par, dt = 1 / 30, keep = 0 }) {
    const q = { ...model.par, ...par }, lows = [], trace = [], N = Math.round((to - from) / dt), every = keep ? Math.round(keep / dt) : 0;
    let s = state.slice(), before = null;
    for (let i = 0; i < N; i++) {
      const t = from + i * dt;
      if (every && i % every === 0) trace.push([t, model.amp(s), model.phase(s), s.slice()]);
      const e = 1e-6, nx = step(model, s, dt, light(t + e), light(t + dt / 2), light(t + dt - e), q);
      if (model.low) { const f = model.low(s, nx); if (f >= 0) lows.push(t + f * dt); } // Hannay19
      else { if (before && before[0] > s[0] && nx[0] >= s[0]) lows.push(t + dt / 2 * (before[0] - nx[0]) / (before[0] - 2 * s[0] + nx[0])); before = s; } // Forger99: minimum of x
      s = nx;
    }
    return { lows, trace, state: s };
  }

  /* a day plan as blocks [start, end, lux] in hours; later blocks win over earlier ones */
  function plan(blocks, other = 0) {
    const cut = [...new Set(blocks.flatMap((b) => [b[0], b[1]]))].sort((x, y) => x - y);
    const val = cut.map((c, i) => { const mid = (c + (cut[i + 1] ?? c)) / 2; let v = other; for (const b of blocks) if (mid >= b[0] && mid < b[1]) v = b[2]; return v; });
    return (t) => { let lo = 0, hi = cut.length - 1; if (!cut.length || t < cut[0] || t >= cut[hi]) return other; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cut[m] <= t) lo = m; else hi = m - 1; } return val[lo]; };
  }
  const clock = (t) => ((t % 24) + 24) % 24;
  const hhmm = (t) => { const m = Math.round(clock(t) * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const api = { hannay, forger, run, plan, clock, hhmm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Clock = api;
})(typeof self !== 'undefined' ? self : this);
