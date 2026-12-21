// Sends thousands of simulated students, whose true level we know, through the
// real engine and real bank, and checks how often the test finds that level.
// Usage: node tools/simulate.mjs
import { parse } from './build.mjs';
globalThis.window = {}; await import('../public/js/config.js');
const E = globalThis.BSEngine, MODES = globalThis.window.BSCONFIG.modes;
const N = 150;

// noise: real questions are never exactly as hard as their label. Each question
// gets a hidden random error of this size (in levels) the engine does not know about.
function run(lang, bank, trueX, plan, noise, stopAfter = Infinity) {
  const answers = [], used = new Set();
  let asked = 0;
  const answer = (it, b, skill) => { asked++; if (answers.length < stopAfter) answers.push({ b, skill, ok: Math.random() < E.pCorrect(trueX, b + (noise.get(it) || 0)) }); };
  for (const s of plan) for (let i = 0; i < s.steps; i++) {
    const it = E.pick(bank[s.id], E.estimate(answers), used); used.add(it.id);
    if (s.id === 'use') answer(it.id, it.b, it.skill); else it.qs.forEach((q, k) => answer(it.id + k, it.b, s.id[0]));
  }
  return E.result(answers, lang, asked);
}
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const noiseFor = (bank, sd) => { const m = new Map(); bank.use.forEach(u => m.set(u.id, gauss() * sd)); for (const s of ['reading', 'listening']) bank[s].forEach(t => t.qs.forEach((q, k) => m.set(t.id + k, gauss() * sd))); return m; };

for (const [mode, plan] of Object.entries(MODES)) for (const sd of [0, 0.5]) {
  console.log(`\n${mode} test, ${sd ? 'questions mislabelled by about half a level' : 'questions exactly as hard as their label'}`);
  for (const lang of ['en', 'fr', 'es', 'de']) {
    const { bank } = parse(lang), names = E.levels(lang), w = 6 / names.length;
    let exact = 0, near = 0, big = 0, total = 0;
    names.forEach((name, i) => { for (let k = 0; k < N; k++) {
      const r = run(lang, bank, (i + Math.random()) * w, plan, noiseFor(bank, sd)), d = Math.abs(r.index - i);
      total++; if (!d) exact++; if (d <= 1) near++; if (r.level.slice(0, 2) === name.slice(0, 2)) big++;
    } });
    const pc = v => (100 * v / total).toFixed(0) + '%';
    console.log(`  ${lang}: exact ${pc(exact)}, same letter level ${pc(big)}, within one step ${pc(near)}`);
  }
}
{
  const { bank } = parse('en'), none = new Map();
  console.log('\nTime runs out (English, true level B1.2):');
  for (const n of [100, 75, 50, 25, 10]) { const c = {}; for (let k = 0; k < 200; k++) { const l = run('en', bank, 2.75, MODES.full, none, n).level; c[l] = (c[l] || 0) + 1; } console.log(`  ${n}/100 answered:`, JSON.stringify(c)); }
  const c = {}; for (let k = 0; k < 200; k++) { const l = run('en', bank, -20, MODES.fast, none).level; c[l] = (c[l] || 0) + 1; }
  console.log('Pure guessing:', JSON.stringify(c));
}
