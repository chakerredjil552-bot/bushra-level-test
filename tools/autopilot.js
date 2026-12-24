/* Developer helper, not part of the site: load /__pilot.js on the local server during a test
 * and it answers like a person of the given level (0-1 = A1 ... 5-6 = C2).
 *   pilot(2.5)       plays to the end, says "I don't know" when it does not know
 *   pilot(2.5, 0)    guesses instead
 *   pilot(2.5, 1, 30) stops after 30 answers  */
window.pilot = async (x, honest = 1, max = Infinity) => {
  const lang = document.querySelector('.ex').className.split(' ')[1], K = 'bushra-khenchela-40', raw = atob(window.BSBANK[lang]), d = new Uint8Array(raw.length);
  for (let i = 0; i < d.length; i++) d[i] = raw.charCodeAt(i) ^ K.charCodeAt(i % K.length) ^ (i * 7 & 255);
  const bank = JSON.parse(new TextDecoder().decode(d)), key = new Map(), norm = s => s.replace(/___|…/g, '').replace(/\s+/g, ' ').trim(), b = l => window.BSEngine.LEVELS.indexOf(l) - 0.2;
  const add = (q, level) => { const k = norm(q.q); key.set(k, (key.get(k) || []).concat({ o: q.o, b: b(level) })); };
  bank.use.forEach(u => add(u, u.level)); ['reading', 'listening'].forEach(s => bank[s].forEach(t => t.qs.forEach(q => add(q, t.level))));
  const wait = ms => new Promise(r => setTimeout(r, ms)), out = { n: 0, ok: 0, idk: 0, unknown: 0 };
  // index of the choice, or -1 for "I don't know"
  const pick = (stem, texts) => {
    const hit = (key.get(norm(stem)) || []).find(h => h.o.every(o => texts.includes(o))); out.n++;
    if (!hit) { out.unknown++; return 0; }
    if (Math.random() < 1 / (1 + Math.exp(-2 * (x - hit.b)))) { out.ok++; return texts.indexOf(hit.o[0]); }
    if (Math.random() < honest) { out.idk++; return -1; }
    const g = Math.random() * 4 | 0; out.ok += texts[g] === hit.o[0]; return g;
  };
  while (document.querySelector('.ex') && out.n < max) {
    const go = document.querySelector('.ex #go'); if (go) { go.click(); await wait(20); continue; }
    const card = document.querySelector('.card:not(.out)'); if (!card) { await wait(30); continue; }
    const text = e => e.querySelector('span').textContent;
    if (card.classList.contains('task')) { for (const f of card.querySelectorAll('fieldset')) { const i = pick(f.querySelector('legend span').textContent, [...f.querySelectorAll('label')].map(text)); if (i >= 0) f.querySelectorAll('input')[i].click(); } card.querySelector('#ok').click(); }
    else { const btns = [...card.querySelectorAll('.opts button')], i = pick(card.querySelector('h2').textContent, btns.map(text)); if (i < 0) card.querySelector('#idk').click(); else { btns[i].click(); card.querySelector('#ok').click(); } }
    while (document.contains(card)) await wait(25);
  }
  return out;
};
