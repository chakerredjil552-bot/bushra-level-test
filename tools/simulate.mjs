// Sends thousands of simulated students, whose true level we know, through the
// real engine and real bank, and checks how often the test finds that level.
// Usage: node tools/simulate.mjs            everything, one after the other (slow)
//        node tools/simulate.mjs std en     one test and language (std or fast)
//        node tools/simulate.mjs late 50    time runs out after 50% of each part
//        node tools/simulate.mjs guess      pure guessing
// The parts are independent, so they can run at the same time.
import { parse } from './build.mjs';
globalThis.window = {}; await import('../public/js/config.js');
const E = globalThis.BSEngine, MODES = globalThis.window.BSCONFIG.modes;
const N = 150, [part, which] = process.argv.slice(2);

// noise: real questions are never exactly as hard as their label. Each question
// gets a hidden random error of this size (in levels) the engine does not know about.
function run(lang, bank, trueX, plan, noise, share = 1) {
  const answers = [], used = new Set(), parts = {}, own = s => answers.filter(a => a.skill === s.id[0]);
  let asked = 0, start = 0, limit = 0;
  const answer = (it, b, skill) => { asked++; if (answers.length < limit) answers.push({ b, skill, ok: Math.random() < E.pCorrect(trueX, b + (noise.get(it) || 0)) }); };
  for (const s of plan) { limit = answers.length + s.steps * (s.id === 'use' ? 1 : 4) * share; if (s.stage) parts[s.id[0]] = s.steps * 4; for (let i = 0; i < s.steps; i++) {
    if (s.stage && i % s.stage === 0) start = E.stageStart(own(s));
    const it = E.pick(bank[s.id], s.stage ? E.stageAim(start, i) : E.estimate(answers), used); used.add(it.id);
    if (s.id === 'use') answer(it.id, it.b, it.skill); else it.qs.forEach((q, k) => answer(it.id + k, it.b, s.id[0]));
  } }
  return E.result(answers, lang, asked, plan[0].stage && parts);
}
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const noiseFor = (bank, sd) => { const m = new Map(); bank.use.forEach(u => m.set(u.id, gauss() * sd)); for (const s of ['reading', 'listening']) bank[s].forEach(t => t.qs.forEach((q, k) => m.set(t.id + k, gauss() * sd))); return m; };

for (const [mode, plan] of Object.entries(MODES)) if (!part || part === mode) for (const sd of [0, 0.5]) {
  console.log(`\n${mode} test, ${sd ? 'questions mislabelled by about half a level' : 'questions exactly as hard as their label'}`);
  for (const lang of which ? [which] : ['en', 'fr', 'es', 'de']) {
    const { bank } = parse(lang), names = E.levels(lang), w = 6 / names.length;
    let exact = 0, near = 0, big = 0, total = 0, bias = 0;
    names.forEach((name, i) => { for (let k = 0; k < N; k++) {
      const r = run(lang, bank, (i + Math.random()) * w, plan, noiseFor(bank, sd)), d = Math.abs(r.index - i);
      total++; if (!d) exact++; if (d <= 1) near++; bias += r.index - i; if (r.level.slice(0, 2) === name.slice(0, 2)) big++;
    } });
    const pc = v => (100 * v / total).toFixed(0) + '%';
    console.log(`  ${lang}: exact ${pc(exact)}, same letter level ${pc(big)}, within one step ${pc(near)}, average error ${(bias / total).toFixed(2)} steps`);
  }
}
{
  const { bank } = parse('en'), none = new Map();
  if (!part || part === 'late') console.log('\nTime runs out (English, true level B1.2):');
  if (!part || part === 'late') for (const n of which ? [+which] : [100, 75, 50, 25]) { const c = {}; for (let k = 0; k < 200; k++) { const l = run('en', bank, 2.75, MODES.std, none, n / 100).level; c[l] = (c[l] || 0) + 1; } console.log(`  ${n}% answered:`, JSON.stringify(c)); }
  const c = {}; if (!part || part === 'guess') for (let k = 0; k < 200; k++) { const l = run('en', bank, -20, MODES.fast, none).level; c[l] = (c[l] || 0) + 1; }
  if (!part || part === 'guess') console.log('Pure guessing:', JSON.stringify(c));
}
