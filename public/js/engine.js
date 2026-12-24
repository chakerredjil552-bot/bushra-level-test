/* Level engine: finds the highest level a person passes.
 *
 * WHAT A LEVEL MEANS. Like an official exam, you have a level when you can answer
 * at least 60% of that level's questions (PASS), luck removed.
 *
 * SCALE. Ability is a number x: below 0 = not yet A1, 0..1 = A1, 1..2 = A2, 2..3 = B1,
 * 3..4 = B2, 4..5 = C1, 5 and more = C2. A question of level L is placed so that
 * someone who has just reached L knows the answer 60% of the time.
 *
 * WHICH QUESTION NEXT. Always one from the level we are least sure about, so the
 * questions get harder or easier with the answers. A part stops when the level is
 * clear, or at its maximum.
 *
 * LUCK. With 4 choices a guess is right 1 time in 4. We work out from the person's own
 * answers how often they guess, so someone who honestly says "I don't know" gets the
 * same level as someone who guesses.
 *
 * Works in the browser and in Node (tools/simulate.mjs).
 */
(function (root) {
  'use strict';

  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], N = LEVELS.length;
  const PASS = 0.6;             // pass mark, luck removed
  const SLOPE = 2;              // how sharply one level differs from the next
  const LUCK = 0.25;            // 4 choices
  const SLIP = 0.03;            // everybody makes a careless mistake now and then
  const SURE = 0.97;            // a part may stop early only when the level is this clear
  const START = { mean: 1.6, sd: 2.2 }; // only decides the first questions (A2, B1)
  const HALVES = { en: true, fr: true, es: false, de: false }; // groups A1.1, A1.2 ... or A1, A2 ...

  const FROM = -2, STEP = 0.05, SIZE = 191;
  const GRID = Array.from({ length: SIZE }, (_, k) => +(FROM + k * STEP).toFixed(2));

  // Where half of the people know the answer: a little below the border of the level.
  const difficulty = i => i - Math.log(PASS / (1 - PASS)) / SLOPE;
  const know = (x, i) => 1 / (1 + Math.exp(-SLOPE * (x - difficulty(i)))); // part of level i that x knows
  const KNOW = LEVELS.map((l, i) => GRID.map(x => (1 - SLIP) * know(x, i)));
  const LOGNOT = KNOW.map(row => row.map(k => Math.log(1 - k)));

  /* answers: [{level, skill, v}] with v = 1 right, 0 wrong, -1 "I don't know" or left empty */
  function luckOf(answers) {
    let idk = 0, wrong = 0;
    for (const a of answers) { if (a.v < 0) idk++; else if (!a.v) wrong++; }
    const guessed = wrong / (1 - LUCK);
    return LUCK * (1 - (idk + 0.5) / (idk + guessed + 1));
  }

  // How likely every possible x is, after these answers.
  function posterior(answers, prior) {
    const luck = luckOf(answers), right = new Array(N).fill(0), not = new Array(N).fill(0), p = new Array(SIZE).fill(0);
    for (const a of answers) (a.v > 0 ? right : not)[LEVELS.indexOf(a.level)]++;
    if (prior) for (let k = 0; k < SIZE; k++) p[k] = -((GRID[k] - prior.mean) ** 2) / (2 * prior.sd ** 2);
    for (let i = 0; i < N; i++) {
      const K = KNOW[i], L = LOGNOT[i];
      if (right[i]) for (let k = 0; k < SIZE; k++) p[k] += right[i] * Math.log(K[k] + (1 - K[k]) * luck);
      if (not[i]) for (let k = 0; k < SIZE; k++) p[k] += not[i] * L[k];
    }
    let top = -Infinity, sum = 0;
    for (const v of p) if (v > top) top = v;
    for (let k = 0; k < SIZE; k++) sum += p[k] = Math.exp(p[k] - top);
    for (let k = 0; k < SIZE; k++) p[k] /= sum;
    return p;
  }

  // Chance that the person passes each level, A1 to C2.
  function passed(p) {
    const c = new Array(N).fill(0);
    for (let k = 0; k < SIZE; k++) for (let i = 0; i < N && GRID[k] >= i; i++) c[i] += p[k];
    return c;
  }
  // The value with half of the chances on each side.
  function middle(p) { let s = 0; for (let k = 0; k < SIZE; k++) { s += p[k]; if (s >= 0.5) return GRID[k]; } return GRID[SIZE - 1]; }

  // The level we are least sure about: that is where the next question comes from.
  function nextLevel(answers) {
    const c = passed(posterior(answers, START));
    let best = 0;
    for (let i = 1; i < N; i++) if (Math.abs(c[i] - 0.5) < Math.abs(c[best] - 0.5)) best = i;
    return LEVELS[best];
  }

  // Number of levels passed, and how sure we are of it (0 to 1).
  function verdict(p) {
    const c = passed(p), n = c.filter(v => v >= 0.5).length;
    return { c, n, sure: (n ? c[n - 1] : 1) - (n < N ? c[n] : 0) };
  }

  /* Pick a question or text of the wanted level, or the nearest level that has any left.
   * New material first; what was seen long ago comes back before what was seen lately.
   * order: Map id -> when it was seen (bigger = more recent). */
  function pick(pool, level, used, order, rnd) {
    const want = LEVELS.indexOf(level);
    let best = null, low = Infinity;
    for (const it of pool) {
      if (used.has(it.id)) continue;
      const seen = order && order.has(it.id) ? 3 + order.get(it.id) / 100 : 0;
      const cost = Math.abs(LEVELS.indexOf(it.level) - want) * 100 + seen + rnd();
      if (cost < low) { low = cost; best = it; }
    }
    return best;
  }

  /* One test from start to end. The page (app.js) and the simulation (tools/simulate.mjs)
   * both use this, so what we measure is what people really get.
   * parts: [{id: 'use' | 'reading' | 'listening', min, max}], counted in questions.
   * bank: {use: [{id, level, skill}], reading: [{id, level, qs}], listening: [...]} */
  function session({ bank, parts, order, rnd }) {
    const answers = [], used = new Set(), r = rnd || Math.random;
    let at = -1, asked = 0, item = null, lost = 0, over = true;
    parts = parts.map(p => ({ ...p }));

    function choose() {
      const p = parts[at], left = p.max - asked;
      if (left <= 0 || (asked >= p.min && verdict(posterior(answers)).sure >= SURE)) return null;
      const level = nextLevel(answers);
      if (p.id !== 'use') return pick(bank[p.id].filter(t => t.qs.length <= Math.max(left, 2)), level, used, order, r);
      // Grammar and vocabulary in equal parts.
      const g = answers.filter(a => a.part === at && a.skill === 'g').length, v = asked - g;
      const want = g === v ? (r() < 0.5 ? 'g' : 'v') : g < v ? 'g' : 'v';
      const some = bank.use.filter(q => q.skill === want && q.level === level && !used.has(q.id));
      return pick(some.length ? some : bank.use, level, used, order, r);
    }

    return {
      answers, used,
      get part() { return parts[at]; }, get asked() { return asked; }, get lost() { return lost; },
      // {part, index} when a new part begins, {item} for a question or text, {end: true} at the end
      next() {
        if (over) { at++; asked = 0; over = false; return at < parts.length ? { part: parts[at], index: at } : { end: true }; }
        item = choose();
        if (!item) { over = true; return this.next(); }
        used.add(item.id);
        return { item };
      },
      // One value per question: 1 right, 0 wrong, -1 "I don't know". undefined = the clock stopped first.
      put(values) {
        const skill = parts[at].id === 'use' ? item.skill : parts[at].id[0];
        for (const v of values) if (v !== undefined) answers.push({ level: item.level, skill, v, part: at, id: item.id });
        asked += values.length;
      },
      // A recording that will not play counts for nothing, good or bad.
      skip() { const n = item.qs.length, p = parts[at]; lost += n; p.max -= n; p.min = Math.max(0, p.min - n); },
      stop() { over = true; }
    };
  }

  /* 0-100, shown next to the level: A1 1-30, A2 31-40, B1 41-50, B2 51-60, C1 61-70, C2 71-100. */
  const toScore = x => x < 0 ? 0 : Math.floor(1e-9 + (x < 1 ? 1 + x * 30 : x < 5 ? 31 + (x - 1) * 10 : Math.min(100, 71 + (x - 5) * 14.5)));

  const groups = lang => HALVES[lang] ? LEVELS.flatMap(l => [l + '.1', l + '.2']) : LEVELS.slice();
  // The course to join: the one after the level already passed. down = how many groups lower.
  function groupFor(x, lang, down) {
    const g = groups(lang), i = Math.floor((x + 1) * (g.length / N) + 1e-9) - (down || 0);
    return g[Math.max(0, Math.min(g.length - 1, i))];
  }

  const count = list => ({ n: list.length, ok: list.filter(a => a.v > 0).length, idk: list.filter(a => a.v < 0).length });

  /* The result. It comes from the answers only: the clock changes nothing.
   * level: 'A0' (not yet A1) or A1..C2. near: the other level, when the person is close to a border.
   * bars: for each level, the part of its questions this person knows (pass mark: PASS). */
  function result(answers, lang) {
    const p = posterior(answers), { c, n, sure } = verdict(p);
    // Keep the number and the level in step with each other.
    const x = Math.min(n < N ? n - 0.01 : Infinity, Math.max(n ? n - 1 : -Infinity, middle(p)));
    const skills = {};
    for (const [key, of] of [['u', 'gv'], ['r', 'r'], ['l', 'l']]) {
      const own = answers.filter(a => of.includes(a.skill));
      if (own.length < 6) continue;
      // One part has few questions, so it leans a little on the whole test.
      const y = middle(posterior(own, { mean: x, sd: 1 }));
      skills[key] = { x: y, level: y < 0 ? 'A0' : LEVELS[Math.min(N - 1, Math.floor(y + 1e-9))], ...count(own) };
    }
    const near = n < N && c[n] > 0.2 ? LEVELS[n] : n && c[n - 1] < 0.8 ? (n > 1 ? LEVELS[n - 2] : 'A0') : null;
    // How far the weakest part is behind the others, in levels.
    const list = Object.entries(skills).sort((a, b) => a[1].x - b[1].x), rest = list.slice(1);
    const gap = rest.length ? rest.reduce((s, k) => s + k[1].x, 0) / rest.length - list[0][1].x : 0;
    return {
      x, level: n ? LEVELS[n - 1] : 'A0', index: n - 1, score: toScore(x), sure, near, skills,
      bars: LEVELS.map((l, i) => ({ level: l, share: know(x, i), pass: i < n, ...count(answers.filter(a => a.level === l)) })),
      start: groupFor(x, lang, gap >= 1.2 ? 1 : 0), lower: gap >= 1.2, focus: gap >= 0.8 ? list[0][0] : null, ...count(answers)
    };
  }

  root.BSEngine = { LEVELS, PASS, LUCK, HALVES, posterior, passed, middle, verdict, nextLevel, session, toScore, groups, groupFor, result };
})(typeof window !== 'undefined' ? window : globalThis);
