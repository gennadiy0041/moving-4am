# Can the model predict real night shift studies?

Written and committed before the comparison was run. The measured values were known when this was written, so this is not a blind prediction. What it does prevent is a later choice of light levels that happen to fit.

## Data

Five studies of one group (Smith, Lee, Revell, Fogg, Eastman; Rush University, Chicago). Final report of grant R01 OH003954, https://stacks.cdc.gov/view/cdc/218588 , Table 1 and the methods. Healthy young adults, night shifts 23:00 to 07:00 in a laboratory, sleep at home. The melatonin onset in dim light (DLMO) was measured before and at the end. The studies take the low point of the clock as DLMO + 7 hours. We do the same.

Main comparison: the groups whose sleep and light were scheduled. Study 0, and the white light groups of studies 1, 2 (two groups), 3 and 4. That is six groups.
Left out: the blue light group of study 1, because this model counts lux and not colour.
Second comparison, only as a rough check: the four control groups. Their days were not scheduled, so their light is a guess.

## Light at the eye that we assume (lux)

| What | Value | Range for the uncertainty | From |
|---|---|---|---|
| In bed, dark | 0 | 0 | windows covered with black plastic |
| Laboratory, night shift | 40 | 15 to 50 | "< 50 lux" |
| Bright pulse | 3600 | 3000 to 5900 | report 3600, study 1: 3000 to 5910 |
| Phase assessment | 3 | 1 to 5 | "< 5 lux" |
| Outside, before the sunglasses | 8000 | 2000 to 20000 | our guess for summer in Chicago |
| Dark sunglasses let through | 0.15 | fixed | measured in the studies |
| Light sunglasses let through | 0.36 | fixed | measured in the studies |
| Home and day shift, 07:00 to 18:00 | 150 | 50 to 500 | our guess |
| Home in the evening, from 18:00 | 50 | 20 to 150 | our guess |

Outside: baseline mornings 08:15 to 08:30. After a night shift 13 minutes from 07:30 (measured average 13.3 min, study 3). After the day sleep 28 minutes, starting 30 minutes after waking (measured average 28 min, study 3).
Controls: 23 minutes outside from 07:30 with light sunglasses (measured average in study 3), sleep 09:00 to 16:00 after shifts and 00:00 to 08:30 on days off (our guess).

## Rules

1. Model: Hannay, Booth and Forger 2019, single population, published parameters. Nothing is fitted. Forger 1999 as a second opinion.
2. Main number: how far the clock moved, final minus baseline, model against measured, in the six scheduled groups. We report the mean absolute error and every group.
3. Benchmark: a rule without a model, "the clock moves by the average of the other five groups". If the model is not better than this, we say so.
4. Uncertainty: 300 random draws from the ranges above (uniform in the logarithm). We show the middle 90 %.
5. No light level is changed after the result is known. If something in the code turns out wrong, the fix is listed in this file.

## Change 1, 30 December 2026, after the first run

The first run (rules above, unchanged) gave an average error of 2.8 hours for Hannay 2019 and 1.7 hours for Forger 1999. The simple benchmark had 2.1 hours. So the model with neurons failed our own test. The numbers stay in the results.

Because of this we added, openly after the fact:

- three more published models (Jewett 1999, St. Hilaire 2007, Hannay 2019 with two populations), same light, same rules;
- a second question: does a model move the clock correctly if it starts from the phase that was measured? The first test mixes two errors, a wrong phase before the first night and a wrong movement after it. In the second test each group starts on day 23 at its own measured baseline.

No light level was changed.

## Change 2, 30 December 2026: an error of ours

The papers of Jewett and St. Hilaire put the low point of the body temperature later than the minimum of the model variable x: 0.8 hours after it (Jewett), 0.97 hours after a fixed phase angle (St. Hilaire). Our first version left this out, so both models started the second test at a wrong phase. Fixed. Hannay and Forger are not affected.

## Change 3, 30 December 2026: added after the main result

- `why.js`: ten assumptions changed one at a time, to look for a mistake of ours behind the gap.
- `habits.js`: 16 plans with and without four habits. This is an experiment inside the models. It has no measured counterpart.
- `lab.js`: the laboratory light pulses. Khalsa et al. 2003 is one of the data sets the models of Hannay were fitted to, so closeness there is expected. It shows that our code does what the models should do.
