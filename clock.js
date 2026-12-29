/* The body clock as a crowd of neurons.
   Single population model of Hannay, Booth and Forger (2019), J Biol Rhythms 34(6), doi 10.1177/0748730419878298.
   Parameter values as in the open package "circadian" (Arcascope, MIT licence). Written again here, checked against that package.
   Four more published models stand next to it, because the comparison with real night shift studies decides which one to trust:
   Forger, Jewett, Kronauer (1999); Jewett, Forger, Kronauer (1999); St. Hilaire et al. (2007), which also counts sleep and
   waking; and the two population model of Hannay et al. (2019), with a group of neurons that sees light and one that does not.
   State of Hannay19: R how well the neurons keep time together (0 to 1), psi their mean phase (pi = low point), n the part of the light path in use.
   Light is in lux at the eye. Time is in hours. No dependencies; runs in the page and in Node. */
(function (root) {
  'use strict';
  const H = { tau: 23.84, K: 0.06358, gamma: 0.024, Beta1: -0.09318, A1: 0.3855, A2: 0.1977, BetaL1: -0.0026, BetaL2: -0.957756, sigma: 0.0400692, G: 33.75, alpha0: 0.05, delta: 0.0075, p: 1.5, I0: 9325 };
  const T = { tauV: 24.25, tauD: 24.0, Kvv: 0.05, Kdd: 0.04, Kvd: 0.05, Kdv: 0.01, gamma: 0.024, A1: 0.440068, A2: 0.159136, BetaL: 0.06452, BetaL2: -1.38935, sigma: 0.0477375, G: 33.75, alpha0: 0.05, delta: 0.0075, p: 1.5, I0: 9325 };
  const J = { taux: 24.2, mu: 0.13, G: 19.875, beta: 0.013, k: 0.55, q: 1 / 3, I0: 9500, p: 0.6, alpha0: 0.16 };
  const S = { taux: 24.2, mu: 0.13, G: 37, beta: 0.007, k: 0.55, q: 1 / 3, rho: 0.032, I0: 9500, p: 0.5, alpha0: 0.1 };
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
    low: (a, b) => low(1)(a, b),
    amp: (s) => s[0], phase: (s) => turn(s[1]),
  };
  const low = (at) => (a, b) => { const f = (x) => (x - Math.PI) / (2 * Math.PI), i = Math.floor(f(a[at])), j = Math.floor(f(b[at])); return j > i ? ((j * 2 * Math.PI + Math.PI) - a[at]) / (b[at] - a[at]) : -1; };
  const turn = (x) => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const two = {
    name: 'Hannay19TP', start: [0.82423745, 0.82304996, 1.75233424, 1.863457, 0.52318122], par: T, low: low(2), amp: (s) => s[0], phase: (s) => turn(s[2]),
    rate(s, lux, q) {
      const [V, D, v, d, n] = s, Lp = Math.pow(lux, q.p), alpha = q.alpha0 * Lp / (Lp + q.I0), B = q.G * (1 - n) * alpha, V4 = Math.pow(V, 4), V8 = V4 * V4, D4 = Math.pow(D, 4);
      const amp = q.A1 * 0.5 * B * (1 - V4) * Math.cos(v + q.BetaL) + q.A2 * 0.5 * B * V * (1 - V8) * Math.cos(2 * v + q.BetaL2);
      const pha = q.sigma * B - q.A1 * B * 0.5 * (V * V * V + 1 / V) * Math.sin(v + q.BetaL) - q.A2 * B * 0.5 * (1 + V8) * Math.sin(2 * v + q.BetaL2);
      return [-q.gamma * V + q.Kvv / 2 * V * (1 - V4) + q.Kdv / 2 * D * (1 - V4) * Math.cos(d - v) + amp, -q.gamma * D + q.Kdd / 2 * D * (1 - D4) + q.Kvd / 2 * V * (1 - D4) * Math.cos(d - v),
        2 * Math.PI / q.tauV + q.Kdv / 2 * D * (V * V * V + 1 / V) * Math.sin(d - v) + pha, 2 * Math.PI / q.tauD - q.Kvd / 2 * V * (D * D * D + 1 / D) * Math.sin(d - v), 60 * (alpha * (1 - n) - q.delta * n)];
    },
  };
  const wave = (x) => x / 3 + 4 / 3 * x * x * x - 256 / 105 * Math.pow(x, 7);
  const circle = { amp: (s) => Math.hypot(s[0], s[1]), phase: (s) => turn(Math.atan2(-s[1], s[0])) };
  const jewett = {
    name: 'Jewett99', start: [-0.10097101, -1.21985662, 0.50529415], par: J, ...circle, after: 0.8,
    rate(s, lux, q) {
      const [x, c, n] = s, alpha = q.alpha0 * Math.pow(lux / q.I0, q.p), B = q.G * (1 - n) * alpha * (1 - 0.4 * x) * (1 - 0.4 * c);
      return [Math.PI / 12 * (c + q.mu * wave(x) + B), Math.PI / 12 * (q.q * B * c - x * (Math.pow(24 / (0.99729 * q.taux), 2) + q.k * B)), 60 * (alpha * (1 - n) - q.beta * n)];
    },
  };
  // St. Hilaire 2007: 0 lux means asleep here. The paper counts the drive from waking by the phase of the clock itself; so do we.
  const hilaire = {
    name: 'Hilaire07', start: [-0.0480751, -1.22504441, 0.51854818], par: S, ...circle, angle: 2.98, after: 0.97,
    rate(s, lux, q) {
      const [x, c, n] = s, alpha = q.alpha0 * Math.pow(lux / q.I0, q.p) * (lux / (lux + 100)), B = q.G * (1 - n) * alpha * (1 - 0.4 * x) * (1 - 0.4 * c);
      const since = (((Math.atan2(-c, x) - 2.98) * 12 / Math.PI - 0.97) % 24 + 24) % 24, asleep = lux > 0 ? 0 : 1; // hours after the low point
      const drive = q.rho * (since > 16.5 && since < 21 ? 1 / 3 : 1 / 3 - asleep) * (1 - Math.tanh(10 * x));
      return [Math.PI / 12 * (c + q.mu * wave(x) + B + drive), Math.PI / 12 * (q.q * B * c - x * (Math.pow(24 / (0.99729 * q.taux), 2) + q.k * B)), 60 * (alpha * (1 - n) - q.beta * n)];
    },
  };
  const forger = {
    name: 'Forger99', start: [-0.0843259, -1.09607546, 0.45584306], par: F,
    rate(s, lux, q) {
      const [x, c, n] = s, alpha = q.alpha0 * Math.pow(lux / q.I0, q.p), B = q.G * (1 - n) * alpha * (1 - 0.4 * x) * (1 - 0.4 * c);
      return [Math.PI / 12 * (c + B), Math.PI / 12 * (q.mu * (c - 4 / 3 * c * c * c) - x * (Math.pow(24 / (0.99669 * q.taux), 2) + q.k * B)), 60 * (alpha * (1 - n) - q.beta * n)];
    },
    ...circle,
  };

  function step(m, s, h, a, b, c, q) { // Runge-Kutta 4; light at the start, the middle and the end of the step
    const N = s.length, mix = (k, f) => { const y = new Array(N); for (let i = 0; i < N; i++) y[i] = s[i] + f * k[i]; return y; };
    const k1 = m.rate(s, a, q), k2 = m.rate(mix(k1, h / 2), b, q), k3 = m.rate(mix(k2, h / 2), b, q), k4 = m.rate(mix(k3, h), c, q), y = new Array(N);
    for (let i = 0; i < N; i++) y[i] = s[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return y;
  }

  /* light(t) gives lux at hour t. Hour 0 is midnight. Returns the low points and, on request, a trace. */
  function run({ model = hannay, light, from = 0, to, state = model.start, par, dt = 1 / 30, keep = 0 }) {
    const q = { ...model.par, ...par }, lows = [], found = [], trace = [], N = Math.round((to - from) / dt), every = keep ? Math.round(keep / dt) : 0;
    let s = state.slice(), before = null;
    for (let i = 0; i < N; i++) {
      const t = from + i * dt;
      if (every && i % every === 0) trace.push([t, model.amp(s), model.phase(s), s]);
      const e = 1e-6, nx = step(model, s, dt, light(t + e), light(t + dt / 2), light(t + dt - e), q);
      if (model.low) { const f = model.low(s, nx); if (f >= 0) lows.push(t + f * dt); } // phase models
      else if (model.angle) { // St. Hilaire: 0.97 h after the phase angle of x and xc passes 2.98 rad
        const u = turn(model.phase(s) - model.angle), v = turn(model.phase(nx) - model.angle);
        if (u > 5 && v < 1) lows.push(t + (2 * Math.PI - u) / (2 * Math.PI - u + v) * dt + model.after);
      } else { // the others: the minimum of x, for Jewett 0.8 h later
        if (before && before[0] > s[0] && nx[0] >= s[0]) found.push([t + dt / 2 * (before[0] - nx[0]) / (before[0] - 2 * s[0] + nx[0]) + (model.after || 0), s[0]]);
        before = s;
      }
      s = nx;
    }
    // a bright pulse can make small extra minima: of those closer than 13 hours to each other only the deepest counts
    if (!model.low && !model.angle) for (const [t] of found.sort((x, y) => x[1] - y[1])) if (lows.every((x) => Math.abs(x - t) >= 13)) lows.push(t);
    return { lows: lows.sort((x, y) => x - y), trace, state: s };
  }

  /* a day plan as blocks [start, end, lux] in hours; later blocks win over earlier ones */
  function plan(blocks, other = 0) {
    const cut = [...new Set(blocks.flatMap((b) => [b[0], b[1]]))].sort((x, y) => x - y);
    const val = cut.map((c, i) => { const mid = (c + (cut[i + 1] ?? c)) / 2; let v = other; for (const b of blocks) if (mid >= b[0] && mid < b[1]) v = b[2]; return v; });
    return (t) => { let lo = 0, hi = cut.length - 1; if (!cut.length || t < cut[0] || t >= cut[hi]) return other; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cut[m] <= t) lo = m; else hi = m - 1; } return val[lo]; };
  }
  const clock = (t) => ((t % 24) + 24) % 24;
  const hhmm = (t) => { const m = Math.round(clock(t) * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const api = { hannay, two, forger, jewett, hilaire, run, plan, clock, hhmm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Clock = api;
})(typeof self !== 'undefined' ? self : this);
