# Bushra's School: language level test

A free placement test for English, French, Spanish and German. It runs entirely in the browser:
no server, no account, no database. The site is in Arabic, French and English.

## Run it

```
node tools/serve.mjs
```

Then open http://localhost:4173.

## Put it online

The site is live at https://chakerredjil552-bot.github.io/bushra-level-test/ .
Every push to `main` republishes it (`.github/workflows/pages.yml`). To host it elsewhere, publish only
the **`public/`** folder.

## What a level means

You have a level when you know at least **60%** of its questions, luck removed, as in official exams.
The result also names the group to join: what comes *after* the level already passed (A1.1 to C2.2 in English and
French, A1 to C2 in Spanish and German). `A0` means "not yet A1".

## How the level is found (`public/js/engine.js`)

| | Full test | Quick test |
|---|---|---|
| Grammar and vocabulary | 16 to 30 questions, 15 min | 16 to 26, 13 min |
| Reading | 12 to 24 questions, 25 min | 8 to 12, 12 min |
| Listening | 12 to 24 questions, 20 min | 8 to 12, 10 min |

- Each question comes from the level we are least sure about. A part stops early when the level is clear.
- **Luck.** With 4 choices a guess is right 1 time in 4. We estimate from the person's own answers how often they
  guess, so "I don't know" and guessing lead to the same level.
- **Time.** The clock never lowers the level: only the answers given count. Fewer than 20 answers give no level.
- Questions already seen on the same device come back last.

`node tools/simulate.mjs fr std 100` sends simulated people through the real engine and questions.
People clearly in a level get exactly that level 95 to 98% of the time in the full test and 90 to 96% in the quick
test; about 85% when people right on a border are included. Nobody was two levels off.

**These are simulations, not real students.** How hard each question is was estimated, not measured. Compare the first
results with a teacher's opinion, and move any question that turns out too easy or too hard.

## Questions (`bank/`)

- `<lang>-use.txt` grammar and vocabulary, written by Claude (AI).
- `<lang>-texts.txt` texts and recordings, written by Claude (AI), except where a line `=` names an author.
- `<lang>-belebele.txt` real questions from Belebele.

The first choice is the right one; the site shuffles them. After a change run `node tools/build.mjs`: it also refuses
repeated choices, missing recordings and answers that stand out by their length.
To record a changed listening text, delete its MP3 in `public/audio/`, then
`node tools/voices.mjs <piper> <voices folder>`.

## Sources and licences

| Source | Used for | Licence |
|---|---|---|
| [Belebele](https://github.com/facebookresearch/belebele) (Bandarkar et al., Meta), texts from Wikinews, Wikibooks, Wikivoyage | 24 texts, 48 questions per language, B1 to C1. Level set by us, small typing errors corrected | CC BY-SA 4.0 (`bank/*-belebele.txt` stays under it) |
| [2M-Belebele](https://huggingface.co/datasets/facebook/2M-Belebele), [FLEURS](https://huggingface.co/datasets/google/fleurs) | 9 recordings per language read by people. Sentences joined, noise and volume adjusted | CC BY-SA 4.0, CC BY 4.0 |
| Alain, *Propos sur le bonheur* (1928) | 2 French C2 texts | Public domain |
| G. K. Chesterton, *All Things Considered* (1908) | 2 English C2 texts | Public domain |
| M. J. de Larra, *Vuelva usted mañana* (1833) | 2 Spanish C2 texts | Public domain |
| K. Tucholsky, *Ratschläge für einen schlechten Redner* (1930) | 2 German C2 texts, spelling modernised | Public domain |
| [Piper](https://github.com/rhasspy/piper) voices: Alba, LJSpeech, SIWIS, davefx, Thorsten | the other recordings | CC BY 4.0, public domain, CC BY 4.0, CC0, CC0 |
| Alexandria | font | SIL Open Font License |

Nothing is copied from official exams; the result page links to them instead (`public/js/config.js`).

## Protection

| Event | What happens |
|---|---|
| Switching tab or app, locking the phone, closing or reloading | Test cancelled, restart with different questions |
| Window loses focus | Questions hidden, warning, 4 seconds to return |
| Leaving full screen | Questions hidden, warning, 10 seconds to return |
| PrintScreen, Win+Shift / Cmd+Shift, 3-finger swipe, printing | Questions hidden, warning |
| Copy, right-click, text selection, automatic translation | Blocked |
| Third warning | Test cancelled |

A website **cannot** block a phone's own screenshot buttons, or a photo taken with another phone. The student's name and
the time are printed across every question instead. The answers can be found by someone technical, and by anyone who
opens `bank/` in this public repository.

## Check a student's message

Open the site with `#check` at the end of the address and paste the whole message. It says whether the name, level,
score, group, date or warnings were changed. Codes from before December 24, 2026 still work. This catches ordinary
editing; it is not cryptographic proof.

## Change things

- Phone, social links, timings, number of questions, official exams, sources page: `public/js/config.js`
- Texts of the site: `public/js/i18n.js`. Advice: `public/js/advice.js`
