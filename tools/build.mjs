// Checks bank/*.txt and packs it into public/js/bank-*.js
// bank/<lang>-use.txt       grammar and vocabulary, "g|v sentence | right | wrong | wrong | wrong" under "== level"
// bank/<lang>-texts.txt     texts and recordings: "# id level reading|listening", optional "= source", the text, then "? question | right | ..."
// bank/<lang>-belebele.txt  the same, from the open collection Belebele
// Usage: node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await import('../public/js/engine.js');
const E = globalThis.BSEngine;
const KEY = 'bushra-khenchela-40';
const WANT = { use: 26, reading: 5, listening: 5 }; // at least this many per level

// A name that stays the same when questions are moved around, so "already seen" keeps working.
const hash = s => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

export function parse(lang) {
  const out = { use: [], reading: [], listening: [] }, problems = [], ids = new Set();
  const lines = f => fs.readFileSync(path.join(ROOT, 'bank', f), 'utf8').replace(/\r/g, '').split('\n').map((s, i) => [s.trim(), `${f}:${i + 1}`]);
  const split = (s, where) => {
    const [q, ...o] = s.split(' | ').map(x => x.trim());
    if (o.length !== 4) problems.push(`${where}: needs 4 choices, has ${o.length}`);
    if (new Set(o).size !== o.length || o.some(x => !x)) problems.push(`${where}: empty or repeated choice`);
    return { q, o };
  };
  const once = (id, where) => { if (ids.has(id)) problems.push(`${where}: repeated ${id}`); ids.add(id); return id; };
  const known = (l, where) => { if (!E.LEVELS.includes(l)) problems.push(`${where}: unknown level ${l}`); return l; };

  let level;
  for (const [s, where] of lines(`${lang}-use.txt`)) {
    if (!s || s.startsWith('#')) continue;
    if (s.startsWith('== ')) { level = known(s.slice(3), where); continue; }
    const m = s.match(/^([gv]) (.+)$/);
    if (!m) { problems.push(`${where}: cannot read line`); continue; }
    const it = split(m[2], where);
    if (it.q.split('___').length !== 2) problems.push(`${where}: needs exactly one gap`);
    out.use.push({ id: once(`${lang}u${hash(it.q)}`, where), level, skill: m[1], ...it });
  }
  for (const file of [`${lang}-texts.txt`, `${lang}-belebele.txt`]) {
    let t;
    for (const [s, where] of lines(file)) {
      if (!s || s.startsWith('//')) continue;
      if (s.startsWith('# ')) {
        const [id, l, kind] = s.slice(2).split(' ');
        t = { id: once(id, where), level: known(l, where), text: '', qs: [] };
        if (kind !== 'reading' && kind !== 'listening') problems.push(`${where}: reading or listening?`); else out[kind].push(t);
      } else if (s.startsWith('= ')) { const [name, licence, url] = s.slice(2).split(' | '); t.src = { name, licence, url }; }
      else if (s.startsWith('? ')) t.qs.push(split(s.slice(2), where));
      else t.text = (t.text + ' ' + s).trim();
    }
  }
  for (const t of [...out.reading, ...out.listening]) if (!t.text || t.qs.length < 2 || t.qs.length > 4) problems.push(`${t.id}: needs a text and 2 to 4 questions`);
  for (const l of E.LEVELS) for (const k of Object.keys(WANT)) {
    const c = out[k].filter(x => x.level === l).length;
    if (c < WANT[k]) problems.push(`${lang} ${l} ${k}: ${c}, want ${WANT[k]}`);
  }
  // The right answer must not stand out by its length (luck would be 25%).
  for (const k of ['reading', 'listening']) for (const band of ['A', 'B', 'C']) {
    const qs = out[k].filter(t => t.level[0] === band).flatMap(t => t.qs);
    const share = qs.reduce((s, q) => { const n = q.o.map(x => x.length), m = Math.max(...n); return s + (n[0] === m ? 1 / n.filter(x => x === m).length : 0); }, 0) / qs.length;
    if (share > 0.4) problems.push(`${lang} ${k} ${band}: the longest choice is right ${(share * 100).toFixed(0)}% of the time, want 40% at most`);
  }
  return { bank: out, problems };
}

// Light scrambling so the answers are not readable in "view source". It slows down a curious
// student; it is not real secrecy. The plain questions are in bank/, as CC BY-SA asks.
function pack(obj) {
  const data = Buffer.from(JSON.stringify(obj), 'utf8');
  for (let i = 0; i < data.length; i++) data[i] ^= KEY.charCodeAt(i % KEY.length) ^ (i * 7 & 255);
  return data.toString('base64');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const lang of ['en', 'fr', 'es', 'de']) {
    const { bank, problems } = parse(lang), pub = structuredClone(bank);
    for (const t of bank.listening) if (!fs.existsSync(path.join(ROOT, 'public', 'audio', t.id + '.mp3'))) problems.push(`${t.id}: no recording`);
    problems.forEach(p => console.error('  x ' + p));
    bad += problems.length;
    // The page gets the audio file name, never the transcript.
    pub.listening.forEach(t => { delete t.text; t.audio = `audio/${t.id}.mp3`; });
    fs.writeFileSync(path.join(ROOT, 'public', 'js', `bank-${lang}.js`), `(window.BSBANK=window.BSBANK||{}).${lang}="${pack(pub)}";\n`);
    console.log(`${lang}: ${bank.use.length} grammar/vocabulary, ${bank.reading.length} texts, ${bank.listening.length} recordings, ${bank.use.length + [...bank.reading, ...bank.listening].reduce((s, t) => s + t.qs.length, 0)} questions`);
  }
  if (bad) { console.error(`${bad} problem(s)`); process.exit(1); }
  console.log('Bank OK');
}
