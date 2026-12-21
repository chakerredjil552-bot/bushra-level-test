/* Mount Chélia: the hero landscape and the climb.
 * Everything is drawn once as SVG; scrolling only changes transforms, opacity
 * and one dash offset, at most once per frame, so it stays smooth on phones. */
(function () {
  'use strict';
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- drawing ----------
  // Rough line through the given points (same seed = same mountain every time).
  function rough(points, amount, seed) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 - .5;
    let p = points;
    for (let d = amount; d > 1.5; d *= .52) {
      const n = [p[0]];
      for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; n.push([(a[0] + b[0]) / 2 + rnd() * d * .5, (a[1] + b[1]) / 2 + rnd() * d], b); }
      p = n;
    }
    return p;
  }
  const path = p => 'M' + p.map(a => a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join('L');
  const fillDown = (p, bottom) => path(p) + `L${p[p.length - 1][0]} ${bottom}L${p[0][0]} ${bottom}Z`;

  // An Atlas cedar: flat layered branches.
  function cedar(x, y, h) {
    let d = `M${x - h * .035} ${y}L${x - h * .02} ${y - h * .9}L${x + h * .02} ${y - h * .9}L${x + h * .035} ${y}Z`;
    [[.24, .36], [.42, .31], [.59, .24], [.75, .17], [.9, .09]].forEach(([k, w], i) => {
      const cy = y - h * k, cw = h * w, sh = (i % 2 ? .06 : -.06) * h;
      d += `M${x - cw + sh} ${cy}Q${x + sh} ${cy - h * .2} ${x + cw + sh} ${cy}Q${x + sh} ${cy + h * .06} ${x - cw + sh} ${cy}Z`;
    });
    return d;
  }

  // The mountain itself: body, shaded face, snow.
  function mountain(sx, sy, lx, rx, base, seed) {
    const h = base - sy;
    const left = rough([[lx, base], [lx + (sx - lx) * .45, base - h * .38], [lx + (sx - lx) * .78, base - h * .74], [sx, sy]], h * .1, seed);
    const right = rough([[sx, sy], [sx + (rx - sx) * .2, base - h * .77], [sx + (rx - sx) * .52, base - h * .42], [rx, base]], h * .1, seed + 7);
    const spine = rough([[sx, sy], [sx + h * .05, sy + h * .3], [sx - h * .04, sy + h * .62], [sx + h * .1, base]], h * .13, seed + 3);
    const cut = sy + h * .27, L = left.filter(p => p[1] < cut), R = right.filter(p => p[1] < cut);
    const a = L[0], b = R[R.length - 1], teeth = [], n = 9;
    const deep = [.05, -.05, .13, -.01, .07, -.07, .1, -.02];
    for (let i = 1; i < n; i++) teeth.push([b[0] + (a[0] - b[0]) * (i + deep[i - 1] * 2) / n, cut + h * deep[i - 1]]);
    return `<path class="m-body" d="${path(left.concat(right.slice(1)))}Z"/><path class="m-shade" d="${path(spine)}L${rx} ${base}${right.slice().reverse().map(p => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')}Z"/><path class="m-snow" d="${path(L.concat(R.slice(1), teeth))}Z"/>`;
  }
  const FLAG = '<g class="flag"><path class="pole" d="M0 0V-58"/><path class="cloth" d="M0-58C14-66 24-50 42-57V-33C24-26 14-42 0-34Z"/></g>';

  // ---------- hero ----------
  function hero(host, label) {
    const narrow = innerWidth < 820, vb = narrow ? '800 0 560 900' : '0 0 1600 900';
    const svg = (cls, inner) => `<div class="ly ${cls}"><svg viewBox="${vb}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg></div>`;
    let stars = '', s = 11; const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) stars += `<circle cx="${(r() * 1600).toFixed()}" cy="${(r() * 520).toFixed()}" r="${(.8 + r() * 1.8).toFixed(1)}"/>`;
    const cloud = 'M20 60a26 26 0 0 1 12-50 40 40 0 0 1 72-6 32 32 0 0 1 58 16 21 21 0 0 1 6 40Z';
    let trees = ''; [[40, 130], [150, 90], [240, 150], [420, 80], [700, 100], [860, 130], [950, 84], [1180, 96], [1290, 150], [1390, 100], [1500, 170]].forEach(([x, h], i) => trees += cedar(x, 838 + (i % 3) * 14, h));
    host.innerHTML = `<div class="sky" role="img" aria-label="${label}">
      ${svg('l-stars', `<g class="stars">${stars}</g>`)}
      <div class="ly l-sun"><i class="sun"></i><i class="moon"></i></div>
      ${svg('l-far', `<path class="r1" d="${fillDown(rough([[0, 600], [260, 500], [480, 590], [800, 520], [1240, 560], [1600, 470]], 70, 5), 1000)}"/>`)}
      <div class="ly l-cloud">${['c1', 'c2', 'c3'].map(c => `<svg class="cl ${c}" viewBox="-12 -34 200 96"><path d="${cloud}"/></svg>`).join('')}</div>
      ${svg('l-peak', mountain(1080, 250, 420, 1740, 1000, 23) + `<g transform="translate(1080 254)">${FLAG}</g>`)}
      ${svg('l-near', `<path class="r2" d="${fillDown(rough([[0, 690], [300, 760], [620, 690], [900, 780], [1250, 720], [1600, 770]], 60, 9), 1040)}"/>`)}
      ${svg('l-front', `<path class="r3" d="${trees}${fillDown(rough([[0, 820], [400, 850], [820, 822], [1200, 850], [1600, 815]], 22, 4), 1060)}"/>`)}
    </div>`;
    return [['.l-stars', .5], ['.l-sun', .62], ['.l-far', .42], ['.l-cloud', .5], ['.l-peak', .28], ['.l-near', .13], ['.l-front', 0]].map(([q, k]) => ({ el: host.querySelector(q), k }));
  }

  // ---------- climb ----------
  const ROUTE = [[120, 838], [390, 782], [262, 690], [560, 622], [350, 520], [600, 446], [410, 362], [548, 280], [452, 205], [480, 120]];
  function climb(host, names, label) {
    let d = `M${ROUTE[0]}`;
    for (let i = 1; i < ROUTE.length - 1; i++) { const a = ROUTE[i], b = ROUTE[i + 1]; d += `Q${a} ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`; }
    d += `L${ROUTE[ROUTE.length - 1]}`;
    const box = `viewBox="${innerWidth < 820 ? '75 40 670 860' : '0 0 960 900'}" preserveAspectRatio="xMidYMax meet"`;
    host.innerHTML = `<svg class="cm" ${box} role="img" aria-label="${label}">${mountain(480, 120, -130, 1100, 980, 31)}</svg><svg class="cm live" ${box} aria-hidden="true">
      <path class="rt" d="${d}"/><path class="rt-done" d="${d}"/><g class="camps"></g><g class="goal"></g>
      <g class="hiker"><g class="fig"><path class="leg a" d="M0-20L-5 0"/><path class="leg b" d="M0-20L6 0"/><path class="torso" d="M0-20L3-40"/><rect class="pack" x="-12" y="-43" width="11" height="19" rx="4"/><path class="arm" d="M3-36L14-26"/><path class="stick" d="M15-32L18 1"/><circle class="head" cx="5" cy="-49" r="7.500"/></g></g></svg>`;
    const q = s => host.querySelector(s), done = q('.rt-done'), len = done.getTotalLength(), STEPS = 260;
    const pts = Array.from({ length: STEPS + 1 }, (_, i) => { const p = done.getPointAtLength(len * i / STEPS); return [p.x, p.y]; });
    const at = p => { const f = clamp(p, 0, 1) * STEPS, i = Math.min(STEPS - 1, f | 0), k = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, pts[i + 1][0] >= pts[i][0] ? 1 : -1]; };
    done.style.strokeDasharray = len;
    const n = names.length, stop = i => (i + 1) / n, big = n <= 6;
    q('.camps').innerHTML = names.map((name, i) => { const [x, y] = at(stop(i)); return big || i % 2 ? `<g class="camp" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g><circle r="${big ? 11 : 9}"/><rect x="${x < 480 ? -86 : 20}" y="-21" width="66" height="42" rx="21"/><text x="${x < 480 ? -53 : 53}" y="8" text-anchor="middle">${big ? name : name.slice(0, 2)}</text></g></g>` : `<g class="camp dot" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g><circle r="6"/></g></g>`; }).join('');
    const camps = [...host.querySelectorAll('.camp')], hiker = q('.hiker'), fig = q('.fig'), la = q('.leg.a'), lb = q('.leg.b');
    let cur = -2;
    function set(p) {
      const [x, y, dir] = at(p), sw = Math.sin(p * n * 11) * 22;
      hiker.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.25)`);
      fig.setAttribute('transform', `scale(${dir} 1)`);
      la.setAttribute('transform', `rotate(${sw.toFixed(1)} 0 -20)`); lb.setAttribute('transform', `rotate(${(-sw).toFixed(1)} 0 -20)`);
      done.style.strokeDashoffset = (len * (1 - clamp(p, 0, 1))).toFixed(1);
      const i = Math.floor(p * n + .02) - 1;
      if (i !== cur) { cur = i; camps.forEach((c, k) => { c.classList.toggle('past', k <= i); c.classList.toggle('now', k === i); }); }
    }
    set(0);
    return { set, stop, at, svg: q('.live'), goal: q('.goal') };
  }

  function land(host, names, target, label, done) {
    const c = climb(host, names, label), end = c.stop(target);
    const finish = () => { const [x, y] = c.at(end), side = x < 480 ? 1 : -1; c.goal.innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="ring" r="24"/></g><g transform="translate(${(x + side * 34).toFixed(1)} ${(y + 4).toFixed(1)}) scale(${side * 1.7} 1.7)">${FLAG}</g>`; c.svg.classList.add('landed'); done(); };
    if (calm()) { c.set(end); finish(); return () => {}; }
    let raf, t0 = null; const ms = 1300 + 1500 * end;
    const tick = now => { if (t0 === null) t0 = now + 350; const k = clamp((now - t0) / ms, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; c.set(end * e); if (k < 1) raf = requestAnimationFrame(tick); else finish(); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }

  // ---------- home page motion ----------
  // One scroll listener, one frame request, no layout reads while scrolling.
  function motion({ layers, heroText, stage, climber, onLevel }) {
    const still = calm();
    let raf = 0, top = 0, room = 1, vh = 1, level = -1, live = true;
    const wash = stage.querySelector('.wash');
    const measure = () => { vh = innerHeight; const b = stage.getBoundingClientRect(); top = b.top + scrollY; room = Math.max(1, b.height - vh); queue(); };
    function draw() {
      raf = 0; if (!live) return;
      const y = scrollY;
      if (y < vh * 1.1 && !still) {
        layers.forEach(l => { l.el.style.transform = `translate3d(0,${(y * l.k).toFixed(1)}px,0)`; });
        heroText.style.transform = `translate3d(0,${(y * .32).toFixed(1)}px,0)`; heroText.style.opacity = clamp(1 - y / (vh * .62), 0, 1).toFixed(3);
      }
      const p = clamp((y - top) / (room * .92), 0, 1); // the summit holds for a moment
      if (y > top - vh && y < top + room + vh) { climber.set(p); wash.style.opacity = p.toFixed(3); }
      const i = clamp(Math.floor(p * 6 + .02) - 1, 0, 5);
      if (i !== level) { level = i; onLevel(i); }
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', measure);
    const ro = new ResizeObserver(measure); ro.observe(document.body);
    measure();
    return () => { live = false; cancelAnimationFrame(raf); removeEventListener('scroll', queue); removeEventListener('resize', measure); ro.disconnect(); };
  }

  // Anything with .rv slides in when it enters the screen.
  function reveal(root) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    root.querySelectorAll('.rv').forEach(e => io.observe(e));
    return () => io.disconnect();
  }

  const ridge = seed => `<svg class="rg" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="${fillDown(rough([[0, 80], [70, 30], [140, 76], [220, 14], [300, 60]], 24, seed), 121)}"/></svg>`;
  window.BSScene = { hero, climb, land, motion, reveal, ridge };
})();
