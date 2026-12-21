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
3. Everyone answers 40 questions: 24 grammar/vocabulary (12 min), 4 texts with
   2 questions each (10 min), 4 recordings with 2 questions each (8 min).

`node tools/simulate.mjs` sends simulated students through the real test. They
get the exact level about 69% of the time with 12 levels and 85% with 6, and
practically always land within one step.

**These figures assume each question is as hard as its label.** The questions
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
- Recordings, after changing a listening text: `node tools/voices.mjs`

## Credits

Voices made with [Piper](https://github.com/rhasspy/piper): Alba (CC BY 4.0),
LJSpeech (public domain), SIWIS (CC BY 4.0), davefx (CC0), Thorsten (CC0).
Font: Cairo (SIL Open Font License).
