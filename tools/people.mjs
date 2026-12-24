// "Real people" for testing a level test. The test never sees the numbers used here.
// Scale: 0-1 = A1, 1-2 = A2, 2-3 = B1, 3-4 = B2, 4-5 = C1, 5-6 = C2. b = where half of the people know the answer.
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const DEFAULT = { slope: 2.0, slopeSd: 0.25, noise: 0.35, textNoise: 0.2, bandShift: 0.15, skillSd: 0.2, slip: 0.02, wise: 0.25, testlet: 0.25 };
// One "world": every question gets a hidden true difficulty and sharpness.
// items: [{id, b, text, band, longest (0..1), rare}]
export function world(items, r, o = DEFAULT) {
  const m = new Map(), text = new Map(), band = new Map();
  for (const it of items) {
    if (it.text && !text.has(it.text)) text.set(it.text, gauss(r) * o.textNoise);
    if (!band.has(it.band)) band.set(it.band, gauss(r) * o.bandShift);
    m.set(it.id, { b: it.b + gauss(r) * o.noise + (it.text ? text.get(it.text) : 0) + band.get(it.band), a: (it.rare ? 1.3 : o.slope) * Math.exp(gauss(r) * o.slopeSd), longest: it.longest || 0, text: it.text, n: it.n || 4 });
  }
  return m;
}
// kind: 'middle' = clearly in the level, 'any' = anywhere in the level, also right next to the border
export function person(level, kind, honest, r, o = DEFAULT) {
  const x = kind === 'any' ? level + r() : level + Math.min(.9, Math.max(.1, .5 + gauss(r) * .15));
  const off = { g: gauss(r) * o.skillSd, v: gauss(r) * o.skillSd, r: gauss(r) * o.skillSd, l: gauss(r) * o.skillSd }, m = o.parts === 2 ? (off.r + off.l) / 2 : ((off.g + off.v) / 2 + off.r + off.l) / 3; for (const k in off) off[k] -= m;
  return { x, honest, wise: o.wise, slip: o.slip, off, mood: new Map(), testlet: o.testlet };
}
export const special = (x, honest, wise) => ({ x, honest, wise, slip: 0, off: { g: 0, v: 0, r: 0, l: 0 }, mood: new Map(), testlet: 0 });
// returns 1 right, 0 wrong, -1 "I don't know" / left empty
export function answer(p, q, skill, r) {
  let x = p.x + (p.off[skill] || 0);
  if (q.text && p.testlet) { if (!p.mood.has(q.text)) p.mood.set(q.text, gauss(r) * p.testlet); x += p.mood.get(q.text); }
  if (r() < 1 / (1 + Math.exp(-q.a * (x - q.b)))) return r() < p.slip ? 0 : 1;
  if (r() < p.honest) return -1;
  return r() < p.wise ? (r() < q.longest ? 1 : 0) : (r() < 1 / q.n ? 1 : 0);
}
