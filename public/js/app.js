(function () {
  'use strict';
  const C = window.BSCONFIG, E = window.BSEngine, G = window.BSGuard, S = window.BSScene;
  const HELLO = { en: 'Hello', fr: 'Bonjour', es: '¡Hola!', de: 'Hallo' };
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $('#app'), top = $('#top'), foot = $('#foot'), coverEl = $('#cover');

  // ---------- small helpers ----------
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('bs_' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bs_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const say = t => { $('#live').textContent = t; };

  let ui = store.get('ui', null);
  if (!window.BSI18N[ui]) { const n = (navigator.language || 'ar').slice(0, 2); ui = window.BSI18N[n] ? n : 'ar'; }
  let T = window.BSI18N[ui];
  const t = (k, o) => o ? fill(T[k], o) : T[k];

  const ICON = {
    wa: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.6 7.6c.3-.3.8-.3 1 .1l.8 1.6c.1.3 0 .5-.1.7l-.6.7c.6 1.300 1.600 2.300 2.900 2.900l.7-.6c.2-.2.500-.2.700-.1l1.600.8c.4.2.4.700.1 1-.600.800-1.500 1.200-2.500 1-2.800-.600-5-2.800-5.600-5.600-.2-1 .2-1.900 1-2.500Z" fill="currentColor"/>',
    ig: '<rect x="3.500" y="3.500" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.800"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.800"/><circle cx="16.800" cy="7.200" r="1.200" fill="currentColor"/>',
    fb: '<path d="M12 3.500c-4.900 0-8.700 3.500-8.700 8 0 2.500 1.100 4.700 3 6.100V21l2.900-1.600c.9.200 1.800.400 2.800.400 4.900 0 8.700-3.600 8.700-8.100s-3.800-8.200-8.700-8.200Z" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/><path d="m7 13.800 3.700-3.900 2.700 2.100 3.500-2.100-3.700 3.900-2.700-2.100Z" fill="currentColor"/>',
    call: '<path d="M6 3.500h3l1.600 4-2 1.500a11 11 0 0 0 5.400 5.400l1.500-2 4 1.600v3c0 1.100-.9 2-2 2A14.500 14.500 0 0 1 4 5.500c0-1.100.9-2 2-2Z" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/>',
    pin: '<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.800"/><circle cx="12" cy="9.500" r="2.500" fill="currentColor"/>',
    play: '<path d="M8 5v14l11-7Z" fill="currentColor"/>',
    snd: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a7.500 7.500 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>',
    clock: '<circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M12 7v5l3.500 2" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

  // ---------- screens ----------
  let redraw = null, killScene = null, exam = null;
  function show(html, cls, again) {
    if (killScene) { killScene(); killScene = null; }
    redraw = again || null;
    document.body.className = cls || '';
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function chrome() {
    document.documentElement.lang = ui; document.documentElement.dir = T.dir;
    top.innerHTML = `<a class="brand" href="./"><img src="img/logo-320.png" alt="" width="52" height="52"><span>${T.schoolName}</span></a>
      <div class="ui" role="group" aria-label="Language">${['ar', 'fr', 'en'].map(l => `<button type="button" data-ui="${l}" aria-pressed="${l === ui}">${{ ar: 'ع', fr: 'FR', en: 'EN' }[l]}</button>`).join('')}</div>`;
    top.querySelectorAll('[data-ui]').forEach(b => b.onclick = () => { ui = b.dataset.ui; T = window.BSI18N[ui]; store.set('ui', ui); chrome(); if (redraw) redraw(); });
    foot.innerHTML = `<h2>${t('find')}</h2><nav>
      <a href="${C.map}" target="_blank" rel="noopener">${icon('pin')}<span>${t('city')}</span></a>
      <a href="tel:${C.phone}">${icon('call')}<bdi dir="ltr">${C.phoneLabel}</bdi></a>
      <a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">${icon('wa')}<span>${t('wa')}</span></a>
      <a href="https://www.instagram.com/${C.instagram}/" target="_blank" rel="noopener">${icon('ig')}<bdi>${C.instagram}</bdi></a>
      <a href="https://www.facebook.com/profile.php?id=${C.facebookId}" target="_blank" rel="noopener">${icon('fb')}<span>Facebook</span></a>
      <a href="${C.site}" target="_blank" rel="noopener"><span>${t('website')}</span></a></nav>`;
  }

  function home() {
    const last = store.get('results', [])[0];
    const secs = C.sections.map(s => `<li><b>${t(s.id)}</b><span>${t(s.id + 'Info', { n: s.steps, m: s.minutes })}</span></li>`).join('');
    show(`<section class="hero">
        <div class="hero-text">
          <h1>${t('title')}</h1><p class="lead">${t('lead')}</p>
          <h2 id="pick">${t('choose')}</h2>
          <div class="langs">${['en', 'fr', 'es', 'de'].map(l => `<button type="button" class="lang ${l}" data-lang="${l}"><span class="hello" lang="${l}" dir="ltr">${HELLO[l]}</span><span class="lname">${T.langs[l]}</span><small>${E.SPLIT[l] ? t('steps', { n: 12 }) : t('stepsSix')}</small></button>`).join('')}</div>
          ${last ? `<p class="last">${t('last')}: <b>${T.langs[last.lang]} <bdi>${last.level}</bdi></b></p>` : ''}
        </div>
        <div class="hero-scene" id="scene"></div>
      </section>
      <section class="how"><h2>${t('partsTitle')}</h2><ol>${secs}</ol><p>${t('adapt')}</p></section>`, 'home', home);
    killScene = S.home($('#scene'), 'A1, A2, B1, B2, C1, C2');
    app.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => rules(b.dataset.lang));
  }

  function rules(lang, typed) {
    show(`<section class="sheet rules ${lang}">
        <button type="button" class="link" id="back">${t('back')}</button>
        <p class="tag"><span lang="${lang}" dir="ltr">${HELLO[lang]}</span> ${T.langs[lang]}</p>
        <h1>${t('rulesTitle')}</h1>
        <ul>${T.rules.map(r => `<li>${r}</li>`).join('')}</ul>
        <form id="f" novalidate>
          <label for="name">${t('nameLabel')}</label>
          <input id="name" maxlength="30" autocomplete="given-name" placeholder="${esc(t('namePh'))}" value="${esc(typed !== undefined ? typed : store.get('name', ''))}" aria-describedby="nn ne">
          <p class="err" id="ne" role="alert"></p><p class="fine" id="nn">${t('nameNote')}</p>
          <div class="row"><button type="submit" class="btn gold" id="go">${t('go')}</button><button type="button" class="btn ghost" id="snd">${icon('snd')}${t('sound')}</button></div>
        </form></section>`, 'plain', () => rules(lang, $('#name').value));
    $('#back').onclick = home;
    $('#snd').onclick = chime;
    $('#f').onsubmit = async ev => {
      ev.preventDefault();
      const name = $('#name').value.replace(/\s+/g, ' ').trim();
      if (!name) { $('#ne').textContent = t('nameErr'); $('#name').focus(); return; }
      store.set('name', name);
      const go = $('#go'); go.disabled = true; go.textContent = t('loading');
      // Full screen must be requested straight from the click, so the bank loads alongside.
      const load = loadBank(lang).then(b => b, () => null);
      document.activeElement.blur();
      const ok = await G.start({ onEnd: ended, onCover, onUncover });
      const bank = await load;
      if (!ok) return;
      if (!bank) { G.stop(); rules(lang, name); $('#ne').textContent = t('loadErr'); return; }
      begin(lang, name, bank);
    };
  }

  function chime() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const a = new A();[523, 659, 784].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), w = a.currentTime + i * .18; o.frequency.value = f; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(.25, w + .02); g.gain.exponentialRampToValueAtTime(.001, w + .45); o.connect(g).connect(a.destination); o.start(w); o.stop(w + .5); });
    setTimeout(() => a.close(), 1500);
  }

  // ---------- question bank ----------
  function loadBank(lang) {
    const open = () => {
      const K = 'bushra-khenchela-40', raw = atob(window.BSBANK[lang]), d = new Uint8Array(raw.length);
      for (let i = 0; i < d.length; i++) d[i] = raw.charCodeAt(i) ^ K.charCodeAt(i % K.length) ^ (i * 7 & 255);
      return JSON.parse(new TextDecoder().decode(d));
    };
    return new Promise((ok, no) => {
      if (window.BSBANK && window.BSBANK[lang]) return ok(open());
      const s = document.createElement('script'); s.src = `js/bank-${lang}.js`;
      s.onload = () => { try { ok(open()); } catch (e) { no(e); } }; s.onerror = () => { s.remove(); no(new Error('load')); };
      document.head.appendChild(s);
    });
  }

  // ---------- the test ----------
  function begin(lang, name, bank) {
    exam = { lang, name, bank, answers: [], used: new Set(), seen: new Set(store.get('seen_' + lang, [])), sec: -1, step: 0, left: 0, tick: null, times: [], audio: null };
    watermark(name);
    nextSection();
  }
  const total = C.sections.reduce((a, s) => a + s.steps, 0);
  const doneSteps = () => C.sections.slice(0, exam.sec).reduce((a, s) => a + s.steps, 0) + exam.step;

  function nextSection(note) {
    stopClock(); stopAudio();
    exam.sec++; exam.step = 0;
    const s = C.sections[exam.sec];
    if (!s) return finish();
    exam.left = s.minutes * 60;
    const key = s.id[0].toUpperCase() + s.id.slice(1);
    show(`<section class="intro">
        ${note ? `<p class="note">${note}</p>` : ''}
        <p class="part">${t('section', { a: exam.sec + 1, b: C.sections.length })}</p>
        <h1>${t(s.id)}</h1><p class="lead">${t('intro' + key)}</p>
        <p class="time">${icon('clock')} ${t(s.id + 'Info', { n: s.steps, m: s.minutes })}</p>
        <button type="button" class="btn gold" id="go">${t('begin')}</button>
        <p class="fine">${t('paused')}</p></section>`, 'dark');
    $('#go').onclick = () => {
      show(`<section class="exam">
          <div class="bar"><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i><svg viewBox="-26 -22 60 44" aria-hidden="true"><path d="M30 0-24-20-12 0Z" fill="#fff"/><path d="M30 0-24 20-12 0Z" fill="#d9ccf5"/></svg></div>
          <div class="clock">${icon('clock')}<bdi id="clock"></bdi></div><button type="button" class="link" id="quit">${t('quit')}</button></div>
          <div id="q"></div></section>`, 'dark');
      $('#quit').onclick = askQuit;
      drawClock(); startClock(); nextStep();
    };
  }

  function startClock() { let last = Date.now(); exam.tick = setInterval(() => { const now = Date.now(); exam.left -= (now - last) / 1000; last = now; drawClock(); if (exam.left <= 0) nextSection(t('timeUp')); }, 250); }
  function stopClock() { if (exam) { clearInterval(exam.tick); exam.tick = null; } }
  function drawClock() {
    const c = $('#clock'); if (!c) return;
    const s = Math.max(0, Math.ceil(exam.left));
    c.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
    c.parentNode.classList.toggle('low', s <= 60);
  }
  function drawProgress() { const p = doneSteps() / total * 100, k = $('.track'); k.style.setProperty('--p', p + '%'); k.setAttribute('aria-valuenow', Math.round(p)); }

  function nextStep() {
    const s = C.sections[exam.sec];
    if (exam.step >= s.steps) return nextSection();
    const it = E.pick(exam.bank[s.id], E.estimate(exam.answers), exam.used, exam.seen);
    if (!it) return nextSection();
    exam.used.add(it.id); exam.seen.add(it.id);
    drawProgress();
    if (s.id === 'use') return ask({ b: it.b, skill: it.skill, q: it.q, o: it.o }, '', () => { exam.step++; nextStep(); });
    const left = { n: C.maxPlays }, qs = it.qs;
    let i = 0;
    const go = () => {
      if (i >= qs.length) { stopAudio(); exam.step++; return nextStep(); }
      const q = qs[i++];
      ask({ b: it.b, skill: s.id[0], q: q.q, o: q.o, part: `${i}/${qs.length}`, keep: i > 1 },
        s.id === 'reading' ? `<div class="passage" lang="${exam.lang}" dir="ltr">${esc(it.text)}</div>`
          : `<div class="player"><button type="button" id="play">${icon('play')}</button><div class="wave" aria-hidden="true">${'<i></i>'.repeat(24)}</div><p id="plays"></p></div>`, go);
      if (s.id === 'listening') player(it, left, () => { stopAudio(); exam.step++; nextStep(); });
    };
    go();
  }

  function player(it, left, skip) {
    const box = $('.player'), b = $('#play'), p = $('#plays');
    let a = exam.audio;
    if (!a || a.dataset.id !== it.id) { stopAudio(); a = exam.audio = new Audio(it.audio); a.dataset.id = it.id; a.preload = 'auto'; }
    const draw = () => {
      const on = !a.paused && !a.ended;
      box.classList.toggle('on', on); b.disabled = on || left.n <= 0;
      b.setAttribute('aria-label', t('play'));
      p.textContent = on ? t('playing') : left.n > 0 ? `${t('play')} (${t('playsLeft', { n: left.n })})` : t('noPlays');
    };
    const fail = () => { if (exam && exam.audio === a && $('#plays')) { p.innerHTML = `${t('audioErr')} <button type="button" class="link" id="skip">${t('skip')}</button>`; $('#skip').onclick = skip; } };
    a.onplaying = a.onended = a.onpause = draw; a.onerror = fail;
    b.onclick = () => { if (left.n <= 0) return; b.disabled = true; a.currentTime = 0; a.play().then(() => { left.n--; draw(); }, fail); };
    draw();
    if (a.error) fail();
  }
  function stopAudio() { if (exam && exam.audio) { const a = exam.audio; a.onplaying = a.onended = a.onpause = a.onerror = null; a.pause(); exam.audio = null; } }

  function ask(q, extra, done) {
    const host = $('#q'), began = Date.now(), opts = shuffle(q.o), right = q.o[0];
    const stem = esc(q.q).replace('___', '<span class="gap" aria-label="…"></span>');
    host.innerHTML = `<div class="card ${extra ? 'wide' : ''} ${q.keep ? 'keep' : ''}">${extra}
        <div class="ask"><p class="count">${t('question')} <bdi>${exam.answers.length + 1}</bdi></p>
        <h2 lang="${exam.lang}" dir="ltr" id="stem">${stem}</h2>
        <div class="opts" role="radiogroup" aria-labelledby="stem" lang="${exam.lang}" dir="ltr">${opts.map((o, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>
        <div class="row end"><button type="button" class="btn ghost light" id="idk">${t('idk')}</button><button type="button" class="btn gold" id="ok" disabled>${t('next')}</button></div></div></div>`;
    let pick = -1, sent = false;
    const btns = [...host.querySelectorAll('.opts button')], gap = $('.gap', host);
    const choose = i => { if (sent || !btns[i]) return; pick = i; btns.forEach((b, k) => { b.setAttribute('aria-checked', k === i); }); if (gap) { gap.textContent = opts[i]; gap.classList.add('full'); } $('#ok').disabled = false; };
    const send = i => {
      if (sent || G.covered) return; sent = true;
      exam.answers.push({ b: q.b, skill: q.skill, ok: i >= 0 && opts[i] === right });
      if (i >= 0) exam.times.push(Date.now() - began);
      exam.key = null;
      const card = $('.card', host); card.classList.add('out');
      const run = exam; setTimeout(() => { if (exam === run && document.contains(card)) done(); }, 220);
    };
    btns.forEach((b, i) => { b.onclick = () => choose(i); });
    $('#ok').onclick = () => send(pick);
    $('#idk').onclick = () => send(-1);
    exam.key = e => { if (e.key >= '1' && e.key <= '4') choose(+e.key - 1); else if (e.key === 'Enter' && pick >= 0 && e.target.tagName !== 'BUTTON') send(pick); };
    say(q.q.replace('___', '…'));
  }
  document.addEventListener('keydown', e => { if (exam && exam.key && !G.covered && !$('dialog[open]')) exam.key(e); });

  function askQuit() {
    const d = document.createElement('dialog');
    d.innerHTML = `<p>${t('quitAsk')}</p><div class="row"><button type="button" class="btn gold" id="no">${t('quitNo')}</button><button type="button" class="btn ghost" id="yes">${t('quitYes')}</button></div>`;
    document.body.appendChild(d); d.showModal(); d.onclose = () => d.remove();
    $('#no', d).onclick = () => d.close();
    $('#yes', d).onclick = () => { d.close(); G.stop(); ended('quit'); };
  }

  // ---------- protection callbacks ----------
  function watermark(name) {
    const d = new Date(), txt = `${name}  ${d.toLocaleDateString('fr-DZ')} ${d.toTimeString().slice(0, 5)}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="170"><text x="150" y="90" text-anchor="middle" transform="rotate(-24 150 85)" font-family="Tahoma,Arial,sans-serif" font-size="16" font-weight="700" fill="#6a45b8" fill-opacity=".13">${esc(txt)}</text></svg>`;
    document.documentElement.style.setProperty('--wm', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  function onCover(kind, left, warnings) {
    if (exam && exam.audio) exam.audio.pause();
    const text = { away: 'coverAway', fs: 'coverFs', shot: 'coverShot', back: 'coverBack' }[kind];
    coverEl.hidden = false; document.documentElement.classList.add('covered');
    coverEl.innerHTML = `<div><h2>${t('cover')}</h2><p>${t(text, { n: left })}</p><p class="warn">${t('warn', { a: warnings, b: C.maxWarnings })}</p><button type="button" class="btn gold" id="res">${t('resume')}</button></div>`;
    $('#res').onclick = G.resume;
  }
  function onUncover() { coverEl.hidden = true; document.documentElement.classList.remove('covered'); }

  function clean() {
    stopClock(); stopAudio(); onUncover(); document.querySelectorAll('dialog').forEach(d => d.remove());
    if (exam) store.set('seen_' + exam.lang, [...exam.seen].slice(-70));
  }
  function ended(reason) {
    clean(); const lang = exam && exam.lang; exam = null;
    const key = { left: 'endLeft', warnings: 'endWarnings', closed: 'endClosed', quit: 'endQuit', few: 'endFew' }[reason];
    const draw = () => {
      show(`<section class="sheet ended"><h1>${reason === 'few' ? T.langs[lang] : t('endTitle')}</h1><p class="lead">${t(key)}</p>
        <div class="row"><button type="button" class="btn gold" id="again">${t('again')}</button>${lang ? `<button type="button" class="btn ghost" id="hm">${t('home')}</button>` : ''}</div></section>`, 'plain', draw);
      $('#again').onclick = () => lang ? rules(lang) : home();
      if (lang) $('#hm').onclick = home;
    };
    draw();
  }

  // ---------- result ----------
  // The code ties name, language, level, date and warnings together, so an edited
  // message is noticed. It is a tripwire, not cryptographic proof.
  function hash(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57; s = 'bs40|' + s.normalize('NFC');
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).toUpperCase().slice(-7).padStart(7, '0');
  }
  const codeFor = (name, lang, level, day, w) => { const h = `${lang.toUpperCase()}-${level.replace('.', '')}-${day}-${w}`; return `BS-${h}-${hash(name + '|' + h)}`; };

  function finish() {
    if (exam.answers.length < C.minAnswers) { G.stop(); return ended('few'); }
    const warnings = G.warnings, x = exam, r = E.result(x.answers, x.lang);
    G.stop(); clean(); exam = null;
    const med = x.times.slice().sort((a, b) => a - b)[x.times.length >> 1] || 9999;
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    const day = `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const rec = { name: x.name, lang: x.lang, level: r.level, index: r.index, names: r.names, skills: r.skills, confidence: r.confidence, starter: r.starter, warnings, fast: x.times.length > 9 && med < 2000, date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`, code: codeFor(x.name, x.lang, r.level, day, warnings) };
    store.set('results', [rec].concat(store.get('results', [])).slice(0, 5));
    result(rec, true);
  }

  function result(r, first) {
    const big = r.level.slice(0, 2), names = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const bars = ['g', 'v', 'r', 'l'].filter(k => r.skills[k]).map(k => { const s = r.skills[k]; return `<li><span>${t(k)}</span><div class="meter" dir="ltr"><i style="--w:${Math.max(4, Math.min(100, s.x / 6 * 100)).toFixed(1)}%"></i></div><b><bdi>${s.level}</bdi></b></li>`; }).join('');
    show(`<section class="res"><div class="res-top"><h1>${t('resTitle', { name: `<bdi>${esc(r.name)}</bdi>`, lang: ui === 'fr' ? T.langs[r.lang].toLowerCase() : T.langs[r.lang] })}</h1>
          <p class="badge" dir="ltr">${r.level}</p><p class="can">${r.starter ? t('starter') : T.can[big]}</p></div>
        <div id="scene" class="res-scene"></div></section>
      <section class="send"><h2>${t('sendTitle')}</h2>
        <div class="contacts"><a class="c wa" id="wa" target="_blank" rel="noopener">${icon('wa')}${t('wa')}</a><button type="button" class="c" id="ig">${icon('ig')}${t('ig')}</button><button type="button" class="c" id="fb">${icon('fb')}${t('fb')}</button><a class="c" href="tel:${C.phone}">${icon('call')}${t('call')}</a></div>
        <p class="fine" id="cn">${t('copyNote')}</p><textarea id="tx" readonly hidden></textarea></section>
      <section class="detail"><h2>${t('skills')}</h2><ul class="bars">${bars}</ul><div class="axis" dir="ltr">${names.map(n => `<span>${n}</span>`).join('')}</div>
        <p>${T.conf[r.confidence]}</p><p>${t('note')}</p><button type="button" class="btn ghost" id="other">${t('other')}</button></section>`, 'result', () => result(r));
    killScene = S.land($('#scene'), r.names, r.index, `${T.langs[r.lang]} ${r.level}`, () => { document.body.classList.add('landed'); if (first) S.starburst(); });

    const msg = fill(T.msg, { name: r.name, lang: T.langs[r.lang], level: r.level, date: r.date, warnings: r.warnings, code: r.code, fast: r.fast ? T.fast : '', skills: Object.keys(r.skills).map(k => `${t(k)} ${r.skills[k].level}`).join(' / ') });
    $('#wa').href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
    const chat = async url => {
      let ok = false;
      const w = window.open('', '_blank'); // opened inside the click so it is not blocked
      try { await navigator.clipboard.writeText(msg); ok = true; } catch (e) {
        const x = $('#tx'); x.hidden = false; x.value = msg; x.select(); try { ok = document.execCommand('copy'); } catch (e2) {} if (ok) x.hidden = true;
      }
      $('#cn').textContent = t(ok ? 'copied' : 'copyFail');
      if (w) { w.opener = null; w.location.href = url; } else if (ok) location.href = url;
    };
    $('#ig').onclick = () => chat(`https://ig.me/m/${C.instagram}`);
    $('#fb').onclick = () => chat(`https://m.me/${C.facebookId}`);
    $('#other').onclick = home;
  }

  // ---------- teacher page: index.html#check ----------
  function check() {
    show(`<section class="sheet"><h1>${t('checkTitle')}</h1><form id="f"><label for="m">${t('checkLead')}</label><textarea id="m" rows="10" dir="auto"></textarea>
      <div class="row"><button class="btn gold">${t('checkBtn')}</button></div><p id="out" role="status"></p></form></section>`, 'plain', check);
    $('#f').onsubmit = e => {
      e.preventDefault();
      const txt = $('#m').value, out = $('#out'), m = txt.match(/BS-((EN|FR|ES|DE)-([ABC][12])([12]?)-(\d\d)(\d\d)(\d\d)-(\d+))-([0-9A-Z]{7})/);
      if (!m) { out.className = 'bad'; out.textContent = t('checkNone'); return; }
      const level = m[3] + (m[4] ? '.' + m[4] : ''), date = `${m[7]}/${m[6]}/20${m[5]}`;
      const lines = txt.split('\n').map(l => l.replace(/^[^:]*:/, '').trim());
      // The code must match the name, and the visible lines must agree with the code.
      const ok = lines.some(n => n && hash(n + '|' + m[1]) === m[9]) && lines.includes(level) && lines.includes(date) && lines.includes(m[8]);
      out.className = ok ? 'good' : 'bad';
      out.textContent = ok ? t('checkOk', { lang: T.langs[m[2].toLowerCase()], level, date, warnings: m[8] }) : t('checkBad');
    };
  }

  // ---------- start ----------
  chrome();
  if (G.wasInterrupted()) ended('closed');
  else if (location.hash === '#check') check();
  else home();
  window.addEventListener('hashchange', () => { if (!exam) (location.hash === '#check' ? check : home)(); });
})();
