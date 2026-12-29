/* Charts and the night by night view. No libraries. */
(function () {
  'use strict';
  const C = self.Clock, D = self.Days, HB = self.Habits, R = self.DATA, $ = (id) => document.getElementById(id);
  const MODELS = [
    { m: C.hannay, id: 'Hannay19', name: 'Hannay 2019, one group', cells: true },
    { m: C.two, id: 'Hannay19TP', name: 'Hannay 2019, two groups', cells: true },
    { m: C.forger, id: 'Forger99', name: 'Forger 1999' },
    { m: C.jewett, id: 'Jewett99', name: 'Jewett 1999' },
    { m: C.hilaire, id: 'Hilaire07', name: 'St. Hilaire 2007' },
  ];
  const col = (x) => x.cells ? 'var(--cells)' : 'var(--swing)', mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const f1 = (x) => { const v = Math.abs(x) < 0.05 ? 0 : x; return (v < 0 ? '−' : '') + Math.abs(v).toFixed(1); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`;
  const L = (x1, y1, x2, y2, o = 'stroke="var(--line)"') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${o}/>`;
  const dot = (x, y, c, tip, r = 5.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="var(--paper)" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="13" fill="transparent" data-tip="${esc(tip)}"/>`;
  const ring = (x, y, tip, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="14" fill="transparent" data-tip="${esc(tip)}"/>`;
  const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
  const width = (el) => Math.max(300, Math.round(el.clientWidth || 320));
  const hours = (n) => `${f1(n)} hour${Math.abs(n - 1) < 0.05 ? '' : 's'}`;
  const swatch = { cells: '<li><span class="dot" style="background:var(--cells)"></span>models of coupled neurons</li>', swing: '<li><span class="dot" style="background:var(--swing)"></span>models of one oscillator</li>', real: '<li><span class="ring"></span>measured in people</li>' };
  ['key1', 'key3'].forEach((k) => { $(k).innerHTML = swatch.real + swatch.cells + swatch.swing; });
  $('key4').innerHTML = swatch.cells + swatch.swing;
  $('key2').innerHTML = '<li><span class="bar" style="background:var(--sleep)"></span>asleep in the dark</li><li><span class="bar" style="border:1.5px solid var(--ink)"></span>night shift</li><li><span class="bar" style="background:var(--light)"></span>bright light</li>' + '<li><span class="ring"></span>low point, measured</li><li><span class="dot" style="background:var(--cells)"></span>neuron models</li><li><span class="dot" style="background:var(--swing)"></span>oscillator models</li>';

  // 1. laboratory against night shift
  const early = R.results.groups.filter((g) => ['1', '2a', '2b'].includes(g.id)), realEarly = mean(early.map((g) => g.measured.shift));
  const lab = Object.fromEntries(MODELS.map((x) => [x.id, -Math.min(...R.lab.prc[x.id].map((p) => p[1]))])), night = Object.fromEntries(MODELS.map((x) => [x.id, mean(early.map((g) => g.models[x.id].moved))]));
  const nv = Object.values(night), lv = Object.values(lab);
  function drawMain() {
    const el = $('f1'), w = width(el), wide = w > 680, pw = wide ? (w - 60) / 2 : w, lo = -1, hi = 4.2, row = 34, top = 58, h1 = top + 6 * row + 34;
    const panel = (x0, y0, title, real, vals, realTip) => {
      const nameW = wide ? 178 : 158, X = (v) => x0 + nameW + (v - lo) / (hi - lo) * (pw - nameW - 44), num = (y, v, o = '') => T(x0 + pw, y + 5, f1(v), 'text-anchor="end" ' + o); let s = T(x0, y0 + 16, title, 'font-size="17" font-weight="600"') + T(x0, y0 + 38, 'hours later', 'fill="var(--soft)"');
      for (let v = 0; v <= 4; v++) s += L(X(v), y0 + top - 8, X(v), y0 + top + 6 * row - 8, v ? undefined : 'stroke="var(--soft)"') + T(X(v), y0 + top + 6 * row + 10, v, 'text-anchor="middle" fill="var(--soft)"');
      s += L(X(real), y0 + top - 8, X(real), y0 + top + 6 * row - 8, 'stroke="var(--ink)" stroke-dasharray="3 4"');
      const y = (i) => y0 + top + 8 + i * row;
      s += T(x0, y(0) + 5, 'Measured', 'font-weight="600"') + ring(X(real), y(0), realTip) + num(y(0), real, 'font-weight="600"');
      MODELS.forEach((m, i) => { s += T(x0, y(i + 1) + 5, m.name) + L(X(vals[m.id]), y(i + 1), X(real), y(i + 1), `stroke="${col(m)}" stroke-width="2"`) + dot(X(vals[m.id]), y(i + 1), col(m), `${m.name}: ${hours(vals[m.id])}, measured ${f1(real)}`) + num(y(i + 1), vals[m.id]); });
      return s;
    };
    el.innerHTML = svg(w, wide ? h1 : 2 * h1 + 24, 'Two dot plots. In the laboratory the models are close to the measured delay. After two or three night shifts all five are far below it.',
      panel(0, 0, 'One light pulse in the laboratory', 2.7, lab, 'Khalsa et al. 2003: largest delay 2.7 hours') + panel(wide ? pw + 60 : 0, wide ? 0 : h1 + 24, 'After two or three night shifts', realEarly, night, `Three groups: ${early.map((g) => f1(g.measured.shift)).join(', ')} hours`));
  }
  $('h-main').textContent = 'Close in the laboratory, far too slow on the night shift';
  const err = R.results.error, best = MODELS.map((x) => [x, err[x.id].fromMeasured]).sort((a, b) => a[1] - b[1]);
  $('t-main').innerHTML = `In the laboratory the models find a delay of ${f1(Math.min(...lv))} to ${f1(Math.max(...lv))} hours where 2.7 was measured. After two or three night shifts the clocks of real people had moved by ${f1(realEarly)} hours. The models say ${f1(Math.min(...nv))} to ${f1(Math.max(...nv))}. ` + (early.every((g) => MODELS.every((m) => g.models[m.id].reach === 0)) ? `In ${R.results.draws} runs with other plausible light levels, no model reached the measured value of any of these three groups.` : `In ${R.results.draws} runs with other plausible light levels, the models reached the measured value of one of these three groups in at most ${Math.ceil(100 * Math.max(...early.flatMap((g) => MODELS.map((m) => g.models[m.id].reach))))} % of runs.`);
  $('m37').textContent = f1(realEarly);

  // 2. night by night
  const HNAMES = HB.HABITS, state = { who: '3', night: 0, f: { work: true, glasses: true, dayoff: true, walk: false } }, FIRST = 22;
  $('who').innerHTML = '<optgroup label="Scheduled sleep and light">' + D.GROUPS.filter((g) => g.scheduled).map((g) => `<option value="${g.id}">${g.name} (${g.n} people)</option>`).join('') + '</optgroup><optgroup label="Own habits after the shift">' + D.GROUPS.filter((g) => !g.scheduled).map((g) => `<option value="${g.id}">${g.name} (${g.n} people)</option>`).join('') + '</optgroup><optgroup label="Try it"><option value="own">Your own week: 3 nights, 2 off, 4 nights</option></optgroup>';
  $('who').value = state.who;
  $('habits').innerHTML = Object.entries(HNAMES).map(([k, v]) => `<label title="${esc(v[1])}"><input type="checkbox" data-k="${k}" ${state.f[k] ? 'checked' : ''}><span>${v[0]}</span></label>`).join('');
  let now = null;
  function compute() {
    const own = state.who === 'own', g = own ? { name: 'own', nights: HB.NIGHTS, off: HB.OFF, end: 32, base: 21 } : D.GROUPS.find((x) => x.id === state.who);
    const blocks = own ? HB.habitPlan(state.f) : D.blocks(g, D.BASE), light = C.plan(blocks), to = g.end * 24 + 26;
    const runs = MODELS.map((x) => HB.follow(x.m, light, g.base, to));
    const lows = runs.map((r) => r.lows.map((t, i) => ({ night: 23 + i, t, move: r.moves[i] }))); // the first low point belongs to the first night
    now = { g, own, blocks, light, runs, lows, days: g.end - FIRST + 1 };
    $('night').max = now.days - 1; state.night = Math.min(state.night, now.days - 1); $('night').value = state.night; $('habits').hidden = !own;
  }
  const at = (d, h) => (d - 1) * 24 + h;
  function drawNights() {
    const el = $('f2'), w = width(el), nameW = w > 560 ? 92 : 58, row = w > 560 ? 34 : 31, top = 30, n = now.days, h = top + n * row + 8, X = (x) => nameW + (x - 18) / 24 * (w - nameW - 8);
    let s = '';
    for (let x = 18; x <= 42; x += w > 560 ? 3 : 6) s += L(X(x), top - 6, X(x), h - 6) + T(X(x), 14, String(x % 24).padStart(2, '0') + ':00', `text-anchor="${x === 42 ? 'end' : x === 18 ? 'start' : 'middle'}" fill="var(--soft)"`);
    for (let i = 0; i < n; i++) {
      const d = FIRST + i, y = top + i * row, a = at(d, 18), seg = []; let from = a, val = now.light(a + 0.01);
      const kind = (t) => { const v = now.light(t), work = now.g.nights.some((q) => t >= at(q, 23) && t < at(q, 31)); return v === 0 ? 'sleep' : v >= 1000 ? (work ? 'pulse' : 'sun') : work ? 'work' : 'home'; };
      for (let t = a, k = kind(a + 0.005), st = a; t <= a + 24; t += 1 / 60) { const q = t < a + 24 - 0.01 ? kind(t + 0.005) : 'end'; if (q !== k) { seg.push([k, st, t]); k = q; st = t; } }
      const shift = now.g.nights.includes(d), op = i <= state.night ? 1 : 0.28; s += `<g opacity="${op}">` + T(0, y + 16, shift ? `Night ${now.g.nights.indexOf(d) + 1}` : now.g.off.includes(d) ? 'Day off' : i === 0 ? 'Before' : d === now.g.end && !now.own ? 'Test' : 'After', shift ? 'font-weight="600"' : 'fill="var(--soft)"');
      if (shift) s += `<rect x="${X(23)}" y="${y + 3}" width="${X(31) - X(23)}" height="17" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/>`;
      for (const [k, p, q] of seg) { const x = X(18 + p - a), ww = X(18 + q - a) - x; if (k === 'sleep') s += `<rect x="${x}" y="${y + 3}" width="${ww}" height="17" fill="var(--sleep)"/>`; if (k === 'pulse' || k === 'sun') s += `<rect x="${x}" y="${y + 3}" width="${Math.max(3, ww)}" height="17" fill="var(--light)"/>`; }
      s += '</g>';
      if (i <= state.night) {
        const pts = MODELS.map((m, j) => [m, now.lows[j].find((q) => q.night === d)]).filter((q) => q[1]);
        pts.forEach(([m, q], j) => { const x = 18 + ((q.t - at(d, 18)) % 24 + 24) % 24; s += dot(X(x), y + 11.5, col(m), `${m.name}: low point ${C.hhmm(q.t)}, moved ${f1(q.move)} h`, 5); });
        const real = d === FIRST ? now.g.base + 7 : !now.own && d === now.g.end ? now.g.final + 7 : null;
        if (real !== null) s += ring(X(real), y + 11.5, `${now.own ? 'Start' : 'Measured'}: low point ${C.hhmm(real)}`);
      }
    }
    el.innerHTML = svg(w, h, 'One row for each night, from 18:00 to 18:00. Bars show sleep, night shift and bright light; dots show the low point of the clock.', s);
    const d = FIRST + state.night, cur = MODELS.map((m, j) => now.lows[j].find((q) => q.night === d)), g = now.g, last = !now.own && d === g.end;
    $('nightlabel').textContent = `Night ${state.night} of ${now.days - 1}`;
    const span = cur.filter(Boolean).map((q) => q.move), lo = Math.min(...span), hi = Math.max(...span);
    $('story').textContent = d === FIRST ? `Everybody starts at the same place: low point at ${C.hhmm(g.base + 7)}${now.own ? '.' : ', as measured in this group.'}` : `The models have moved the low point by ${f1(lo)} to ${f1(hi)} hours.` + (last ? ` Measured: ${f1(g.final - g.base)} hours.` : '');
  }
  // the neurons: spread on a circle so that their mean gives the model's R and phase (a picture, not a recording)
  const N = 240, spread = Array.from({ length: N }, (_, i) => Math.tan(Math.PI * ((i + 0.5) / N - 0.5)));
  function drawCrowd(t) {
    const tr = now.runs[0].trace, q = tr[Math.min(tr.length - 1, Math.max(0, Math.round((t - tr[0][0]) / (tr[1][0] - tr[0][0]))))], k = (1 - q[1]) / (1 + q[1]), size = 260, c = size / 2, r0 = 92;
    let s = `<circle cx="${c}" cy="${c}" r="${r0}" fill="none" stroke="var(--line)"/>`;
    for (let i = 0; i < N; i++) { const a = q[2] + 2 * Math.atan(k * spread[i]) - Math.PI / 2, r = r0 + ((i * 7919) % 23) - 11; s += `<circle cx="${(c + r * Math.cos(a)).toFixed(1)}" cy="${(c + r * Math.sin(a)).toFixed(1)}" r="2.1" fill="var(--cells)"/>`; }
    const a = q[2] - Math.PI / 2; s += L(c, c, (c + q[1] * r0 * Math.cos(a)).toFixed(1), (c + q[1] * r0 * Math.sin(a)).toFixed(1), 'stroke="var(--ink)" stroke-width="3" stroke-linecap="round"') + T(c, size - 4, 'low point', 'text-anchor="middle" fill="var(--soft)"');
    $('f3').innerHTML = svg(size, size, 'Dots on a circle: neurons of the model, most of them close together.', s);
    $('crowdtext').innerHTML = `<b>${C.hhmm(t)}.</b> The clock is a crowd. Each dot is a neuron of the first Hannay model on its way round the day. The hand is their average. It has ${Math.round(100 * q[1])} % of the length it would have if all kept exactly the same time. Drawn from the model, not recorded.`;
  }
  let timer = 0;
  const still = self.matchMedia && self.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function showNight() { drawNights(); drawCrowd(Math.min(at(FIRST + state.night, 28), now.g.end * 24 + 26)); }
  function stop() { cancelAnimationFrame(timer); timer = 0; $('play').textContent = 'Play the nights'; }
  $('play').onclick = () => {
    if (timer) return stop();
    if (state.night >= now.days - 1) state.night = 0;
    $('play').textContent = 'Stop'; let t = at(FIRST + state.night, 28), before = performance.now(), shown = -1;
    const tick = (ms) => {
      t += Math.min(80, ms - before) / 1000 * (still ? 24 : 18); before = ms; const i = Math.floor((t - at(FIRST, 18)) / 24);
      if (i > now.days - 1) { state.night = now.days - 1; $('night').value = state.night; showNight(); return stop(); }
      if (i !== shown) { shown = i; state.night = i; $('night').value = i; drawNights(); }
      if (!still) drawCrowd(t); timer = requestAnimationFrame(tick);
    };
    timer = requestAnimationFrame(tick);
  };
  $('who').onchange = (e) => { stop(); state.who = e.target.value; state.night = 99; compute(); showNight(); };
  $('night').oninput = (e) => { stop(); state.night = +e.target.value; showNight(); };
  $('habits').onchange = (e) => { state.f[e.target.dataset.k] = e.target.checked; stop(); compute(); showNight(); };

  // 3. all groups
  function drawGroups() {
    const el = $('f4'), w = width(el), wide = w > 680, nameW = wide ? 300 : 0, row = wide ? 40 : 60, top = 26, lo = -2.4, hi = 8.6, X = (v) => nameW + 6 + (v - lo) / (hi - lo) * (w - nameW - 14), gs = R.results.groups, h = top + 10 * row + 74; let s = '', y = top + 14;
    for (let v = -2; v <= 8; v += 2) s += L(X(v), 20, X(v), h - 8, v ? undefined : 'stroke="var(--soft)"') + T(X(v), 12, v === 0 ? '0 h' : (v > 0 ? '+' : '−') + Math.abs(v), 'text-anchor="middle" fill="var(--soft)"');
    gs.forEach((g, i) => {
      if (i === 0 || i === 6) { s += T(0, y + 6, i ? 'Own habits after the shift' : 'Sleep and light were scheduled', 'font-weight="600"'); y += 30; }
      const cy = wide ? y : y + 26, se = g.sd / Math.sqrt(g.n), nm = g.name.replace(', own habits', ''); s += T(0, y + 5, nm, 'fill="var(--soft)"');
      MODELS.forEach((m, j) => { const q = g.models[m.id], yy = cy - 8 + j * 4; s += L(X(Math.max(lo, q.movedBand[0])), yy, X(Math.min(hi, q.movedBand[1])), yy, `stroke="${col(m)}" stroke-opacity=".45" stroke-width="1.5"`); });
      MODELS.forEach((m, j) => { const q = g.models[m.id]; s += dot(X(q.moved), cy - 8 + j * 4, col(m), `${m.name}: ${f1(q.moved)} h (${f1(q.movedBand[0])} to ${f1(q.movedBand[1])})`, 4.5); });
      s += L(X(g.measured.shift - se), cy, X(g.measured.shift + se), cy, 'stroke="var(--ink)" stroke-width="3"') + ring(X(g.measured.shift), cy, `Measured: ${f1(g.measured.shift)} h, standard error ${f1(se)} h, ${g.n} people`, 6);
      y += row;
    });
    el.innerHTML = svg(w, h, 'Dot plot of ten groups. In almost all groups the models lie left of the measured value.', s);
  }
  const head = MODELS.map((m) => `<th>${m.name}</th>`).join('');
  $('tab1').innerHTML = `<table><tr><th>Group</th><th>People</th><th>Measured, h</th>${head}</tr>${R.results.groups.map((g) => `<tr><td>${g.name}</td><td>${g.n}</td><td>${f1(g.measured.shift)}</td>${MODELS.map((m) => `<td>${f1(g.models[m.id].moved)}</td>`).join('')}</tr>`).join('')}<tr><td>Average error, scheduled groups</td><td></td><td></td>${MODELS.map((m) => `<td>${f1(err[m.id].fromMeasured)}</td>`).join('')}</tr></table>`;
  const under = R.results.groups.reduce((a, g) => a + MODELS.filter((m) => g.models[m.id].moved < g.measured.shift).length, 0);
  $('t-groups').innerHTML = `The models are below the measured value in ${under} of 50 cases. For the six groups with scheduled sleep and light, a rule without any model, "the clock moves by the average of the other five groups", is wrong by ${f1(err.benchmark)} hours. ${best[0][0].name} is wrong by ${f1(best[0][1])} hours and is the only one clearly better than this rule. The two neuron models are wrong by ${f1(err.Hannay19.fromMeasured)} and ${f1(err.Hannay19TP.fromMeasured)} hours: in the assumed light they pull the clock back to an early hour. With scheduled light, after seven or eight nights, the oscillator models come close. They are slow, not blind.`;

  // 4. habits
  const order = ['work', 'dayoff', 'glasses', 'walk'], agree = (k) => R.habits.plans.filter((p) => !p[k]).reduce((a, p) => { const o = R.habits.plans.find((q) => q[k] && order.every((y) => y === k || q[y] === p[y])); return a + MODELS.filter((m) => o.move[m.id] > p.move[m.id]).length; }, 0);
  const by = (id) => R.results.groups.find((g) => g.id === id).measured.shift, pairs = [['1', '1c'], ['2a', '2c'], ['2b', '2c'], ['3', '3c'], ['4', '4c']].filter(([a, b]) => by(a) > by(b)).length;
  function drawHabits() {
    const el = $('f5'), w = width(el), wide = w > 680, nameW = wide ? 250 : 0, row = wide ? 44 : 62, top = 26, lo = -2.6, hi = 4.2, X = (v) => nameW + 6 + (v - lo) / (hi - lo) * (w - nameW - 14), h = top + 4 * row + 12; let s = '';
    for (let v = -2; v <= 4; v++) s += L(X(v), 20, X(v), h - 6, v ? undefined : 'stroke="var(--soft)"') + T(X(v), 12, v === 0 ? '0 h' : (v > 0 ? '+' : '−') + Math.abs(v), 'text-anchor="middle" fill="var(--soft)"');
    order.forEach((k, i) => { const y = top + 20 + i * row, cy = wide ? y : y + 24; s += T(0, y + 5, HNAMES[k][0][0].toUpperCase() + HNAMES[k][0].slice(1)); MODELS.forEach((m, j) => { s += dot(X(R.habits.effect[k][m.id]), cy - 6 + j * 3, col(m), `${m.name}: ${R.habits.effect[k][m.id] > 0 ? '+' : ''}${f1(R.habits.effect[k][m.id])} h`); }); });
    el.innerHTML = svg(w, h, 'Average change in the move of the clock for four habits and five models.', s);
  }
  $('t-habits').textContent = `Which habit moves the clock, and which way? Here the five models give one answer. Bright light at work moved the low point later in ${agree('work')} of 40 comparisons, late sleep on days off in ${agree('dayoff')} of 40, dark glasses on the way home in ${agree('glasses')} of 40, but only by a little. Going outside after waking held it back in ${40 - agree('walk')} of 40. The authors of the studies used exactly that as a brake. In the people, too, the groups with scheduled sleep and light moved further than the groups with their own habits, in all ${pairs} pairs.`;

  // 5. checks
  const early5 = (n) => MODELS.map((m) => `<td>${f1(R.why[n][m.id].early)}</td>`).join('');
  $('tab2').innerHTML = `<table><tr><th>Move after two or three nights, hours</th>${head}</tr>${Object.keys(R.why).map((n) => `<tr><td>${n === 'as planned' ? 'As planned' : n[0].toUpperCase() + n.slice(1)}</td>${early5(n)}</tr>`).join('')}</table>`;
  const top1 = Object.entries(R.why).flatMap(([n, v]) => MODELS.map((m) => [n, m.name, v[m.id].early])).sort((a, b) => b[2] - a[2])[0];
  $('t-why').textContent = `No single change closes the gap. The closest is ${top1[1]} with the ${top1[0].replace(', not 7', ' instead of 7')}: ${f1(top1[2])} hours. Two changes together might do it, so the timing of the low point and the light in the evening at home are the first things to measure better.`;

  // pointer notes
  const tip = $('tip');
  document.addEventListener('pointermove', (e) => { const q = e.target.dataset && e.target.dataset.tip; if (!q) { tip.style.opacity = 0; return; } tip.textContent = q; tip.style.opacity = 1; const b = tip.getBoundingClientRect(); tip.style.left = Math.max(6, Math.min(innerWidth - b.width - 6, e.clientX + 14)) + 'px'; tip.style.top = Math.max(6, e.clientY - b.height - 12) + 'px'; });
  addEventListener('scroll', () => { tip.style.opacity = 0; }, { passive: true });

  function all() { drawMain(); drawGroups(); drawHabits(); drawNights(); }
  state.night = 99; compute(); showNight(); all();
  let last = innerWidth; addEventListener('resize', () => { if (innerWidth !== last) { last = innerWidth; all(); } });
})();
