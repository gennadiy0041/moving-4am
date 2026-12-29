# Moving 4 a.m.

Can models of the body clock predict what night shifts do to people? Five published models, tested on ten groups of people who did simulated night shifts and had their melatonin measured.

**Page:** https://gennadiy0041.github.io/moving-4am/ (runs in the browser, nothing to install)

## What came out

- In the laboratory the models are close: one long light pulse delayed the clock by 2.7 hours, the models say 1.8 to 2.6.
- After two or three night shifts the clocks of real people had moved by 3.7 hours on average. The models say -0.6 to 1.5. In 300 runs with other plausible light levels no model reached any of these three groups.
- With scheduled light and seven or eight nights the three oscillator models come close (5.0 to 6.6 hours where 6.1 and 7.6 were measured). The two models built from coupled neurons do not.
- All five agree on the direction of what a worker can do: bright light at work and late sleep on days off move the clock later, going outside after waking holds it back.

That such models underestimate large delays was already seen by Stone et al. (2019) in hospital workers.

## Run it

Node 18 or newer. No packages.

```
node tests/check.js         # 28 checks
node study/lab.js           # the laboratory light pulses
node study/compare.js 300   # the ten groups, about 5 minutes; 20 instead of 300 for a quick look
node study/why.js           # one assumption changed at a time
node study/habits.js        # four habits, 16 plans
node study/build-data.js    # puts the results into the page
```

`python tests/reference.py path/to/circadian/models.py` compares four of the models with the open package [circadian](https://github.com/Arcascope/circadian).

## Files

- `clock.js` five models, a solver, a light plan
- `study/PROTOCOL.md` data, assumptions and rules, committed before the comparison was run, with every later change
- `study/days.js` the light of the ten groups, `study/*.json` the results
- `index.html`, `page.js`, `data.js` the page

## Limits

Group averages from one team, healthy young adults, simulated shifts. The light at home was not published hour by hour and is assumed. The measured values were known when the plan was written. Not medical advice.

## Who made it

Gennadiy Kozlov, final-year student of occupational safety, Kokshetau, Kazakhstan, for the NeuroQuest hackathon, December 2026. Code, analysis and text were made with an AI agent, Claude Code, under his direction. Sources are listed on the page. MIT licence.
