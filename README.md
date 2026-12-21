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

Publish only the **`public/`** folder. The other folders hold the readable
questions and answers. Cloudflare Pages, Netlify and Vercel can deploy from a
private GitHub repo: no build command, output directory `public`.

## How the level is found

1. The test starts around A2. A right answer brings a harder question, a wrong
   one an easier question (`public/js/engine.js`).
2. After every answer it recalculates how likely each level is, allowing for
   lucky guesses (4 choices = 25%).
3. There are two tests, with a time limit per part and no pause:

| | Quick | Full |
|---|---|---|
| Grammar and vocabulary | 24 questions, 12 min | 60 questions, 35 min |
| Reading | 8 questions, 10 min | 20 questions, 30 min |
| Listening | 8 questions, 8 min | 20 questions, 25 min |
| Total | 40 questions, 30 min | 100 questions, 1 h 30 |

If time runs out, the level comes from the answers given, lowered by up to half
a level in proportion to the questions left. Fewer than 5 answers give no level.

`node tools/simulate.mjs` sends simulated students through the real test:

| Exact level found | Quick | Full |
|---|---|---|
| English, French (12 levels) | 64 to 73% | 76 to 82% |
| Spanish, German (6 levels) | 83 to 87% | 88 to 92% |

At least 99% land within one step. The lower figures allow for questions that are about
half a level harder or easier than their label.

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
message. It says whether the name, level, date or warnings were changed. This
catches ordinary editing; it is not cryptographic proof.

## Change things

- Phone, social links, timings, number of questions: `public/js/config.js`
- Texts of the site: `public/js/i18n.js`
- Questions: `bank/*.txt` (the first choice is the right one; the site shuffles
  them), then `node tools/build.mjs`
- Recordings, after changing a listening text: delete its MP3 in `public/audio/`,
  then `node tools/voices.mjs <piper> <voices folder>`

## Credits

Voices made with [Piper](https://github.com/rhasspy/piper): Alba (CC BY 4.0),
LJSpeech (public domain), SIWIS (CC BY 4.0), davefx (CC0), Thorsten (CC0).
Font: Alexandria (SIL Open Font License).
