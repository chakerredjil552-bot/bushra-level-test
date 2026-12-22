/* Exam protection.
 * Leaving the page ends the test at once. Softer events (window loses focus,
 * full screen closed, screenshot keys, 3-finger swipe, back button) hide the
 * questions and count as a warning.
 *
 * No website can block a phone's own screenshot buttons. For those we rely on
 * the name watermark and on every attempt having different questions.
 */
(function () {
  'use strict';
  const C = window.BSCONFIG, KEY = 'bs_active';
  let on = false, h = null, warnings = 0, usedFs = false, timer = null, state = null, shotUntil = 0, blurWait = null, awake = null;

  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const stopTimer = () => { clearInterval(timer); timer = null; };

  function end(reason) {
    if (!on) return;
    stop();
    h.onEnd(reason);
  }

  // Hide the questions. With seconds, a countdown runs until the test is cancelled.
  function cover(kind, seconds) {
    if (!on) return;
    stopTimer();
    const fresh = state === null;
    state = kind;
    if (fresh) warnings++;
    if (warnings >= C.maxWarnings) return end('warnings');
    let left = seconds || 0;
    h.onCover(kind, left, warnings);
    if (left) timer = setInterval(() => {
      if (kind === 'away' && document.hasFocus()) return L.focus();
      left--;
      if (left <= 0) return end('left');
      h.onCover(kind, left, warnings);
    }, 1000);
  }
  function uncover() { stopTimer(); state = null; h.onUncover(); }

  // Called by the button on the cover (a click is needed to re-enter full screen).
  async function resume() {
    if (!on || Date.now() < shotUntil) return;
    if (usedFs && !fsEl()) { await enterFs(); if (!fsEl()) return; }
    uncover();
  }

  async function enterFs() {
    const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!f) return false;
    try { await f.call(el, { navigationUI: 'hide' }); } catch (e) { return false; }
    return !!fsEl();
  }
  function exitFs() {
    const f = document.exitFullscreen || document.webkitExitFullscreen;
    if (fsEl() && f) { try { const p = f.call(document); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  }

  function shot() {
    shotUntil = Date.now() + 1500;
    cover('shot');
    try { navigator.clipboard.writeText(' ').catch(() => {}); } catch (e) {}
  }

  const L = {
    visibility() {
      if (!document.hidden) return;
      end('left');
      // A reload or close also hides the page first. Keep the mark until the
      // student is back on this same page, so a fresh load can explain itself.
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      const back = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', back); if (!on) try { localStorage.removeItem(KEY); } catch (e) {} };
      document.addEventListener('visibilitychange', back);
    },
    pagehide() { /* the bs_active mark stays, so the next visit reports it */ },
    // Hide at once, but only count a warning if the focus is really gone.
    // Only the window itself: moving from one button to another also sends blur and
    // focus events through here, and hiding the page then would swallow the next tap.
    blur(e) {
      if (e.target !== window) return;
      document.documentElement.classList.add('covered');
      clearTimeout(blurWait);
      blurWait = setTimeout(() => {
        if (!on) return;
        if (document.hasFocus()) return L.focus();
        if (state === null || state === 'shot') cover('away', C.awaySeconds);
      }, 500);
    },
    focus(e) { if (e && e.target !== window) return; clearTimeout(blurWait); if (state === null) h.onUncover(); else if (state === 'away') { stopTimer(); if (usedFs && !fsEl()) cover('fs', C.fullscreenSeconds); else uncover(); } },
    fs() { if (usedFs && !fsEl() && !document.hidden) cover('fs', C.fullscreenSeconds); },
    keydown(e) {
      const k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (k === 'printscreen' || (e.metaKey && e.shiftKey)) { e.preventDefault(); if (state === null) shot(); return; }
      if (mod || k === 'f12' || k === 'contextmenu' || k === 'f5' || (e.altKey && (k === 'arrowleft' || k === 'arrowright'))) e.preventDefault();
    },
    keyup(e) { if (e.key === 'PrintScreen' && state === null) shot(); },
    touch(e) { if (e.touches.length >= 3 && state === null) shot(); },
    block(e) { e.preventDefault(); },
    print() { if (state === null) shot(); },
    pop() { history.pushState({ bs: 1 }, ''); if (state === null) cover('back'); },
    unload(e) { e.preventDefault(); e.returnValue = ''; },
    storage(e) { if (e.key === KEY) end('left'); }
  };
  const BIND = [
    [document, 'visibilitychange', 'visibility'], [window, 'blur', 'blur'], [window, 'focus', 'focus'],
    [document, 'fullscreenchange', 'fs'], [document, 'webkitfullscreenchange', 'fs'],
    [document, 'keydown', 'keydown'], [document, 'keyup', 'keyup'], [document, 'touchstart', 'touch'],
    [document, 'contextmenu', 'block'], [document, 'copy', 'block'], [document, 'cut', 'block'],
    [document, 'dragstart', 'block'], [document, 'selectstart', 'block'],
    [window, 'beforeprint', 'print'], [window, 'popstate', 'pop'], [window, 'beforeunload', 'unload'], [window, 'storage', 'storage']
  ];

  async function start(handlers) {
    h = handlers; warnings = 0; state = null;
    usedFs = await enterFs();
    await new Promise(r => setTimeout(r, 400)); // let the full-screen change settle
    if (document.hidden) { h.onEnd('left'); return false; }
    on = true;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    history.pushState({ bs: 1 }, '');
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    BIND.forEach(([t, ev, f]) => t.addEventListener(ev, L[f], { capture: true, passive: false }));
    document.documentElement.classList.add('locked');
    // Without this, a phone locks its screen during a long text and the test is lost.
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (on) awake = w; else w.release(); }, () => {});
    return true;
  }
  function stop() {
    on = false; stopTimer(); clearTimeout(blurWait); state = null;
    BIND.forEach(([t, ev, f]) => t.removeEventListener(ev, L[f], { capture: true }));
    document.documentElement.classList.remove('locked');
    if (awake) { awake.release().catch(() => {}); awake = null; }
    try { localStorage.removeItem(KEY); } catch (e) {}
    exitFs();
  }
  // True when the last test was interrupted by closing or reloading the page.
  function wasInterrupted() {
    try { const v = localStorage.getItem(KEY); localStorage.removeItem(KEY); return !!v; } catch (e) { return false; }
  }

  window.BSGuard = { start, stop, resume, wasInterrupted, get warnings() { return warnings; }, get covered() { return state !== null; } };
})();
