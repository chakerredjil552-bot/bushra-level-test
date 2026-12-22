/* Developer helper, not part of the site: paste into the console during a test
 * (or load /__pilot.js on the local server) and it answers like a student of the given level (0 = A1 ... 6 = end of C2).
 *   pilot(2.7)       plays to the end
 *   pilot(2.7, 30)   stops after 30 answers  */
window.pilot = async (x, max = Infinity) => {
  const lang = document.querySelector('.ex').className.split(' ')[1], K = 'bushra-khenchela-40', raw = atob(window.BSBANK[lang]), d = new Uint8Array(raw.length);
  for (let i = 0; i < d.length; i++) d[i] = raw.charCodeAt(i) ^ K.charCodeAt(i % K.length) ^ (i * 7 & 255);
  const bank = JSON.parse(new TextDecoder().decode(d)), key = new Map(), norm = s => s.replace(/___|…/g, '').replace(/\s+/g, ' ').trim();
  bank.use.forEach(u => key.set(norm(u.q), [[u.o[0], u.b, u.o]]));
  ['reading', 'listening'].forEach(s => bank[s].forEach(t => t.qs.forEach(q => { const k = norm(q.q); key.set(k, (key.get(k) || []).concat([[q.o[0], t.b, q.o]])); })));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let n = 0, unknown = 0;
  while (document.querySelector('.ex') && n < max) {
    const go = document.querySelector('.ex #go'); if (go) { go.click(); await wait(20); continue; }
    const card = document.querySelector('.card:not(.out)'); if (!card) { await wait(30); continue; }
    const choose = (stem, items) => {
      const texts = items.map(b => b.querySelector('span').textContent);
      const hit = (key.get(norm(stem)) || []).find(h => h[2].every(o => texts.includes(o)));
      if (!hit) unknown++;
      const right = hit && Math.random() < window.BSEngine.pCorrect(x, hit[1]);
      items[hit ? (right ? texts.indexOf(hit[0]) : texts.findIndex(t => t !== hit[0])) : 0].click(); n++;
    };
    if (card.classList.contains('task')) {
      for (const f of card.querySelectorAll('fieldset')) { if (n >= max) return { n, unknown }; choose(f.querySelector('legend span').textContent, [...f.querySelectorAll('label')]); }
    } else choose(card.querySelector('h2').textContent, [...card.querySelectorAll('.opts button')]);
    card.querySelector('#ok').click();
    while (document.contains(card)) await wait(25);
  }
  return { n, unknown };
};
