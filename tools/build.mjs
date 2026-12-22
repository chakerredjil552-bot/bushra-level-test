// Checks bank/*.txt (each language has three files, joined here: two with texts,
// and *-questions.txt with two more questions for each text, under "@ text id") and packs it into public/js/bank-*.js
// Usage: node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await import('../public/js/engine.js');
const E = globalThis.BSEngine;
const KEY = 'bushra-khenchela-40';

export function parse(lang) {
  const files = [`${lang}.txt`, `${lang}-more.txt`];
  const names = E.levels(lang);
  const out = { use: [], reading: [], listening: [] };
  const problems = [];
  let section = null, set = null;
  const seen = new Set();

  const options = (parts, where) => {
    const o = parts.map(s => s.trim());
    if (o.length !== 4) problems.push(`${where}: needs 4 options, has ${o.length}`);
    if (new Set(o).size !== o.length) problems.push(`${where}: repeated option`);
    if (o.some(s => !s)) problems.push(`${where}: empty option`);
    return o;
  };

  for (const file of files) fs.readFileSync(path.join(ROOT, 'bank', file), 'utf8').replace(/\r/g, '').split('\n').forEach((line, i) => {
    const where = `${file}:${i + 1}`;
    if (!line.trim()) return;
    if (line.startsWith('== ')) { section = line.slice(3).trim(); set = null; if (!out[section]) problems.push(`${where}: unknown section`); return; }
    if (section === 'use') {
      const m = line.match(/^(\S+) ([gv]) (.+)$/);
      if (!m) return problems.push(`${where}: cannot read line`);
      const [stem, ...opts] = m[3].split(' | ');
      if (!names.includes(m[1])) problems.push(`${where}: unknown level ${m[1]}`);
      if (!stem.includes('___')) problems.push(`${where}: no gap`);
      if (seen.has(stem)) problems.push(`${where}: repeated question`);
      seen.add(stem);
      out.use.push({ id: `${lang}u${out.use.length}`, level: m[1], skill: m[2], b: E.difficulty(m[1]), q: stem.trim(), o: options(opts, where) });
      return;
    }
    if (line.startsWith('# ')) {
      const level = line.slice(2).trim();
      if (!names.includes(level)) problems.push(`${where}: unknown level ${level}`);
      set = { id: `${lang}${section[0]}${out[section].length}`, level, b: E.difficulty(level), text: '', qs: [] };
      out[section].push(set);
    } else if (line.startsWith('? ')) {
      const [q, ...opts] = line.slice(2).split(' | ');
      set.qs.push({ q: q.trim(), o: options(opts, where) });
    } else set.text = (set.text + ' ' + line.trim()).trim();
  });

  const all = new Map([...out.reading, ...out.listening].map(t => [t.id, t]));
  set = null;
  fs.readFileSync(path.join(ROOT, 'bank', `${lang}-questions.txt`), 'utf8').replace(/\r/g, '').split('\n').forEach((line, i) => {
    const where = `${lang}-questions.txt:${i + 1}`;
    if (!line.trim()) return;
    if (line.startsWith('@ ')) { set = all.get(line.slice(2).trim()); if (!set) problems.push(`${where}: unknown text`); return; }
    const [q, ...opts] = line.replace(/^\? /, '').split(' | ');
    if (set) set.qs.push({ q: q.trim(), o: options(opts, where) });
  });
  for (const t of all.values()) {
    if (t.qs.length !== 4 || !t.text) problems.push(`${t.id}: needs a text and 4 questions, has ${t.qs.length}`);
    if (new Set(t.qs.map(q => q.q)).size !== t.qs.length) problems.push(`${t.id}: repeated question`);
  }
  for (const n of names) for (const s of Object.keys(out)) {
    const c = out[s].filter(x => x.level === n).length;
    const want = s === 'use' ? (E.SPLIT[lang] ? 16 : 24) : (E.SPLIT[lang] ? 2 : 4);
    if (c < want) problems.push(`${lang} ${n} ${s}: ${c} items, want ${want}`);
  }
  return { bank: out, problems };
}

// Light scrambling so the answers are not readable in "view source".
// This slows down a curious student; it is not real secrecy.
function pack(obj) {
  const data = Buffer.from(JSON.stringify(obj), 'utf8');
  for (let i = 0; i < data.length; i++) data[i] ^= KEY.charCodeAt(i % KEY.length) ^ (i * 7 & 255);
  return data.toString('base64');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const lang of ['en', 'fr', 'es', 'de']) {
    const { bank, problems } = parse(lang);
    problems.forEach(p => console.error('  ✗ ' + p));
    bad += problems.length;
    const pub = structuredClone(bank);
    // The page gets the audio file name, never the transcript.
    pub.listening.forEach(t => { delete t.text; t.audio = `audio/${t.id}.mp3`; });
    fs.writeFileSync(path.join(ROOT, 'public', 'js', `bank-${lang}.js`), `(window.BSBANK=window.BSBANK||{}).${lang}="${pack(pub)}";\n`);
    console.log(`${lang}: ${bank.use.length} grammar/vocabulary, ${bank.reading.length} texts, ${bank.listening.length} recordings`);
  }
  if (bad) { console.error(`${bad} problem(s)`); process.exit(1); }
  console.log('Bank OK');
}
