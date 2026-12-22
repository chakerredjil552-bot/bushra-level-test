# Bushra's School: language level test

A free placement test for English, French, Spanish and German. It runs entirely
in the browser: no server, no account, no database. The site is in Arabic,
French and English.

- English and French: 12 levels (A1.1, A1.2 … C2.2)
- Spanish and German: 6 levels (A1 … C2)

## Run it

```
node tools/serve.mjs
```

Then open http://localhost:4173.

## Put it online

The site is live at https://chakerredjil552-bot.github.io/bushra-level-test/ .
Every push to `main` republishes it (`.github/workflows/pages.yml`).

To host it elsewhere, publish only the **`public/`** folder. The other folders hold the readable
questions and answers. Cloudflare Pages, Netlify and Vercel can deploy from a
private GitHub repo: no build command, output directory `public`.

## How the level is found

There are two tests, with a time limit per part, no pause and no going back:

| | Standard | Quick |
|---|---|---|
| Grammar and vocabulary | none | 24 questions, 12 min |
| Reading | 9 texts, 36 questions, 25 min | 2 texts, 8 questions, 9 min |
| Listening | 9 recordings, 36 questions, 25 min | 2 recordings, 8 questions, 9 min |
| Total | 72 questions, 50 min | 40 questions, 30 min |

**Standard test.** It follows the published method of the EF SET (multistage
adaptive, two receptive skills, 0 to 100 scale). The questions and recordings are
our own; nothing is copied from EF.

1. Each skill starts in the middle, around B1.
2. After three texts the next three are made easier or harder, twice.
3. Reading and listening are each scored from 0 to 100. The overall score is
   their average, rounded down.

| A1 | A2 | B1 | B2 | C1 | C2 |
|---|---|---|---|---|---|
| 1-30 | 31-40 | 41-50 | 51-60 | 61-70 | 71-100 |

English and French cut each band in half (B1.1 = 41-45, B1.2 = 46-50).

**Quick test.** It starts around A2 and adapts after every question or text. All
answers together give the level.

Both allow for lucky guesses (4 choices = 25%). If time runs out, the level comes
from the answers given, lowered by up to half a level in proportion to the
questions left. Fewer than 5 answers give no level.

**Advice.** The result names the level to start at, the skill to focus on, topics to
study first and how to train (`public/js/advice.js`). A skill is called weak only
when it is clearly behind the others; if it is far behind, the student is told to
start one step lower.

`node tools/simulate.mjs` sends simulated students through the real test:

| Exact level found | Standard | Quick |
|---|---|---|
| English, French (12 levels) | 66 to 72% | 62 to 72% |
| Spanish, German (6 levels) | 84 to 86% | 83 to 85% |

At least 99% land within one step. The lower figures allow for questions that are about
half a level harder or easier than their label. The standard test's advantage is
mostly in telling reading and listening apart.

**These are simulations, not real students.** The questions
have not been tried on real students yet. Compare the first results with a
teacher's opinion and move any question that turns out too easy or too hard.
Speaking and writing are not tested.

## Protection

| Event | What happens |
|---|---|
| Switching tab or app, locking the phone, closing or reloading | Test cancelled, restart with different questions |
| Window loses focus | Questions hidden, warning, 4 seconds to return |
| Leaving full screen | Questions hidden, warning, 10 seconds to return |
| PrintScreen, Win+Shift / Cmd+Shift, 3-finger swipe, printing | Questions hidden, warning |
| Copy, right-click, text selection, automatic translation | Blocked |
| Third warning | Test cancelled |

A website **cannot** block a phone's own screenshot buttons, or a photo taken
with another phone. The student's name and the time are printed across every
question instead. Someone technical can also dig the answers out of the page,
because everything runs on their device.

## Check a student's message

Open the site with `#check` at the end of the address and paste the whole
message. It says whether the name, level, score, starting level, date or warnings were changed. This
catches ordinary editing; it is not cryptographic proof.

## Change things

- Phone, social links, timings, number of questions: `public/js/config.js`
- Texts of the site: `public/js/i18n.js`
- Advice: `public/js/advice.js`
- Questions: `bank/*.txt` (the first choice is the right one; the site shuffles
  them), then `node tools/build.mjs`
- Recordings, after changing a listening text: delete its MP3 in `public/audio/`,
  then `node tools/voices.mjs <piper> <voices folder>`

## Credits

Voices made with [Piper](https://github.com/rhasspy/piper): Alba (CC BY 4.0),
LJSpeech (public domain), SIWIS (CC BY 4.0), davefx (CC0), Thorsten (CC0).
Font: Alexandria (SIL Open Font License).
