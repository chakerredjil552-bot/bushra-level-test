/* Level engine: adaptive testing with Bayesian scoring.
 *
 * Quick test: adapts after every question or text.
 * Standard test: multistage. Each skill starts in the middle (B1); after each
 * stage of three texts the next stage is made easier or harder. Reading and
 * listening are scored apart from 0 to 100 and the overall score is their average.
 *
 * Ability is a number x on one scale for every language:
 *   0..1 = A1, 1..2 = A2, 2..3 = B1, 3..4 = B2, 4..5 = C1, 5..6 = C2
 * English and French split each level in half (x.0-x.5 = ".1", x.5-x+1 = ".2").
 *
 * P(correct) = GUESS + (1 - GUESS) * logistic(SLOPE * (x - difficulty))
 * After each answer we update the probability of every possible x, then ask
 * the unseen question whose difficulty is closest to the current estimate.
 *
 * Works in the browser and in Node (tools/simulate.mjs).
 */
(function (root) {
  'use strict';

  const BIG = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const SPLIT = { en: true, fr: true, es: false, de: false };
  const SLOPE = 2.4;
  const GUESS = 0.25;
  const START = 1.6;      // first question lands around A2
  const PRIOR_MEAN = 2.2;
  const PRIOR_SD = 2.2;   // wide on purpose: the answers decide, not the prior

  const GRID = [];
  for (let x = -1; x <= 7.0001; x += 0.05) GRID.push(+x.toFixed(2));

  const levels = lang => SPLIT[lang]
    ? BIG.flatMap(l => [l + '.1', l + '.2'])
    : BIG.slice();

  const width = lang => (SPLIT[lang] ? 0.5 : 1);

  // Difficulty sits a quarter of the way into the level, so someone in the
  // middle of a level gets roughly 70% of that level's questions right.
  function difficulty(level) {
    const big = BIG.indexOf(level.slice(0, 2));
    const half = level[3] === '2' ? 0.5 : 0;
    const w = level.length > 2 ? 0.5 : 1;
    return big + half + w * 0.25;
  }

  const pKnow = (x, b) => 1 / (1 + Math.exp(-SLOPE * (x - b)));
  const pCorrect = (x, b) => GUESS + (1 - GUESS) * pKnow(x, b);

  function posterior(answers, mean, sd) {
    const m = mean === undefined ? PRIOR_MEAN : mean;
    const s = sd === undefined ? PRIOR_SD : sd;
    const logp = GRID.map(x => {
      let v = -((x - m) ** 2) / (2 * s * s);
      for (const a of answers) {
        const p = pCorrect(x, a.b);
        v += Math.log(a.ok ? p : 1 - p);
      }
      return v;
    });
    const top = Math.max(...logp);
    const w = logp.map(v => Math.exp(v - top));
    const sum = w.reduce((a, b) => a + b, 0);
    return w.map(v => v / sum);
  }

  function estimate(answers, mean, sd) {
    if (!answers.length && mean === undefined) return START;
    const p = posterior(answers, mean, sd);
    return GRID.reduce((acc, x, i) => acc + x * p[i], 0);
  }

  /* The 0-100 scale: A1 1-30, A2 31-40, B1 41-50, B2 51-60, C1 61-70, C2 71-100. */
  const toScore = x => Math.floor(1e-9 + (x < 1 ? Math.max(1, 1 + x * 30) : x < 5 ? 31 + (x - 1) * 10 : Math.min(100, 71 + (x - 5) * 29)));
  const fromScore = s => (s < 31 ? (s - 1) / 30 : s < 71 ? 1 + (s - 31) / 10 : 5 + (s - 71) / 29);

  /* Where the next text of the standard test should sit. own = answers so far in
   * this skill; the caller keeps the value returned at the start of each stage. */
  const MIDDLE = 2.5, SPREAD = [0, -0.5, 0.5];
  const stageStart = own => (own.length ? estimate(own) : MIDDLE);
  const stageAim = (start, i) => start + SPREAD[i % SPREAD.length];

  function levelIndex(x, lang) {
    const n = levels(lang).length;
    return Math.max(0, Math.min(n - 1, Math.floor(x / width(lang) + 1e-9)));
  }

  /* Pick the next question or text. pool items need {id, b}.
   * Fresh material wins: anything seen in an earlier attempt is pushed back. */
  function pick(pool, x, used, seenBefore, rnd) {
    const r = rnd || Math.random;
    const list = pool
      .filter(it => !used.has(it.id))
      .map(it => ({ it, d: Math.abs(it.b - x) + (seenBefore && seenBefore.has(it.id) ? 0.35 : 0) + r() * 0.15 }))
      .sort((a, b) => a.d - b.d);
    return list.length ? list[0].it : null;
  }

  /* asked = questions in the whole test. If time ran out before the end, the
   * level comes from the questions that were answered, minus up to half a level
   * (LATE) in proportion to what was left: working in time is part of the skill. */
  const LATE = 0.5;
  function result(answers, lang, asked, parts) {
    return parts ? advise(standard(answers, lang, parts), [0.5, 0.9]) : advise(quick(answers, lang, asked), [0.8, 1.1]);
  }

  /* parts = questions planned for each skill, for example {r: 36, l: 36} */
  function standard(answers, lang, parts) {
    const names = levels(lang), skills = {}, keys = Object.keys(parts).filter(k => parts[k] > 0);
    let asked = 0, v = 0, thin = false;
    for (const k of keys) {
      const own = answers.filter(a => a.skill === k), left = Math.max(0, parts[k] - own.length) / parts[k];
      asked += parts[k];
      if (own.length < 4) { thin = true; continue; }
      const p = posterior(own), m = GRID.reduce((s, g, i) => s + g * p[i], 0);
      v += GRID.reduce((s, g, i) => s + (g - m) ** 2 * p[i], 0);
      const score = toScore(m - LATE * left), x = fromScore(score);
      skills[k] = { x, score, level: names[levelIndex(x, lang)], n: own.length, ok: own.filter(a => a.ok).length };
    }
    const got = Object.values(skills);
    const reached = asked ? answers.length / asked : 0;
    // A skill with almost no answers cannot be scored: the other one decides, minus the late penalty.
    let score = got.length ? Math.floor(got.reduce((s, k) => s + k.score, 0) / got.length) : toScore(estimate(answers) - LATE);
    if (thin && got.length) score = toScore(fromScore(score) - LATE);
    const x = fromScore(score), index = levelIndex(x, lang), sd = Math.sqrt(v) / Math.max(1, got.length);
    return {
      x, score, index, level: names[index], names, skills, asked,
      confidence: thin || reached < 0.5 ? 'low' : sd < 0.32 && reached > 0.8 ? 'high' : sd < 0.6 ? 'medium' : 'low',
      starter: score <= 1, answered: answers.length, correct: answers.filter(a => a.ok).length
    };
  }

  /* What to work on and where to start. gap = how far the weakest skill is behind
   * the average of the others, in levels. The limits are wide enough that chance alone
   * rarely triggers them (the quick test has fewer questions per skill, so wider still):
   * past the first limit it becomes the focus, past the second the student is told to
   * start one step lower. */
  function advise(r, limits) {
    const list = Object.entries(r.skills).sort((a, b) => a[1].x - b[1].x), rest = list.slice(1);
    const gap = rest.length ? rest.reduce((s, k) => s + k[1].x, 0) / rest.length - list[0][1].x : 0;
    r.focus = gap >= limits[0] ? list[0][0] : null;
    r.start = r.names[Math.max(0, r.index - (gap >= limits[1] ? 1 : 0))];
    return r;
  }

  function quick(answers, lang, asked) {
    const names = levels(lang);
    const p = posterior(answers);
    const left = asked ? Math.max(0, asked - answers.length) / asked : 0;
    const late = LATE * left;
    const x = estimate(answers) - late;
    const idx = levelIndex(x, lang);
    const mass = names.map(() => 0);
    GRID.forEach((g, i) => { mass[levelIndex(g - late, lang)] += p[i]; });
    const near = mass[idx] + Math.max(mass[idx - 1] || 0, mass[idx + 1] || 0);

    // Per-skill estimates lean on the overall one, because each has few questions.
    const skills = {};
    for (const s of ['g', 'v', 'r', 'l']) {
      const own = answers.filter(a => a.skill === s);
      if (own.length < 3) continue;
      const sx = estimate(own, x, 0.8);
      skills[s] = { x: sx, score: toScore(sx), level: names[levelIndex(sx, lang)], n: own.length, ok: own.filter(a => a.ok).length };
    }
    return {
      x, score: toScore(x), index: idx, level: names[idx], names, mass, skills,
      asked: asked || answers.length,
      confidence: left > 0.5 ? 'low' : near > 0.85 && left < 0.2 ? 'high' : near > 0.65 ? 'medium' : 'low',
      starter: x < 0,
      answered: answers.length,
      correct: answers.filter(a => a.ok).length
    };
  }

  root.BSEngine = { BIG, SPLIT, GRID, levels, difficulty, pCorrect, estimate, posterior, levelIndex, pick, result, toScore, fromScore, stageStart, stageAim, START };
})(typeof window !== 'undefined' ? window : globalThis);
