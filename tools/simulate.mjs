// Sends thousands of simulated students, whose true level we know, through the
// real engine and real bank, and checks how often the test finds that level.
// Usage: node tools/simulate.mjs
import { parse } from './build.mjs';
const E = globalThis.BSEngine;
const N = 400;
const PLAN = { use: 24, reading: 4, listening: 4 };

function run(lang, bank, trueX) {
  const answers = [], used = new Set();
  const answer = (b, skill) => answers.push({ b, skill, ok: Math.random() < E.pCorrect(trueX, b) });
  for (let i = 0; i < PLAN.use; i++) {
    const it = E.pick(bank.use, E.estimate(answers), used); used.add(it.id); answer(it.b, it.skill);
  }
  for (const [s, k] of [['reading', 'r'], ['listening', 'l']])
    for (let i = 0; i < PLAN[s]; i++) {
      const t = E.pick(bank[s], E.estimate(answers), used); used.add(t.id); t.qs.forEach(() => answer(t.b, k));
    }
  return E.result(answers, lang);
}

for (const lang of ['en', 'fr', 'es', 'de']) {
  const { bank } = parse(lang), names = E.levels(lang), w = 6 / names.length;
  let exact = 0, near = 0, big = 0, total = 0; const rows = [];
  names.forEach((name, i) => {
    let e = 0, n = 0, bias = 0;
    for (let k = 0; k < N; k++) {
      const x = (i + Math.random()) * w, r = run(lang, bank, x), d = r.index - i;
      if (d === 0) e++; if (Math.abs(d) <= 1) n++; bias += d;
      if (r.level.slice(0, 2) === name.slice(0, 2)) big++;
    }
    exact += e; near += n; total += N;
    rows.push(`${name} exact ${(100 * e / N).toFixed(0)}% within-one ${(100 * n / N).toFixed(0)}% drift ${(bias / N).toFixed(2)}`);
  });
  console.log(`\n${lang}: exact ${(100 * exact / total).toFixed(0)}% | same letter level ${(100 * big / total).toFixed(0)}% | within one step ${(100 * near / total).toFixed(0)}%`);
  rows.forEach(r => console.log('  ' + r));
}
{
  const { bank } = parse('en'); const c = {};
  for (let k = 0; k < 300; k++) { const l = run('en', bank, -20).level; c[l] = (c[l] || 0) + 1; }
  console.log('\nPure guessing lands on:', c);
}
