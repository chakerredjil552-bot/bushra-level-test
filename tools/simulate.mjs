// Sends simulated people, whose true level we know, through the real engine and the real questions.
// Usage: node tools/simulate.mjs [language] [std|fast] [people per level]
// A B1 person here is someone who would pass a B1 exam (60%) but not a B2 exam. Real questions are never
// exactly as hard as their label, so each gets a hidden error the engine does not know (see people.mjs).
import { parse } from './build.mjs';
import { LEVELS, DEFAULT, rng, world, person, special, answer } from './people.mjs';
globalThis.window = {}; await import('../public/js/config.js');
const E = globalThis.BSEngine, MODES = globalThis.window.BSCONFIG.modes, [only, onlyMode, n0, json] = process.argv.slice(2), N = +n0 || 60;
const pc = (a, b) => (100 * a / b).toFixed(0) + '%', real = l => LEVELS.indexOf(l) - 0.2, name = i => i < 0 ? 'A0' : LEVELS[i];
const longest = o => { const n = o.map(x => x.length), m = Math.max(...n); return n[0] === m ? 1 / n.filter(x => x === m).length : 0; };

for (const lang of only && only !== 'all' ? [only] : ['fr', 'en', 'es', 'de']) for (const mode of onlyMode ? [onlyMode] : ['std', 'fast']) {
  const { bank } = parse(lang), r = rng(7 + lang.charCodeAt(1) + mode.length), parts = MODES[mode], out = { lang, mode, rows: {}, special: {} };
  const items = [...bank.use.map(u => ({ id: u.id, b: real(u.level), band: 'u' + u.level, longest: longest(u.o) })), ...['reading', 'listening'].flatMap(s => bank[s].flatMap(t => t.qs.map((q, k) => ({ id: t.id + ':' + k, b: real(t.level), text: t.id, band: s + t.level, longest: longest(q.o) }))))];
  const take = (p, w, order) => {
    const t = E.session({ bank, parts, order, rnd: r }); let s;
    while (!(s = t.next()).end) if (s.item) t.put(p.fixed !== undefined ? (s.item.qs || [0]).map(() => p.fixed) : s.item.qs ? s.item.qs.map((q, k) => answer(p, w.get(s.item.id + ':' + k), t.part.id[0], r)) : [answer(p, w.get(s.item.id), s.item.skill, r)]);
    const res = E.result(t.answers, lang); return { i: res.index, n: res.n, near: res.near, used: [...t.used] };
  };
  for (const kind of ['middle', 'any']) for (const honest of [0, 0.5, 1]) for (let L = 0; L < 6; L++) {
    const row = { exact: 0, far: 0, same: 0, n: 0, asked: 0, okNear: 0, repeat: 0, got: {} };
    for (let k = 0; k < N; k++) {
      const w = world(items, r), p = person(L, kind, honest, r), a = take(p, w); p.mood = new Map(); const b = take(p, w, new Map(a.used.map((id, i) => [id, i])));
      row.n++; row.asked += a.n; row.got[name(a.i)] = (row.got[name(a.i)] || 0) + 1; row.exact += a.i === L; row.far += Math.abs(a.i - L) > 1; row.same += a.i === b.i; row.okNear += a.i === L || a.near === LEVELS[L]; row.repeat += b.used.filter(id => a.used.includes(id)).length / b.used.length;
    }
    out.rows[`${kind}|${honest}|${LEVELS[L]}`] = row;
  }
  for (const [who, mk] of Object.entries({ 'only guesses': () => special(-20, 0, 0), 'picks the longest answer': () => special(-20, 0, 1), 'all right': () => ({ ...special(9, 0, 0), fixed: 1 }), 'all wrong': () => ({ ...special(-20, 0, 0), fixed: 0 }), 'near-native, honest': () => special(6.2, 1, 0) })) { const c = {}; for (let k = 0; k < 50; k++) { const g = name(take(mk(), world(items, r)).i); c[g] = (c[g] || 0) + 1; } out.special[who] = c; }
  if (json) { console.log(JSON.stringify(out)); continue; }
  console.log(`\n${lang} ${mode === 'std' ? 'full test' : 'quick test'}`);
  for (const [kind, label] of [['middle', 'clearly in the level'], ['any', 'anywhere in the level, borders too']]) for (const [honest, how] of [[0, 'guesses'], [0.5, 'half and half'], [1, 'says "I don\'t know"']]) {
    const rows = LEVELS.map(l => out.rows[`${kind}|${honest}|${l}`]), sum = k => rows.reduce((s, x) => s + x[k], 0), n = sum('n');
    console.log(`  ${label}, ${how}: right ${pc(sum('exact'), n)} (${rows.map((x, i) => LEVELS[i] + ' ' + pc(x.exact, x.n)).join(', ')}), 2+ levels off ${pc(sum('far'), n)}, right or named as close ${pc(sum('okNear'), n)}, same level twice ${pc(sum('same'), n)}, ${(sum('asked') / n).toFixed(0)} questions, ${pc(sum('repeat'), n)} repeated on 2nd try`);
  }
  console.log('  ' + Object.entries(out.special).map(([k, v]) => `${k}: ${JSON.stringify(v).replace(/["{}]/g, '')}`).join(' | '));
}
