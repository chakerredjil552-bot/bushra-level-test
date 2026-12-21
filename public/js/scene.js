/* The staircase of books and the paper plane. Same drawing on the home page
 * (plane loops over it) and on the result (plane lands on your level). */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const W = 720, H = 480, BASE = 452, TALL = 286;
  const SPINES = ['#6a45b8', '#24497d', '#1f6b52', '#8d2f3c', '#43237f', '#c98a14'];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return d + 'Z'; };

  function build(host, names, opts) {
    opts = opts || {};
    host.textContent = '';
    const n = names.length, col = (W - 40) / n, bookH = TALL / n, tops = [];
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'scene', role: 'img', 'aria-label': opts.label || '' }, host);
    [[60, 90, 9], [230, 48, 6], [400, 110, 7], [150, 200, 5], [660, 40, 8], [520, 60, 5]].forEach(([x, y, r], i) =>
      el('path', { d: star(x, y, r), class: 'twinkle ' + (i % 2 ? 'tw-b' : 'tw-a'), style: `animation-delay:${i * .5}s` }, svg));
    el('rect', { x: 8, y: BASE, width: W - 16, height: 10, rx: 5, class: 'shelf' }, svg);

    names.forEach((name, i) => {
      const x = 20 + i * col, g = el('g', { class: 'stack' + (opts.target !== undefined && i > opts.target ? ' above' : '') + (i === opts.target ? ' target' : ''), style: `--i:${i}` }, svg);
      for (let b = 0; b <= i; b++) {
        const jig = ((i * 7 + b * 5) % 5 - 2) * col * .018, y = BASE - (b + 1) * bookH, bw = col - 6 - Math.abs(jig);
        const c = SPINES[(i * 2 + b) % SPINES.length];
        el('rect', { x: x + 3 + jig, y: y + 1, width: bw, height: bookH - 2, rx: Math.min(5, bookH / 5), fill: c, class: 'book' }, g);
        el('rect', { x: x + 3 + jig + bw * .1, y: y + 1, width: Math.max(2, bw * .035), height: bookH - 2, fill: '#f2b632', opacity: .85 }, g);
        el('rect', { x: x + 3 + jig + bw * .86, y: y + 1, width: Math.max(2, bw * .035), height: bookH - 2, fill: '#f2b632', opacity: .85 }, g);
      }
      const top = BASE - (i + 1) * bookH;
      tops.push({ x: x + col / 2, y: top });
      if (n <= 6) el('text', { x: x + col / 2, y: top + bookH / 2 + 7.5, 'text-anchor': 'middle', class: 'lvl' }, g).textContent = name;
    });
    if (n > 6) ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].forEach((t, i) =>
      el('text', { x: 20 + (i * 2 + 1) * col, y: BASE + 26, 'text-anchor': 'middle', class: 'lvl base' }, svg).textContent = t);

    const last = tops[n - 1];
    if (opts.target === undefined) { // graduation cap on the top step
      const c = el('g', { class: 'cap', transform: `translate(${last.x} ${last.y - 26})` }, svg);
      el('path', { d: 'M-20 6 V18 Q0 28 20 18 V6 L0 14Z', fill: '#241244' }, c);
      el('path', { d: 'M0 -12 L38 2 L0 16 L-38 2Z', fill: '#351a6b' }, c);
      el('path', { d: 'M0 2 L-28 8 V24', fill: 'none', stroke: '#f2b632', 'stroke-width': 3, 'stroke-linecap': 'round' }, c);
      el('path', { d: 'M-32 24h8l2 12h-12z', fill: '#f2b632' }, c);
    }
    const trail = el('path', { class: 'trail', fill: 'none' }, svg);
    const plane = el('g', { class: 'plane' }, svg);
    el('path', { d: 'M30 0 L-24 -20 L-12 0 Z', class: 'wing-a' }, plane);
    el('path', { d: 'M30 0 L-24 20 L-12 0 Z', class: 'wing-b' }, plane);
    el('path', { d: 'M30 0 L-12 0 L-16 9 Z', class: 'wing-c' }, plane);
    return { svg, trail, plane, tops, col };
  }

  // Move the plane along d; the dotted trail is revealed behind it.
  function fly(s, d, ms, done) {
    const ref = el('path', { d, fill: 'none' }), len = ref.getTotalLength();
    const put = t => {
      const p = ref.getPointAtLength(len * t), q = ref.getPointAtLength(Math.min(len, len * t + 2)), o = ref.getPointAtLength(Math.max(0, len * t - 2));
      s.plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI})`);
      let tr = ''; const from = Math.max(0, len * t - 300);
      for (let l = from; l <= len * t - 26; l += 12) { const k = ref.getPointAtLength(l); tr += (tr ? 'L' : 'M') + k.x.toFixed(1) + ' ' + k.y.toFixed(1); }
      s.trail.setAttribute('d', tr || 'M0 0');
    };
    if (calm()) { put(1); s.trail.setAttribute('d', 'M0 0'); if (done) done(); return () => {}; }
    let raf, t0 = null;
    const tick = now => {
      if (t0 === null) t0 = now;
      const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      put(e);
      if (k < 1) raf = requestAnimationFrame(tick); else if (done) done();
    };
    put(0); raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }

  function home(host, label) {
    const s = build(host, ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], { label });
    const d = 'M-60 360 C 60 300 130 330 190 250 S 330 60 260 110 S 330 250 440 150 S 640 40 800 20';
    let cancel = () => {}, timer, live = true;
    if (calm()) { s.plane.setAttribute('transform', 'translate(300 130) rotate(-24)'); return () => {}; }
    const loop = () => { if (live) cancel = fly(s, d, 6500, () => { timer = setTimeout(loop, 1200); }); };
    timer = setTimeout(loop, 900);
    return () => { live = false; cancel(); clearTimeout(timer); };
  }

  function land(host, names, target, label, done) {
    const s = build(host, names, { target, label }), p = s.tops[target], y = p.y - 16;
    const mx = p.x * .5, d = `M-60 400 C ${mx * .4} 330 ${mx * .6} ${y - 60} ${mx} ${Math.max(40, y - 90)} S ${p.x - 60} ${y - 70} ${p.x} ${y}`;
    s.plane.setAttribute('transform', 'translate(-60 400)');
    let cancel = () => {};
    const timer = setTimeout(() => { cancel = fly(s, d, 2600, () => { s.plane.setAttribute('transform', `translate(${p.x} ${y}) rotate(-12)`); s.trail.classList.add('fade'); s.svg.classList.add('landed'); if (done) done(); }); }, calm() ? 0 : 900);
    return () => { clearTimeout(timer); cancel(); };
  }

  function starburst() {
    if (calm()) return;
    const c = document.createElement('canvas'), x = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    c.className = 'burst'; c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr); document.body.appendChild(c);
    const cols = ['#f2b632', '#ffffff', '#b79cf0', '#fbf1df'];
    const ps = Array.from({ length: 90 }, () => { const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 10; return { x: innerWidth / 2, y: innerHeight * .38, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: 4 + Math.random() * 8, a: Math.random() * 6, s: (Math.random() - .5) * .25, c: cols[Math.random() * 4 | 0] }; });
    let last = performance.now(), age = 0;
    (function f(now) {
      const k = Math.min(3, (now - last) / 16.7); last = now; age += k;
      x.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach(p => { p.vy += .22 * k; p.vx *= Math.pow(.985, k); p.x += p.vx * k; p.y += p.vy * k; p.a += p.s * k; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - age / 150); x.fillStyle = p.c; x.fill(new Path2D(star(0, 0, p.r))); x.restore(); });
      if (age < 150) requestAnimationFrame(f); else c.remove();
    })(last);
  }

  window.BSScene = { home, land, starburst };
})();
