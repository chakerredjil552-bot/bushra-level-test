(function () {
  'use strict';
  const C = window.BSCONFIG, E = window.BSEngine, G = window.BSGuard, S = window.BSScene, ICON = window.BSICONS;
  const HELLO = { en: 'Hello', fr: 'Bonjour', es: '¡Hola!', de: 'Hallo' };
  const BIG = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const app = $('#app'), top = $('#top'), rail = $('#rail'), foot = $('#foot'), coverEl = $('#cover');

  // Shown during the whole test, always in Arabic.
  const HONEST = [
    'لا تغشّ. هذا الاختبار ليعطيك مستواك الحقيقي.',
    'كن صادقًا مع نفسك، فالنتيجة لك أنت.',
    'الغش يعطيك رقمًا، والصدق يعطيك مستواك.',
    'لا تعرف الجواب؟ لا تخمّن، واصل إلى التالي.',
    'إذا غششت ستدخل فوجًا أصعب من مستواك.',
    'لا قاموس ولا ترجمة. اعتمد على نفسك.',
    'خذ نفسًا وركّز. أنت تقيس نفسك، لا غيرك.'
  ];

  // ---------- small helpers ----------
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('bs_' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bs_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const say = s => { $('#live').textContent = s; };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

  let ui = store.get('ui', null);
  if (!window.BSI18N[ui]) { const n = (navigator.language || 'ar').slice(0, 2); ui = window.BSI18N[n] ? n : 'ar'; }
  let T = window.BSI18N[ui];
  const t = (k, o) => o ? fill(T[k], o) : T[k];

  // ---------- frame: header, side buttons, footer ----------
  let redraw = null, kill = [], exam = null, view = 'home';
  function show(html, cls, again) {
    kill.forEach(f => f()); kill = [];
    redraw = again || null;
    document.body.className = cls || '';
    app.innerHTML = html;
    scrollTo({ top: 0, behavior: 'instant' });
    kill.push(S.reveal(app));
  }
  const theme = () => document.documentElement.dataset.theme;
  function paintTheme() {
    const dark = theme() === 'dark';
    $('meta[name=theme-color]').content = dark ? '#071521' : '#d5ecf3';
    $$('[data-theme-btn]').forEach(b => { b.innerHTML = icon(dark ? 'sun' : 'moon'); b.setAttribute('aria-label', t(dark ? 'toLight' : 'toDark')); b.title = t(dark ? 'toLight' : 'toDark'); });
  }
  const NAV = [['home', 'home', 'navHome'], ['test', 'test', 'navTest'], ['levels', 'levels', 'navLevels'], ['how', 'how', 'navHow'], ['results', 'results', 'navResults'], ['contact', 'chat', 'navContact']];
  function mark(id) { $$('[data-nav]').forEach(b => b.setAttribute('aria-current', b.dataset.nav === id)); }
  function go(id) {
    if (id === 'results') return history_();
    const jump = () => { const el = id === 'home' ? document.body : id === 'contact' ? foot : $('#' + id); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    if (id !== 'contact' && view !== 'home') { if (location.hash) history.replaceState(null, '', location.pathname); home(); requestAnimationFrame(jump); } else jump();
  }
  function chrome() {
    document.documentElement.lang = ui; document.documentElement.dir = T.dir;
    const tools = `<button type="button" class="round" data-theme-btn></button><div class="ui" role="group" aria-label="Language">${['ar', 'fr', 'en'].map(l => `<button type="button" data-ui="${l}" lang="${l}" aria-pressed="${l === ui}">${{ ar: 'ع', fr: 'FR', en: 'EN' }[l]}</button>`).join('')}</div>`;
    top.innerHTML = `<button type="button" class="brand"><img src="img/logo-320.png" alt="" width="46" height="46"><span>${T.schoolName}</span></button><div class="tools">${tools}</div>`;
    rail.setAttribute('aria-label', T.schoolName);
    rail.innerHTML = NAV.map(([id, ic, k]) => `<button type="button" data-nav="${id}">${icon(ic)}<span>${t(k)}</span></button>`).join('');
    $('.brand').onclick = () => go('home');
    $$('[data-nav]').forEach(b => b.onclick = () => go(b.dataset.nav));
    $$('[data-ui]').forEach(b => b.onclick = () => { ui = b.dataset.ui; T = window.BSI18N[ui]; store.set('ui', ui); chrome(); if (redraw) redraw(); });
    $$('[data-theme-btn]').forEach(b => b.onclick = () => { const n = theme() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('bs_theme', n); } catch (e) {} paintTheme(); });
    paintTheme(); mark(view);
    foot.innerHTML = `<h2>${t('find')}</h2><nav>
      <a href="${C.map}" target="_blank" rel="noopener">${icon('pin')}<span>${t('city')}</span></a>
      <a href="tel:${C.phone}">${icon('call')}<bdi dir="ltr">${C.phoneLabel}</bdi></a>
      <a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">${icon('wa')}<span>${t('wa')}</span></a>
      <a href="https://www.instagram.com/${C.instagram}/" target="_blank" rel="noopener">${icon('ig')}<bdi>${C.instagram}</bdi></a>
      <a href="https://www.facebook.com/profile.php?id=${C.facebookId}" target="_blank" rel="noopener">${icon('fb')}<span>Facebook</span></a>
      <a href="${C.site}" target="_blank" rel="noopener"><span>${t('website')}</span></a><a href="#sources"><span>${t('sources')}</span></a></nav>`;
  }

  // ---------- home ----------
  function home() {
    view = 'home';
    show(`<section class="hero"><div id="land"></div>
        <div class="hero-text"><h1>${t('title')}</h1><p>${t('lead')}</p><button type="button" class="btn main" id="cta">${t('start')}</button></div>
        <p class="peak">${t('peak')}</p></section>
      <section class="pick" id="test"><h2 class="rv">${t('choose')}</h2>
        <div class="langs">${['en', 'fr', 'es', 'de'].map((l, i) => `<button type="button" class="lang rv ${l}" data-lang="${l}" style="--d:${i}"><span class="hello" lang="${l}" dir="ltr">${HELLO[l]}</span><span class="lname">${T.langs[l]}</span><span class="range" dir="ltr">A1 → C2</span>${S.ridge(3 + i * 5)}</button>`).join('')}</div></section>
      <section class="stage" id="levels"><div class="pin"><div class="wash"></div>
        <div class="stage-text"><h2>${t('climb')}</h2><p class="hint">${t('climbLead')}</p><div class="cards">${BIG.map((b, i) => `<article data-l="${i}"><b dir="ltr">${b}</b><p>${T.can[b]}</p></article>`).join('')}</div></div>
        <div class="mount" id="mount"></div></div></section>
      <section class="how" id="how"><h2 class="rv">${t('how')}</h2>
        <div class="facts">${[1, 2, 3, 4].map(n => `<div class="fact rv" style="--d:${n % 2}"><h3>${t('how' + n)}</h3><p>${t(`how${n}t`)}</p></div>`).join('')}</div>
        <div class="two">${['std', 'fast'].map((m, i) => `<div class="rv" style="--d:${i}"><h3>${t(m)}</h3><p class="big">${t(m + 'Info')}</p><p>${t(m + 'Why')}</p></div>`).join('')}</div></section>`, 'home', home);
    const cards = $$('.cards article');
    kill.push(S.motion({
      layers: S.hero($('#land'), t('peak')), heroText: $('.hero-text'), stage: $('#levels'),
      climber: S.climb($('#mount'), BIG, 'A1 → C2'), onLevel: i => cards.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('gone', k < i); })
    }));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(e.target.id || 'home'); }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').concat(foot).forEach(s => io.observe(s)); foot.dataset.id = 'contact';
    kill.push(() => io.disconnect());
    $('#cta').onclick = () => go('test');
    $$('[data-lang]').forEach(b => b.onclick = () => setup(b.dataset.lang));
    mark('home');
  }

  // ---------- before the test ----------
  function setup(lang, typed, mode) {
    view = 'test'; mode = mode || 'std';
    show(`<section class="setup ${lang}">
        <div class="setup-side"><button type="button" class="link" id="back">${t('back')}</button>
          <p class="hello" lang="${lang}" dir="ltr">${HELLO[lang]}</p><p class="lname">${T.langs[lang]}</p>
          <h2>${t('rulesTitle')}</h2><ol>${T.rules.map(r => `<li>${r}</li>`).join('')}</ol>${S.ridge(8)}</div>
        <form id="f" novalidate>
          <p class="honest" lang="ar" dir="rtl">${HONEST[0]}</p>
          <fieldset><legend>${t('mode')}</legend>${['std', 'fast'].map(m => `<label class="mode"><input type="radio" name="mode" value="${m}" ${m === mode ? 'checked' : ''}><span><b>${t(m)}</b><span class="info">${t(m + 'Info')}</span><small>${t(m + 'Why')}</small></span></label>`).join('')}</fieldset>
          <label for="name" class="lb">${t('nameLabel')}</label>
          <input id="name" maxlength="30" autocomplete="given-name" placeholder="${esc(t('namePh'))}" value="${esc(typed !== undefined ? typed : store.get('name', ''))}" aria-describedby="nn ne">
          <p class="err" id="ne" role="alert"></p><p class="fine" id="nn">${t('nameNote')}</p>
          <div class="row"><button type="submit" class="btn main" id="go">${t('go')}</button><button type="button" class="btn" id="snd">${icon('snd')}${t('sound')}</button></div>
        </form></section>`, 'plain', () => setup(lang, $('#name').value, $('[name=mode]:checked').value));
    mark('test');
    $('#back').onclick = () => go('test');
    $('#snd').onclick = chime;
    $('#f').onsubmit = async ev => {
      ev.preventDefault();
      const name = $('#name').value.replace(/\s+/g, ' ').trim(), m = $('[name=mode]:checked').value;
      if (!name) { $('#ne').textContent = t('nameErr'); $('#name').focus(); return; }
      store.set('name', name);
      const b = $('#go'); b.disabled = true; b.textContent = t('loading');
      // Full screen must be requested straight from the click, so the bank loads alongside.
      const load = loadBank(lang).then(x => x, () => null);
      document.activeElement.blur();
      const ok = await G.start({ onEnd: ended, onCover, onUncover });
      const bank = await load;
      if (!ok) return;
      if (!bank) { G.stop(); setup(lang, name, m); $('#ne').textContent = t('loadErr'); return; }
      begin(lang, name, bank, m);
    };
  }

  function chime() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const a = new A();[523, 659, 784].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), w = a.currentTime + i * .18; o.frequency.value = f; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(.25, w + .02); g.gain.exponentialRampToValueAtTime(.001, w + .45); o.connect(g).connect(a.destination); o.start(w); o.stop(w + .5); });
    setTimeout(() => a.close(), 1500);
  }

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
  function begin(lang, name, bank, mode) {
    const plan = C.modes[mode], seen = store.get('seen2_' + lang, []);
    const run = E.session({ bank, parts: plan, order: new Map(seen.map((id, i) => [id, i])) });
    exam = { lang, name, bank, mode, plan, run, seen, sec: -1, left: 0, flush: null, tick: null, times: [], shown: 0, audio: null, tip: 0 };
    watermark(name);
    show(`<section class="ex ${lang}"><header class="bar">
        <p class="ex-lang"><b>${T.langs[lang]}</b><span id="where"></span></p>
        <ol class="parts">${plan.map(s => `<li data-s="${s.id}"><span>${t(s.id)}</span><i><b></b></i></li>`).join('')}</ol>
        <div class="clock">${icon('clock')}<bdi id="clock"></bdi></div>
        <button type="button" class="link" id="quit">${t('quit')}</button></header>
      <div class="ex-main"><p class="honest" id="tip" lang="ar" dir="rtl"></p><div id="q"></div></div></section>`, 'exam');
    $('#quit').onclick = askQuit;
    nextSection();
  }
  function tip() { const p = $('#tip'); p.textContent = HONEST[exam.tip++ % HONEST.length]; p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); }

  function nextSection(late, moved) {
    stopClock(); stopAudio(); exam.key = null;
    if (exam.flush) exam.flush(); // time ran out in the middle of a page: keep what was chosen
    if (late) exam.run.stop();
    const go = moved || exam.run.next();
    if (go.end) return finish();
    exam.sec = go.index;
    const s = exam.plan[exam.sec];
    exam.left = s.minutes * 60;
    drawClock(); drawProgress(); tip();
    const key = s.id[0].toUpperCase() + s.id.slice(1), run = exam;
    $('#q').innerHTML = `<div class="intro"><p class="part">${t('section', { a: exam.sec + 1, b: exam.plan.length })}</p><h1>${t(s.id)}</h1>
        ${late ? `<p class="late">${t('timeUp')}</p>` : ''}
        <p>${t('intro' + key)}</p><p class="fine">${t('partInfo', { n: s.max, m: s.minutes })}</p>
        <button type="button" class="btn main" id="go">${t('begin')}</button><p class="fine" id="auto"></p></div>`;
    // No pause between sections: the next one starts by itself.
    let n = C.breakSeconds, timer;
    const startNow = () => { clearInterval(timer); if (exam !== run) return; startClock(); nextStep(); };
    const draw = () => { $('#auto').textContent = t('autoIn', { n }); };
    draw();
    timer = exam.tick = setInterval(() => { if (exam !== run) return clearInterval(timer); if (--n <= 0) startNow(); else draw(); }, 1000);
    $('#go').onclick = startNow;
    scrollTo(0, 0);
  }

  function startClock() { let last = Date.now(); stopClock(); exam.tick = setInterval(() => { const now = Date.now(); exam.left -= (now - last) / 1000; last = now; drawClock(); if (exam.left <= 0) nextSection(true); }, 250); }
  function stopClock() { if (exam) { clearInterval(exam.tick); exam.tick = null; } }
  function drawClock() {
    const s = Math.max(0, Math.ceil(exam.left)), txt = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, c = $('#clock');
    if (c.textContent !== txt) { c.textContent = txt; c.parentNode.classList.toggle('low', s <= 60); }
  }
  function drawProgress() {
    $$('.parts li').forEach((li, i) => { li.classList.toggle('now', i === exam.sec); li.classList.toggle('done', i < exam.sec); $('b', li).style.transform = `scaleX(${i < exam.sec ? 1 : i > exam.sec ? 0 : Math.min(1, exam.run.asked / exam.plan[i].max)})`; });
    $('#where').textContent = t('qNow', { a: exam.run.asked + 1 });
  }

  function nextStep() {
    const s = exam.plan[exam.sec], got = exam.run.next();
    // The part is over: next() has already moved on, so show the screen between two parts.
    if (!got.item) return nextSection(false, got);
    const it = got.item, run = exam.run;
    exam.seen = exam.seen.filter(id => id !== it.id).concat(it.id);
    drawProgress();
    const done = () => { stopAudio(); nextStep(); };
    if (s.id === 'use') return ask(it, done);
    page(it, s, done);
    // A recording that will not play must not count against the student.
    if (s.id === 'listening') player(it, { n: C.maxPlays }, () => { exam.flush = null; run.skip(); done(); });
  }

  // A text or recording with all its questions on one page.
  function page(it, s, done) {
    const host = $('#q'), began = Date.now(), run = exam, picks = it.qs.map(() => -1), opts = it.qs.map(q => shuffle(q.o));
    tip();
    host.innerHTML = `<div class="card task ${s.id}" style="--wx:${Math.random() * 300 | 0}px;--wy:${Math.random() * 170 | 0}px">
        <div class="source">${s.id === 'reading' ? `<div class="passage" lang="${exam.lang}" dir="ltr">${esc(it.text)}</div>${it.src ? `<p class="src" dir="ltr">${esc(it.src.name)} (${esc(it.src.licence)})</p>` : ''}`
          : `<div class="player"><button type="button" id="play">${icon('play')}</button><div class="wave" aria-hidden="true">${'<i></i>'.repeat(20)}</div><p id="plays"></p>${it.src ? `<p class="src" dir="ltr">${esc(it.src.name)} (${esc(it.src.licence)})</p>` : ''}</div>`}</div>
        <div class="qs"><div lang="${exam.lang}" dir="ltr">${it.qs.map((q, k) => `<fieldset class="q"><legend><b>${k + 1}</b><span>${esc(q.q)}</span></legend>${opts[k].map((o, i) => `<label><input type="radio" name="q${k}" value="${i}"><span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}</div>
        <div class="row end"><p class="blank" id="blank" role="status"></p><button type="button" class="btn main" id="ok">${t('nextPage')}</button></div></div></div>`;
    const save = all => {
      const each = (Date.now() - began) / it.qs.length;
      it.qs.forEach((q, k) => { if (picks[k] >= 0) run.times.push(each); });
      // An empty answer counts as "I don't know". When the clock stops first, it counts for nothing.
      run.run.put(it.qs.map((q, k) => picks[k] < 0 ? (all ? -1 : undefined) : opts[k][picks[k]] === q.o[0] ? 1 : 0));
      run.flush = null;
    };
    exam.flush = () => save(false);
    $$('input', host).forEach(r => { r.onchange = () => { picks[+r.name.slice(1)] = +r.value; left(); }; });
    // Shown before the button is pressed, so one tap is always enough.
    const left = () => { const n = picks.filter(p => p < 0).length; $('#blank').textContent = n ? t('blank', { n }) : ''; };
    left();
    $('#ok').onclick = () => {
      if (G.covered || exam !== run || !exam.flush) return;
      save(true);
      const card = $('.card', host); card.classList.add('out');
      setTimeout(() => { if (exam === run && document.contains(card)) { scrollTo(0, 0); done(); } }, 200);
    };
  }

  function player(it, left, skip) {
    const box = $('.player'), b = $('#play'), p = $('#plays');
    let a = exam.audio;
    if (!a || a.dataset.id !== it.id) { stopAudio(); a = exam.audio = new Audio(it.audio); a.dataset.id = it.id; a.preload = 'auto'; }
    const draw = () => {
      const on = !a.paused && !a.ended;
      const held = a.paused && !a.ended && a.currentTime > 0; // stopped halfway by a warning screen
      box.classList.toggle('on', on); b.disabled = !held && left.n <= 0;
      const ic = on ? 'again' : 'play';
      if (b.dataset.ic !== ic) { b.dataset.ic = ic; b.innerHTML = icon(ic); }
      b.setAttribute('aria-label', t(on ? 'replay' : 'play'));
      p.textContent = on ? (left.n > 0 ? `${t('replay')} (${t('playsLeft', { n: left.n })})` : t('playing')) : held ? t('goOn') : left.n > 0 ? `${t('play')} (${t('playsLeft', { n: left.n })})` : t('noPlays');
    };
    const fail = () => { if (exam && exam.audio === a && $('#plays')) { p.innerHTML = `${t('audioErr')} <button type="button" class="link" id="skip">${t('skip')}</button>`; $('#skip').onclick = skip; } };
    a.onplaying = a.onended = a.onpause = draw; a.onerror = fail;
    // Always the same Audio element, so a restart can never sound twice.
    b.onclick = () => {
      const held = a.paused && !a.ended && a.currentTime > 0;
      if (!held && left.n <= 0) return;
      if (!a.paused && !a.ended) { left.n--; a.currentTime = 0; return draw(); }
      b.disabled = true; if (!held) a.currentTime = 0;
      a.play().then(() => { if (!held) left.n--; draw(); }, fail);
    };
    draw();
    if (a.error) fail();
  }
  function stopAudio() { if (exam && exam.audio) { const a = exam.audio; a.onplaying = a.onended = a.onpause = a.onerror = null; a.pause(); exam.audio = null; } }

  function ask(q, done) {
    const host = $('#q'), began = Date.now(), opts = shuffle(q.o), right = q.o[0];
    if (++exam.shown % 3 === 0) tip();
    const stem = esc(q.q).replace('___', '<span class="gap" aria-label="…"></span>');
    host.innerHTML = `<div class="card" style="--wx:${Math.random() * 300 | 0}px;--wy:${Math.random() * 170 | 0}px">
        <div class="ask"><h2 lang="${exam.lang}" dir="ltr" id="stem">${stem}</h2>
        <div class="opts" role="radiogroup" aria-labelledby="stem" lang="${exam.lang}" dir="ltr">${opts.map((o, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}" style="--d:${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>
        <div class="row end"><button type="button" class="btn" id="idk">${t('idk')}</button><button type="button" class="btn main" id="ok" disabled>${t('next')}</button></div></div></div>`;
    let pick = -1, sent = false;
    const btns = $$('.opts button', host), gap = $('.gap', host);
    const choose = i => { if (sent || !btns[i]) return; pick = i; btns.forEach((b, k) => b.setAttribute('aria-checked', k === i)); if (gap) { gap.textContent = opts[i]; gap.classList.add('full'); } $('#ok').disabled = false; };
    const send = i => {
      if (sent || G.covered) return; sent = true;
      exam.run.put([i < 0 ? -1 : opts[i] === right ? 1 : 0]);
      if (i >= 0) exam.times.push(Date.now() - began);
      exam.key = null;
      const card = $('.card', host), run = exam; card.classList.add('out');
      setTimeout(() => { if (exam === run && document.contains(card)) { scrollTo(0, 0); done(); } }, 200);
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
    d.innerHTML = `<p>${t('quitAsk')}</p><div class="row"><button type="button" class="btn main" id="no">${t('quitNo')}</button><button type="button" class="btn" id="yes">${t('quitYes')}</button></div>`;
    document.body.appendChild(d); d.showModal(); d.onclose = () => d.remove();
    $('#no', d).onclick = () => d.close();
    $('#yes', d).onclick = () => { d.close(); G.stop(); ended('quit'); };
  }

  // ---------- protection callbacks ----------
  function watermark(name) {
    const d = new Date(), txt = `${name}  ${d.toLocaleDateString('fr-DZ')} ${d.toTimeString().slice(0, 5)}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="170"><text x="150" y="90" text-anchor="middle" transform="rotate(-24 150 85)" font-family="Tahoma,Arial,sans-serif" font-size="15" font-weight="700" fill="#5b8fa3" fill-opacity=".17">${esc(txt)}</text></svg>`;
    document.documentElement.style.setProperty('--wm', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  function onCover(kind, left, warnings) {
    if (exam && exam.audio) exam.audio.pause();
    const text = { away: 'coverAway', fs: 'coverFs', shot: 'coverShot', back: 'coverBack' }[kind];
    coverEl.hidden = false; document.documentElement.classList.add('covered');
    coverEl.innerHTML = `<div><h2>${t('cover')}</h2><p>${t(text, { n: left })}</p><p class="warn">${t('warn', { a: warnings, b: C.maxWarnings })}</p><button type="button" class="btn main" id="res">${t('resume')}</button><p class="honest" lang="ar" dir="rtl">${HONEST[0]}</p></div>`;
    $('#res').onclick = G.resume;
  }
  function onUncover() { coverEl.hidden = true; document.documentElement.classList.remove('covered'); }

  function clean() {
    stopClock(); stopAudio(); onUncover(); $$('dialog').forEach(d => d.remove());
    if (exam) store.set('seen2_' + exam.lang, exam.seen.slice(-260));
  }
  function ended(reason) {
    clean(); const lang = exam && exam.lang, mode = exam && exam.mode; exam = null; view = 'ended';
    const key = { left: 'endLeft', warnings: 'endWarnings', closed: 'endClosed', quit: 'endQuit', few: 'endFew' }[reason];
    const draw = () => {
      show(`<section class="sheet"><h1>${reason === 'few' ? T.langs[lang] : t('endTitle')}</h1><p class="lead">${t(key, { n: C.minAnswers })}</p>
        <div class="row"><button type="button" class="btn main" id="again">${t('again')}</button>${lang ? `<button type="button" class="btn" id="hm">${t('home')}</button>` : ''}</div></section>`, 'plain', draw);
      mark('');
      $('#again').onclick = () => lang ? setup(lang, undefined, mode) : go('test');
      if (lang) $('#hm').onclick = home;
    };
    draw();
  }

  // ---------- result ----------
  // The code ties name, language, level, date, warnings and answers together, so an
  // edited message is noticed. It is a tripwire, not cryptographic proof.
  function hash(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57; s = 'bs40|' + s.normalize('NFC');
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).toUpperCase().slice(-7).padStart(7, '0');
  }

  function finish() {
    if (exam.run.answers.length < C.minAnswers) { G.stop(); return ended('few'); }
    const x = exam, warnings = G.warnings, r = E.result(x.run.answers, x.lang);
    G.stop(); clean(); exam = null;
    const med = x.times.slice().sort((a, b) => a - b)[x.times.length >> 1] || 9999;
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    const head = `${x.lang.toUpperCase()}-${r.level}-${r.score}-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${warnings}-${x.mode === 'std' ? 'T' : 'K'}${r.n}`;
    const rec = { v: 2, name: x.name, lang: x.lang, mode: x.mode, n: r.n, level: r.level, score: r.score, start: r.start, lower: r.lower, focus: r.focus, near: r.near, sure: r.sure, index: r.index, bars: r.bars.map(b => ({ level: b.level, share: b.share, pass: b.pass })), skills: r.skills, warnings, quick: x.times.length > 9 && med < 2000, date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`, code: `BS-${head}-${hash(x.name + '|' + head + '|' + r.start)}` };
    store.set('results', [rec].concat(store.get('results', [])).slice(0, 10));
    result(rec);
  }

  function result(r) {
    view = 'results';
    const inText = l => ui === 'fr' ? T.langs[l].toLowerCase() : T.langs[l];
    const row = (name, share, end, cls) => `<li class="${cls || ''}"><span>${name}</span><div class="meter" dir="ltr"><i style="--w:${Math.max(.02, share).toFixed(3)}"></i></div><b dir="ltr">${end}</b></li>`;
    const bars = ['u', 'r', 'l'].filter(k => r.skills[k]).map(k => row(t(k), Math.min(1, Math.max(0, r.skills[k].x) / 6), r.skills[k].level)).join('');
    const levels = r.bars.map(b => row(`<bdi>${b.level}</bdi>`, b.share, `${Math.round(b.share * 100)} % ${b.pass ? '✓' : ''}`, b.pass ? 'ok' : 'no')).join('');
    const weak = Object.keys(r.skills).sort((a, b) => r.skills[a].x - r.skills[b].x).slice(0, 2), A = window.BSADVICE;
    const conf = r.sure >= .9 ? 'high' : r.sure >= .65 ? 'medium' : 'low', next = r.level !== 'C2';
    show(`<section class="res ${r.lang}"><div class="wash"></div><div class="res-text"><h1>${t('resTitle', { name: `<bdi>${esc(r.name)}</bdi>`, lang: inText(r.lang) })}</h1>
          <p class="badge" dir="ltr">${r.level}</p><p class="score">${t('score', { n: `<bdi>${r.score}</bdi>` })}</p><p class="can">${r.index < 0 ? t('starter') : T.can[r.level]}</p>
          <p class="count">${r.near ? t('near', { level: `<bdi>${r.near}</bdi>` }) + ' ' : ''}${t('doneNote', { a: `<bdi>${r.n}</bdi>` })}</p><button type="button" class="btn main" id="tosend">${t('sendMine')}</button></div>
        <div class="mount" id="mount"></div></section>
      <section class="plan ${r.lang}"><h2>${t('planTitle')}</h2>
        <div class="plan-top"><div class="startbox"><p>${t('startAt')}</p><b dir="ltr">${r.start}</b><p>${r.index < 0 ? t('startZero') : r.lower ? t('startLower', { skill: t(weak[0]).toLowerCase() }) : t(next ? 'startSame' : 'startTop')}</p></div>
          <div class="focusbox"><p>${t('focusOn')}</p><b>${r.focus ? t(r.focus) : t('balancedShort')}</b><p>${t(r.focus ? 'focusWhy' : 'balanced')}</p></div></div>
        <div class="plan-two"><div><h3>${t('studyFirst')}</h3><ul class="ticks" lang="${r.lang}" dir="ltr">${A.topics[r.lang][r.start].map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
          <div><h3>${t('howTo')}</h3><ul class="ticks">${weak.map(k => `<li><b>${t(k)}</b> ${esc((k === 'u' ? ['g', 'v'] : [k]).map(j => A.tips[ui][j][r.skills[k].level[0]]).join(' '))}</li>`).join('')}</ul></div></div></section>
      <section class="detail ${r.lang}"><h2>${t('levelsTitle')}</h2><p class="fine">${t('levelsNote')}</p><ul class="bars pass">${levels}</ul>
        <h2>${t('skills')}</h2><ul class="bars">${bars}</ul><div class="axis" dir="ltr">${BIG.map(n => `<span>${n}</span>`).join('')}</div>
        <p>${T.conf[conf]}</p>${official(r.lang)}</section>
      <section class="send" id="send"><h2>${t('sendTitle')}</h2>
        <div class="contacts"><a class="c wa" id="wa" target="_blank" rel="noopener">${icon('wa')}${t('wa')}</a><button type="button" class="c" id="ig">${icon('ig')}${t('ig')}</button><button type="button" class="c" id="fb">${icon('fb')}${t('fb')}</button><a class="c" href="tel:${C.phone}">${icon('call')}${t('call')}</a></div>
        <p class="fine" id="cn">${t('copyNote')}</p><textarea id="tx" readonly hidden></textarea><button type="button" class="btn" id="other">${t('other')}</button></section>`, 'result', () => result(r));
    mark('results');
    $('#tosend').onclick = () => $('#send').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    kill.push(S.land($('#mount'), E.LEVELS, Math.max(0, r.index), `${T.langs[r.lang]} ${r.level}`, () => $('.res').classList.add('landed')));

    const msg = fill(T.msg, { name: r.name, lang: T.langs[r.lang], level: r.level, score: r.score, start: r.start, focus: t(r.focus || 'balancedShort'), mode: t(r.mode), count: t('qCount', { n: r.n }), date: r.date, warnings: r.warnings, code: r.code, fast: r.quick ? T.quickAnswers : '', skills: Object.keys(r.skills).map(k => `${t(k)} ${r.skills[k].level}`).join(' / ') });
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
    $('#other').onclick = () => go('test');
  }

  function history_() {
    view = 'results';
    const list = store.get('results', []).filter(r => r.v === 2 && C.modes[r.mode] && T.langs[r.lang]);
    show(`<section class="sheet"><h1>${t('results')}</h1>${list.length ? `<ul class="hist">${list.map((r, i) => `<li class="rv ${r.lang}"><b dir="ltr">${r.level}</b><span><strong>${T.langs[r.lang]}</strong><small>${esc(r.name)}, <bdi>${r.score}/100</bdi>, ${t(r.mode)}, <bdi>${r.date}</bdi></small></span><button type="button" class="btn" data-r="${i}">${t('open')}</button></li>`).join('')}</ul>`
      : `<p class="lead">${t('noResults')}</p><div class="row"><button type="button" class="btn main" id="st">${t('start')}</button></div>`}</section>`, 'plain', history_);
    $$('[data-r]').forEach(b => b.onclick = () => result(list[+b.dataset.r]));
    if ($('#st')) $('#st').onclick = () => go('test');
    mark('results');
  }

  // ---------- honest note, official exams, sources ----------
  const link = ([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${esc(name)}</a>`;
  function official(lang) { return `<div class="official"><p>${t('note')}</p><p dir="auto">${t('officialLead')} ${C.official[lang].map(link).join(', ')}</p></div>`; }
  function sources() {
    view = 'sources';
    show(`<section class="sheet"><h1>${t('sources')}</h1><p class="lead">${t('sourcesLead')}</p><ul class="srcs">${C.sources.map(s => `<li><b dir="ltr">${link([s.name, s.url])}</b><small dir="ltr">${esc(s.licence)}</small><span>${s.what[ui]}</span></li>`).join('')}</ul>
      <h2>${t('officialTitle')}</h2><p class="lead">${t('note')}</p><ul class="srcs">${Object.keys(C.official).map(l => `<li><b>${T.langs[l]}</b><span dir="ltr">${C.official[l].map(link).join(', ')}</span></li>`).join('')}</ul></section>`, 'plain', sources);
    mark('');
  }

  // ---------- teacher page: index.html#check ----------
  function check() {
    view = 'check';
    show(`<section class="sheet"><h1>${t('checkTitle')}</h1><form id="f"><label for="m" class="lb">${t('checkLead')}</label><textarea id="m" rows="11" dir="auto"></textarea>
      <div class="row"><button class="btn main">${t('checkBtn')}</button></div><p id="out" role="status"></p></form></section>`, 'plain', check);
    mark('');
    $('#f').onsubmit = e => {
      e.preventDefault();
      const txt = $('#m').value, out = $('#out'), m = txt.match(/BS-((EN|FR|ES|DE)-([ABC][0-2])([12]?)-(\d{1,3})-(\d\d)(\d\d)(\d\d)-(\d+)-([SQTK])(\d+))-([0-9A-Z]{7})/);
      if (!m) { out.className = 'bad'; out.textContent = t('checkNone'); return; }
      const level = m[3] + (m[4] ? '.' + m[4] : ''), date = `${m[8]}/${m[7]}/20${m[6]}`;
      const lines = txt.split('\n').map(l => l.replace(/^[^:]*:/, '').trim());
      // The code must match the name, and the visible lines must agree with the code.
      // Two lines hold a level: first the result, then the level to start at.
      const starts = lines.filter(l => /^[ABC][0-2](\.[12])?$/.test(l));
      const ok = starts[0] === level && lines.some(n => n && hash(n + '|' + m[1] + '|' + starts[1]) === m[12]) && lines.includes(`${m[5]}/100`) && lines.includes(date) && lines.includes(m[9]) && new RegExp(`(^|\\D)${m[11]}(/\\d+$|\\D)`, 'm').test(txt.replace(m[0], ''));
      out.className = ok ? 'good' : 'bad';
      out.textContent = ok ? t('checkOk', { lang: T.langs[m[2].toLowerCase()], level, score: m[5], date, warnings: m[9], mode: t('ST'.includes(m[10]) ? 'std' : 'fast'), answered: m[11] }) : t('checkBad');
    };
  }

  // ---------- start ----------
  history.scrollRestoration = 'manual';
  chrome();
  if (G.wasInterrupted()) ended('closed');
  else if (location.hash === '#check') check();
  else if (location.hash === '#sources') sources();
  else home();
  addEventListener('hashchange', () => { if (!exam) (location.hash === '#check' ? check : location.hash === '#sources' ? sources : home)(); });
})();
