/* Jewel Drop prototype. No libraries.
   Jewels are three DOM discs positioned in page coordinates.
   In the hero they run a small circle against box physics loop; further down
   the page they follow ballistic hops that always end in a notch. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width:860px)');
  const hero = $('.hero'), crown = $('.crown'), crownSvg = $('.crown svg'), headline = $('.headline');
  const layer = $('.jewels'), cards = $$('[data-notch]');
  const G = 2600, STEP = 1 / 240;
  let r = 20, letters = [], boxes = [], W = 0, floor = 0, mode = 'intro', reached = 0, raf = 0, last = 0, acc = 0;

  /* ---------- headline ---------- */
  function setHeadline() {
    const lines = wide.matches ? ['Small games.', 'Big fun.'] : ['Small', 'games.', 'Big', 'fun.'];
    headline.innerHTML = lines.map(l => '<span class="line" aria-hidden="true"><span>' +
      [...l].map(c => c === ' ' ? '<span class="sp"></span>' : `<i>${c}</i>`).join('') + '<b></b></span></span>').join('');
  }

  /* ---------- jewels ---------- */
  const jewels = [0, 1, 2].map(i => {
    const el = document.createElement('div');
    el.className = 'jewel';
    el.innerHTML = '<svg viewBox="-20 -20 40 40"><circle class="disc" r="20"/><circle class="ring" r="12"/><circle class="dot" cy="-12" r="3"/></svg>';
    layer.append(el);
    return { i, el, x: 0, y: 0, vx: 0, vy: 0, a: i * 2.1, s: 0, stage: 0, slot: i, path: null, still: 0 };
  });
  const draw = j => { j.el.style.transform = `translate3d(${j.x - r}px,${j.y - r}px,0) rotate(${j.a}rad) scale(${j.s})`; };
  const pageRect = el => { const b = el.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; };
  const seat = i => { const b = pageRect(crown), u = b.w / 48; return { x: b.x + [6, 24, 42][i] * u, y: b.y + [9.6, 4.6, 9.6][i] * u }; };

  function notchPath(R, f) {
    const a = Math.sqrt((R + f) ** 2 - f * f), k = R / (R + f);
    return `M${-a} -2V0A${f} ${f} 0 0 1 ${-a * k} ${f * k}A${R} ${R} 0 0 0 ${a * k} ${f * k}A${f} ${f} 0 0 1 ${a} 0V-2Z`;
  }

  /* ---------- measuring ---------- */
  function measure() {
    W = document.documentElement.clientWidth;
    const u = crown.clientWidth / 48;
    r = u * 3.6;
    jewels.forEach(j => { j.el.style.width = j.el.style.height = r * 2 + 'px'; });
    cards.forEach(c => {
      let n = $('.notch', c);
      if (!n) { c.insertAdjacentHTML('afterbegin', '<svg class="notch" aria-hidden="true"><path/></svg>'); n = $('.notch', c); }
      $('path', n).setAttribute('d', notchPath(r + (wide.matches ? 8 : 6), wide.matches ? 10 : 7));
    });
    $('.next-crown').style.marginTop = -5 * u + r * .5 + 'px';
    const h = pageRect(hero);
    floor = h.y + h.h;
    /* Tight boxes round the real ink of every letter, not the line box. */
    const cs = getComputedStyle(headline), ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `800 ${cs.fontSize} Archivo`;
    letters = $$('.line i', headline);
    boxes = letters.map(el => {
      const p = el.parentNode, off = new DOMMatrix(getComputedStyle(p).transform).m42;
      const b = pageRect(el), base = pageRect($('b', p)).y - off, m = ctx.measureText(el.textContent);
      return { el, l: b.x - m.actualBoundingBoxLeft, r: b.x + m.actualBoundingBoxRight, t: base - m.actualBoundingBoxAscent, b: base + m.actualBoundingBoxDescent };
    });
  }

  /* ---------- hero physics ---------- */
  function thump(el, v) {
    if (v < 160 || !el) return;
    const d = Math.min(16, v * .012);
    el.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${d}px)`, offset: .22, easing: 'ease-out' }, { transform: `translateY(${-d * .28}px)`, offset: .6 }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out' });
  }
  function hit(j, nx, ny, pen, e, el) {
    j.x += nx * pen; j.y += ny * pen;
    const vn = j.vx * nx + j.vy * ny;
    if (vn >= 0) return;
    const bounce = vn < -90 ? e : 0;
    j.vx -= (1 + bounce) * vn * nx; j.vy -= (1 + bounce) * vn * ny;
    if (ny < -.7) { j.touch = true; if (bounce) j.vx *= .93; thump(el, -vn); }
  }
  function step(dt) {
    for (const j of jewels) {
      j.touch = false;
      j.vy += G * dt;
      j.x += j.vx * dt; j.y += j.vy * dt;
      if (j.x < r) hit(j, 1, 0, r - j.x, .6);
      if (j.x > W - r) hit(j, -1, 0, j.x - W + r, .6);
      if (j.y > floor - r) hit(j, 0, -1, j.y - floor + r, .5);
      for (const b of boxes) {
        const cx = Math.max(b.l, Math.min(j.x, b.r)), cy = Math.max(b.t, Math.min(j.y, b.b));
        let dx = j.x - cx, dy = j.y - cy, d = dx * dx + dy * dy;
        if (d >= r * r) continue;
        if (d > 1e-6) { d = Math.sqrt(d); hit(j, dx / d, dy / d, r - d, .56, b.el); }
        else hit(j, 0, -1, j.y - b.t + r, .3, b.el);
      }
    }
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
      const p = jewels[a], q = jewels[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
      if (d >= 2 * r || !d) continue;
      const nx = dx / d, ny = dy / d, o = (2 * r - d) / 2, v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
      if (v < 0) { const k = -v * .9; p.vx -= k * nx; p.vy -= k * ny; q.vx += k * nx; q.vy += k * ny; }
      if (Math.abs(nx) < .35) {                         // never balance one jewel on another
        const low = dy > 0 ? q : p, high = low === q ? p : q, away = Math.sign(low.x - W / 2) || 1;
        low.vx -= away * 900 * dt; high.vx += away * 300 * dt;
      }
    }
    for (const j of jewels) {
      if (j.touch) j.vx *= Math.exp(-1.9 * dt);
      j.a += (j.touch ? j.vx / r : (j.w = j.vx / r * .8)) * dt;
      j.still = Math.hypot(j.vx, j.vy) < 26 ? j.still + dt : 0;
    }
  }

  /* ---------- hops down the page ---------- */
  const target = (s, slot) => {
    const c = cards[s - 1], b = pageRect(c), nx = parseFloat(getComputedStyle(c).getPropertyValue('--nx')), x = b.x + b.w * nx;
    if (slot === s - 1) return { x, y: b.y, notch: true, top: b.y, card: c };
    const n = slot - s + 1, dir = s === 1 ? -1 : 1;
    return { x: x + dir * r * (2.1 + 2.7 * n), y: b.y - r, top: b.y, card: c };
  };
  function launch(j, s, delay) {
    const t = target(s, j.slot), segs = [];
    let x = j.x, y = j.y, vy = -Math.sqrt(2 * G * (wide.matches ? 90 : 64));
    if (y < scrollY - r) { y = scrollY - r * 1.5; x = t.x + (x - t.x) * .35; vy = 260; }
    const dir = Math.sign(t.x - x) || 1;
    const fly = (x1, y1, vy0) => {
      const T = (-vy0 + Math.sqrt(Math.max(0, vy0 * vy0 + 2 * G * (y1 - y)))) / G;
      segs.push({ x, y, vx: (x1 - x) / T, vy: vy0, T }); x = x1; y = y1;
    };
    const hop = h => -Math.sqrt(2 * G * h);
    if (t.notch) {
      fly(t.x - dir * r * 2.7, t.top - r, vy);          // touch down beside the notch
      segs.at(-1).land = 1;
      fly(t.x, t.y, hop(r * 2.3)); segs.at(-1).land = 1.3;
      fly(t.x, t.y, hop(r * .55)); fly(t.x, t.y, hop(r * .13));
    } else {
      fly(t.x - dir * r * 1.9, t.y, vy); segs.at(-1).land = .7;
      fly(t.x - dir * r * .8, t.y, hop(r * 1.5));
      fly(t.x - dir * r * .3, t.y, hop(r * .4));
      segs.push({ x, y, roll: t.x - x, T: .45 });
    }
    j.stage = s; j.path = { segs, k: 0, t: -delay, card: t.card, notch: t.notch, end: t };
  }
  function dip(card, k) {
    card.animate([{ translate: '0 0' }, { translate: `0 ${7 * k}px`, offset: .25, easing: 'ease-out' }, { translate: `0 ${-2 * k}px`, offset: .62 }, { translate: '0 0' }], { duration: 440, easing: 'ease-out' });
  }
  function follow(j, dt) {
    const p = j.path; p.t += dt;
    if (p.t < 0) return;
    while (p.k < p.segs.length && p.t >= p.segs[p.k].T) {
      const s = p.segs[p.k++]; p.t -= s.T;
      if (s.land) { dip(p.card, s.land); if (p.notch) seated(p.card); }
    }
    const s = p.segs[p.k];
    if (!s) { j.x = p.end.x; j.y = p.end.y; j.path = null; return; }
    const ox = j.x;
    if (s.roll !== undefined) { const q = p.t / s.T; j.x = s.x + s.roll * (1 - (1 - q) ** 3); j.y = s.y; }
    else { j.x = s.x + s.vx * p.t; j.y = s.y + s.vy * p.t + G * p.t * p.t / 2; }
    j.a += (j.x - ox) / r * .9;
  }
  function seated(card) { const c = $('.next-crown', card); if (c) c.classList.add('on'); }

  function check() {
    if (mode === 'intro' || reduced) return;
    if (scrollY > 60) {
      for (let s = reached + 1; s <= 3; s++) {
        const c = cards[s - 1];
        if (c.getBoundingClientRect().top < innerHeight * (s === 3 ? .9 : .82)) {
          if (!reached) assign();
          reached = s;
        }
      }
    }
    if (reached) {
      let n = 0;
      jewels.forEach(j => { const want = Math.min(reached, j.slot + 1); if (!j.path && j.stage < want) launch(j, want, .11 * n++); });
      if (n) { mode = 'page'; wake(); }
    }
  }
  /* The jewel that settled lowest leads the way. */
  function assign() { [...jewels].sort((a, b) => b.y - a.y || b.x - a.x).forEach((j, n) => { j.slot = n; }); hero.classList.add('is-open'); }

  /* ---------- loop: only runs while something is moving ---------- */
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  function tick(now) {
    raf = 0;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
    let busy = false;
    if (mode === 'drop') {
      acc += dt;
      while (acc >= STEP) { step(STEP); acc -= STEP; }
      busy = jewels.some(j => j.still < .25);
      if (!busy) mode = 'rest';
      if (scrollY > floor) busy = false;                // hero is off screen
    } else if (mode === 'page') {
      jewels.forEach(j => { if (j.path) follow(j, dt); });
      check();
      busy = jewels.some(j => j.path);
    }
    jewels.forEach(draw);
    if (busy && !raf) raf = requestAnimationFrame(tick);
    if (!busy) last = 0;
  }

  /* ---------- crown ---------- */
  function swapHint(back) {
    $('.hint-a').classList.toggle('gone', !back);
    $('.hint-b').hidden = !!back;
  }
  function squash() {
    crownSvg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07,.84)', offset: .2, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'scale(.96,1.08)', offset: .48 }, { transform: 'scale(1.015,.985)', offset: .74 }, { transform: 'scale(1)' }], { duration: 620, easing: 'ease-out' });
  }
  function drop(fx = 0, fy = 0) {
    if (mode === 'intro' || reduced || mode === 'wait') return;
    squash();
    hero.classList.add('is-open');
    const go = () => {
      const k = Math.sqrt(hero.clientHeight / 844), wk = wide.matches ? 2.1 : 1;
      const kick = wide.matches ? [[-120, -560], [70, -830], [190, -640]] : [[-150, -620], [-40, -840], [170, -600]];
      jewels.forEach((j, i) => { j.vx = kick[i][0] * wk * k + fx * .5; j.vy = kick[i][1] * k + Math.min(0, fy) * .35; j.still = 0; j.s = 1; });
      mode = 'drop'; acc = 0; wake();
      setTimeout(() => swapHint(), 1700);
    };
    if (mode === 'ready') { go(); return; }
    if (mode === 'page' && jewels.some(j => j.path)) return;
    /* Tapped again: the jewels pop back on to the crown, then drop. */
    mode = 'wait'; reached = 0;
    jewels.forEach((j, i) => { Object.assign(j, seat(i), { stage: 0, path: null, s: 1, vx: 0, vy: 0 }); draw(j); popIn(j, i * 60); });
    setTimeout(go, 420);
  }
  const popIn = (j, delay) => $('svg', j.el).animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 420, delay, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });

  let grab = null;
  crown.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
  addEventListener('pointerup', e => {
    if (!grab) return;
    const dt = Math.max(16, e.timeStamp - grab.t) / 1000, c = v => Math.max(-1400, Math.min(1400, v));
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y, flick = Math.hypot(dx, dy) > 14;
    grab = null; drop(flick ? c(dx / dt) : 0, flick ? c(dy / dt) : 0);
  });
  addEventListener('pointercancel', () => { grab = null; });
  crown.addEventListener('click', e => { if (e.detail === 0) drop(); });

  /* ---------- reveals ---------- */
  function reveals() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('.rise,.fade').forEach(el => { if (!el.closest('.game-copy')) io.observe(el); });
    io.observe($('.game-copy'));                        // title, line and buttons arrive together
    $$('.actions').forEach(el => el.style.setProperty('--d', '.2s'));
    $$('.play-title .rise').forEach((el, i) => el.style.setProperty('--d', i * .06 + 's'));
  }

  function place() {           // everything at rest in its final place
    jewels.forEach((j, i) => { const t = target(i + 1, i); j.slot = i; j.stage = i + 1; j.x = t.x; j.y = t.y; j.a = 0; j.s = 1; draw(j); });
  }

  /* ---------- start ---------- */
  function intro() {
    const shape = $('.crown-shape'), hintA = $('.hint-a');
    const f = 'backwards', out = 'cubic-bezier(.16,1,.3,1)';
    shape.animate([{ strokeDasharray: '100 100', strokeDashoffset: 100 }, { strokeDasharray: '100 100', strokeDashoffset: 0 }], { duration: 1050, delay: 150, easing: 'cubic-bezier(.65,0,.2,1)', fill: f });
    shape.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 380, delay: 1080, easing: 'ease-out', fill: f });
    crownSvg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05,.95)', offset: .35 }, { transform: 'scale(1)' }], { duration: 480, delay: 1120, easing: 'ease-out' });
    jewels.forEach((j, i) => { Object.assign(j, seat(i), { s: 1 }); draw(j); popIn(j, 1240 + i * 90); });
    $$('.line>span', headline).forEach((s, i) => s.animate([{ transform: 'translateY(125%)' }, { transform: 'none' }], { duration: 800, delay: 1480 + i * 70, easing: out, fill: f }));
    hintA.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 600, delay: 2050, easing: out, fill: f });
    $('.bar').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1900, easing: 'ease-out', fill: f });
    setTimeout(() => { $$('.line').forEach(l => l.classList.add('free')); mode = 'ready'; check(); }, 2300);
  }

  async function start() {
    setHeadline();
    try { await Promise.all([500, 700, 800].map(w => document.fonts.load(w + ' 20px Archivo'))); } catch (e) {}
    measure(); reveals();
    if (reduced) { place(); addEventListener('load', () => { measure(); place(); }); }
    else intro();
    addEventListener('scroll', check, { passive: true });
    let ow = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === ow) return;                    // ignore the mobile address bar
      ow = innerWidth; setHeadline(); measure(); $$('.line').forEach(l => l.classList.add('free'));
      if (reduced) return place();
      if (mode === 'page') jewels.forEach(j => { j.path = null; if (j.stage) Object.assign(j, target(j.stage, j.slot)); });
      else if (mode === 'drop' || mode === 'rest') { jewels.forEach((j, i) => { Object.assign(j, seat(i), { vx: 0, vy: 0, still: 0 }); }); mode = 'drop'; wake(); }
      else jewels.forEach((j, i) => Object.assign(j, seat(i)));
      jewels.forEach(draw);
    });
  }
  start();
})();
