(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement, still = root.classList.contains('still');
  const stage = $('#stage'), hand = $('#hand'), page = $('#page');
  const wide = matchMedia('(min-width:760px)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const TURN = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.16,1,.3,1)';

  /* ---------- card artwork ---------- */
  // Fine engraved rays between the centre seal and the frame.
  const rays = (() => {
    let d = '';
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = i % 2 ? 112 : 104;
      d += `M${(165 + c * r).toFixed(1)} ${(250 + s * r).toFixed(1)}L${(165 + c * 330).toFixed(1)} ${(250 + s * 330).toFixed(1)}`;
    }
    return d;
  })();
  const corner = 'M34 20H296A14 14 0 0 1 310 34V466A14 14 0 0 1 296 480H34A14 14 0 0 1 20 466V34A14 14 0 0 1 34 20Z';
  // Empty slots say so on the card itself: a banner where there is room, edge labels where only a strip shows.
  const label = `<g class="banner"><rect x="58" y="366" width="214" height="54" rx="8" fill="#FFB21A" stroke="currentColor" stroke-width="3"/><text x="165" y="403.5" text-anchor="middle" fill="currentColor">Coming soon</text></g>
    <g class="tag"><path d="M29 74H72V426H29Z M258 74H301V426H258Z" fill="#FFB21A" stroke="currentColor" stroke-width="1.4"/><text transform="translate(61 250) rotate(-90)" text-anchor="middle" fill="currentColor">Coming soon</text><text transform="translate(269 250) rotate(90)" text-anchor="middle" fill="currentColor">Coming soon</text></g>`;
  const backArt = extra => `<svg viewBox="0 0 330 500" preserveAspectRatio="none" aria-hidden="true">
    <defs><clipPath id="fr"><path d="M76 29H254V74H301V426H254V471H76V426H29V74H76Z"/></clipPath></defs>
    <path d="${corner}" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M76 29H254V74H301V426H254V471H76V426H29V74H76Z" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <path d="${rays}" clip-path="url(#fr)" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="165" cy="250" r="96" fill="none" stroke="currentColor" stroke-width="3"/>
    <use href="#crown" x="99" y="192" width="132" height="110"/>
    <g id="pips"><use href="#crown" x="35" y="37" width="31" height="26"/><use href="#crown" x="264" y="37" width="31" height="26"/></g>
    <g transform="rotate(180 165 250)"><use href="#crown" x="35" y="37" width="31" height="26"/><use href="#crown" x="264" y="37" width="31" height="26"/></g>${extra}
  </svg>`;
  const putback = '<button class="putback" aria-label="Turn the card back over"><svg aria-hidden="true"><use href="#turn"/></svg></button>';
  const ballFace = `<div class="side face"><div class="ink"><div class="art"><img src="../../games/ball-drop/img/shot-1.webp" width="720" height="1280" alt="An orange ball flying through a blue pinball drum." draggable="false"></div>
    <span class="index" aria-hidden="true"><svg><use href="#crown"/></svg></span>
    <div class="words"><div class="plate"><h2 class="name">Ball Drop</h2><svg aria-hidden="true"><use href="#crown"/></svg></div>
    <div class="more"><p>Pinball inside a drum. 75 levels, 3 worlds.</p>
    <a class="btn" href="../../games/ball-drop/#test" draggable="false">Join the playtest</a><button class="btn line" data-about aria-haspopup="dialog">About the game</button></div></div>${putback}</div>
    <button class="open" aria-label="Ball Drop. Open the card."></button><i class="shade"></i></div>`;
  const soonFace = `<div class="side face soon"><div class="ink"><svg class="pipc" aria-hidden="true"><use href="#crown"/></svg>${putback}
    <svg class="big" aria-hidden="true"><use href="#crown-line"/></svg>
    <div><h2 class="name">Coming soon</h2><p>A new game goes here when it is ready to play.</p></div></div><i class="shade"></i></div>`;

  /* ---------- state ---------- */
  const N = 3, BD = 1; // one game in front, an empty slot either side
  let cards = [], pos = BD, picked = -1, hover = -1, ptr = null, drag = null, dealt = false, raf = 0, last = 0, G = {};
  const KEYS = ['x', 'y', 'r', 's', 'rx', 'ry', 'sh'];

  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight, w = wide.matches;
    const probe = cards[0] && cards[0].el, cw = probe.offsetWidth, ch = probe.offsetHeight;
    if (w) {
      const s = Math.min(.86, H * .555 / ch), u = Math.min(cw * s, W / 4.2);
      G = { W, H, s, s2: s * .9, near: u * .94, far: u * 1.8, slide: u * .98, turn: 9, drop: ch * s * .075, y: H * .605, lift: 22, pickY: Math.max(ch / 2 + 70, H * .53), push: 70, unit: u };
    } else {
      const s = Math.min(.8, H * .475 / ch);
      G = { W, H, s, s2: s * .87, near: W * .232, far: W * .66, slide: W * .5, turn: 8, drop: ch * s * .045, y: H * .635, lift: 14, pickY: H * .515, push: 60, unit: W * .42 };
    }
  }
  // A card seen edge on casts almost nothing, so the shadow dips through the turn.
  const dip = c => $('.shadow', c.el).animate([{ opacity: 1 }, { opacity: 0, offset: .4 }, { opacity: 0, offset: .6 }, { opacity: 1 }], 540);
  // Where card i wants to be right now.
  function aim(c, i) {
    const t = c.t;
    if (!c.out) return Object.assign(t, { x: (i - 1) * 2, y: G.y + 60 - (i === BD ? 4 : i) * 1.6, r: -3, s: G.s2, rx: 0, ry: 0, sh: 0 });
    const f = pos - BD, m = Math.abs(f), side = i - BD;
    Object.assign(t, { rx: 0, ry: 0, sh: 0 });
    if (!side) { t.x = -f * G.slide; t.y = G.y + m * G.drop; t.r = -f * 8; t.s = G.s + (G.s2 - G.s) * Math.min(1, m); }
    else {
      const g = f * side, a = clamp(g, 0, 1), b = Math.max(0, -g); // a: coming to the front, b: moving away
      t.x = side * (G.near * (1 - a) + (G.far - G.near) * b); t.y = G.y + G.drop * (1 - a + b * 1.4);
      t.r = side * (G.turn * (1 - a) + 5 * b); t.s = G.s2 + (G.s - G.s2) * a;
    }
    if (picked === i) {
      Object.assign(t, { x: 0, y: G.pickY, r: 0, s: 1 });
      if (ptr && ptr.mouse) { t.ry = clamp((ptr.x - G.W / 2) / 340, -1, 1) * 5; t.rx = clamp(-(ptr.y - G.pickY) / 340, -1, 1) * 4; }
      return;
    }
    if (picked >= 0) {
      const d = i < picked ? -1 : 1;
      t.x += d * G.push; t.y += 40; t.r += d * 5; t.sh = .72; return;
    }
    if (hover === i) { const a = t.r * Math.PI / 180; t.x += Math.sin(a) * G.lift; t.y -= Math.cos(a) * G.lift; t.s *= 1.03; }
    else if (hover >= 0) t.x += (i < hover ? -1 : 1) * 16;
    if (ptr) {
      const dx = ptr.x - G.W / 2 - c.p.x, dy = ptr.y - c.p.y, fall = Math.exp(-(dx * dx + dy * dy) / (2 * 330 * 330));
      t.ry = clamp(dx / 170, -1, 1) * 15 * fall; t.rx = clamp(-dy / 240, -1, 1) * 11 * fall;
    }
    if (drag && drag.on) t.ry += clamp(drag.v * 9, -16, 16);
  }
  function draw(c) {
    const p = c.p;
    c.el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) rotate(${p.r.toFixed(3)}deg) scale(${p.s.toFixed(4)})`;
    c.tilt.style.transform = `rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg)`;
    c.shades.forEach(s => s.style.opacity = p.sh.toFixed(3));
  }
  function tick(now) {
    const dt = clamp((now - last) / 1000, .001, .05); last = now; // frame stamps can predate wake()
    let busy = !!(drag && drag.on);
    if (drag) drag.v *= Math.pow(.002, dt);
    cards.forEach((c, i) => {
      aim(c, i);
      const dragging = drag && drag.on, k = dragging ? 420 : c.deal ? 120 : 175, z = dragging ? 1 : c.deal ? .74 : .86;
      const n = Math.max(1, Math.round(dt * 240)), h = dt / n;
      for (const key of KEYS) {
        const soft = key === 'rx' || key === 'ry' || key === 'sh', kk = soft ? 110 : k, cc = 2 * (soft ? 1 : z) * Math.sqrt(kk);
        for (let j = 0; j < n; j++) { c.v[key] += (kk * (c.t[key] - c.p[key]) - cc * c.v[key]) * h; c.p[key] += c.v[key] * h; }
        const e = key === 's' || key === 'sh' ? .0005 : .02;
        if (Math.abs(c.v[key]) > e * 8 || Math.abs(c.t[key] - c.p[key]) > e) busy = true; else { c.p[key] = c.t[key]; c.v[key] = 0; }
      }
      draw(c);
    });
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  /* ---------- build ---------- */
  const rank = i => i === BD ? 10 : i + 1; // the game stays on top of the hand
  function build() {
    hand.textContent = ''; picked = hover = -1; stage.classList.remove('picked'); pos = BD;
    cards = Array.from({ length: N }, (_, i) => {
      const el = document.createElement('div'), game = i === BD;
      el.className = 'card' + (game ? ' bd' + (dealt ? ' shown' : '') : '');
      el.innerHTML = `<div class="shadow"></div><div class="tilt"><div class="flip">${game
        ? `<div class="side back" aria-hidden="true">${backArt('')}</div>${ballFace}`
        : `<button class="side back" aria-label="Coming soon. Turn the card over.">${backArt(label)}<i class="shade"></i></button>${soonFace}`}</div></div>`;
      el.style.zIndex = rank(i); hand.append(el);
      const c = { el, tilt: $('.tilt', el), back: $(game ? '.open' : '.back', el), face: $('.face', el), shades: $$('.shade', el), p: {}, v: {}, t: {}, out: dealt };
      c.locks = game ? [$('.more', el), $('.putback', el)] : [c.face]; // unreachable until the card is picked
      c.locks.forEach(l => l.inert = !still);
      c.back.addEventListener('click', () => { if (!moved) pick(i); });
      c.back.addEventListener('focus', () => { if (c.back.matches(':focus-visible')) { pos = i; hover = i; wake(); } });
      c.back.addEventListener('blur', () => { if (hover === i) { hover = -1; wake(); } });
      $('.putback', el).addEventListener('click', () => pick(-1));
      return c;
    });
    if (still) return;
    measure();
    cards.forEach((c, i) => { aim(c, i); KEYS.forEach(k => { c.p[k] = c.t[k]; c.v[k] = 0; }); if (!dealt) c.p.y = G.H + 420; draw(c); });
   
  }

  /* ---------- pick a card, put it back ---------- */
  function pick(i) {
    const old = cards[picked];
    if (old) {
      old.el.classList.remove('up'); if (picked !== BD) dip(old); old.locks.forEach(l => l.inert = true); old.back.inert = false;
      const j = picked; setTimeout(() => { if (picked !== j) old.el.style.zIndex = rank(j); }, 250);
    }
    picked = i; hover = -1;
    if (i < 0) pos = BD; // the hand always settles with the game in front
    stage.classList.toggle('picked', i >= 0);
    if (i >= 0) {
      const c = cards[i]; if (!wide.matches) pos = i;
      c.el.classList.add('up'); if (i !== BD) dip(c); c.back.inert = true; c.locks.forEach(l => l.inert = false);
      setTimeout(() => { if (picked === i) c.el.style.zIndex = 50; }, 230); // swap layers while the card is edge on
      setTimeout(() => { if (picked === i) $('.btn,.putback', c.face).focus({ preventScroll: true }); }, 520);
    }
    if (old && i < 0) old.back.focus({ preventScroll: true });
    wake();
  }
  $('#veil').addEventListener('click', () => pick(-1));

  /* ---------- pointer: tilt, hover, drag ---------- */
  let moved = false;
  const local = e => { const b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, mouse: e.pointerType === 'mouse' }; };
  if (!still) {
    stage.addEventListener('pointermove', e => {
      if (!dealt) return;
      ptr = local(e);
      if (drag) {
        const dx = e.clientX - drag.x;
        if (!drag.on && Math.abs(dx) > 7) { drag.on = moved = true; hover = -1; try { stage.setPointerCapture(e.pointerId); } catch (_) {} }
        if (drag.on) {
          const now = performance.now(), dv = (e.clientX - drag.lx) / Math.max(8, now - drag.t);
          drag.v = drag.v * .6 + dv * .4; drag.lx = e.clientX; drag.t = now;
          let p = drag.pos - dx / G.unit, n = cards.length - 1;
          pos = p < 0 ? p * .35 : p > n ? n + (p - n) * .35 : p;
        }
      } else if (ptr.mouse && picked < 0) {
        const el = e.target.closest('.card'), h = el ? cards.findIndex(c => c.el === el) : -1;
        if (h !== hover) { hover = h; }
      }
      wake();
    });
    stage.addEventListener('pointerdown', e => {
      moved = false;
      if (!dealt || picked >= 0 || e.button) return;
      ptr = local(e); drag = { x: e.clientX, lx: e.clientX, t: performance.now(), pos, v: 0, on: false }; wake();
    });
    const end = e => {
      if (drag && drag.on) pos = clamp(Math.round(pos - drag.v * .55), 0, cards.length - 1);
      drag = null; if (e.pointerType !== 'mouse') ptr = null; wake();
      setTimeout(() => { moved = false; }, 0);
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', () => { if (drag) return; ptr = null; hover = -1; wake(); });
    addEventListener('resize', () => { measure(); wake(); });
  }
  wide.addEventListener('change', build);
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!about.hidden) closeAbout(); else if (picked >= 0) pick(-1); }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key], i = cards.findIndex(c => c.back === document.activeElement);
    if (step && i >= 0 && picked < 0) { e.preventDefault(); cards[clamp(i + step, 0, cards.length - 1)].back.focus({ preventScroll: true }); }
  });

  /* ---------- About: the card grows to fill the screen ---------- */
  const about = $('#about'), abO = $('.ab-orange'), abK = $('.ab-black'), abT = $('#ab-title'), abScroll = $('.ab-scroll'), shots = $('#ab-shots');
  let busyAbout = false, opener;
  function geometry() {
    const c = cards[BD];
    if (!still) { c.p.rx = c.p.ry = c.v.rx = c.v.ry = 0; ptr = null; draw(c); }
    const r = el => el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const card = r(c.face), ink = r($('.ink', c.face)), words = r($('.words', c.face)), img = r($('.art img', c.face)), name = r($('.name', c.face));
    const shot = r($('img', shots)), title = r(abT);
    const panel = (b, rad) => { const sx = b.width / W, sy = b.height / H; return { transform: `translate(${b.left}px,${b.top}px) scale(${sx},${sy})`, borderRadius: `${rad / sx}px / ${rad / sy}px` }; };
    const k = img.width / shot.width, box = r(about);
    return {
      card: panel(card, 20), ink: panel(ink, 11), full: { transform: 'translate(0px,0px) scale(1,1)', borderRadius: '0px / 0px' }, shot, box,
      title: { transform: `translate(${name.left - title.left}px,${name.top - title.top}px) scale(${name.width / title.width})` },
      img: { transform: `translate(${img.left - shot.left}px,${img.top - shot.top}px) scale(${k})`, clipPath: `inset(${(ink.top - img.top) / k}px 0px ${(img.bottom - words.top) / k}px 0px round 0px)` },
      imgEnd: { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 14px)' }
    };
  }
  function flyer(g) {
    const f = $('img', shots).cloneNode(); f.className = 'fly'; f.alt = '';
    Object.assign(f.style, { left: g.shot.left + 'px', top: g.shot.top + 'px', width: g.shot.width + 'px', height: g.shot.height + 'px' });
    about.append(f); return f;
  }
  async function openAbout(btn) {
    if (busyAbout) return; opener = btn;
    about.hidden = false; abScroll.scrollTop = 0; shots.scrollLeft = 0; root.style.overflow = 'hidden'; page.inert = true;
    if (still) return $('#ab-close').focus();
    busyAbout = true;
    const g = geometry(), first = $('img', shots), f = flyer(g); first.style.opacity = 0;
    const o = { duration: 700, easing: 'cubic-bezier(.7,0,.16,1)', fill: 'both' };
    abO.animate([g.card, g.full], { ...o, duration: 540 });
    abK.animate([g.ink, g.full], { ...o, duration: 620 });
    // The card name fades as the panel leaves, then the large title rises into place clear of the art.
    abT.animate([{ ...g.title, opacity: 1 }, { ...g.title, opacity: 0, offset: .16 }, { transform: 'translateY(70px)', opacity: 0, offset: .17 }, { transform: 'translateY(70px)', opacity: 0, offset: .36, easing: OUT }, { transform: 'none', opacity: 1 }], { duration: 1050, fill: 'both' });
    const pip = $('.index', cards[BD].face), pr = pip.getBoundingClientRect(), ghost = pip.cloneNode(true);
    Object.assign(ghost.style, { left: pr.left + 'px', top: pr.top + 'px' }); about.append(ghost);
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished.then(() => ghost.remove());
    const fa = f.animate([g.img, g.imgEnd], o);
    $$('[data-in]', about).forEach((el, i) => el.animate([{ opacity: 0, transform: `translateY(${el.tagName === 'IMG' ? 90 : 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 380 + i * 60, easing: OUT, fill: 'both' }));
    await fa.finished; first.style.opacity = ''; f.remove(); busyAbout = false;
    $('#ab-close').focus({ preventScroll: true });
  }
  async function closeAbout() {
    if (busyAbout) return;
    if (!still) {
      busyAbout = true; abScroll.scrollTop = 0; shots.scrollLeft = 0;
      const outs = $$('[data-in]', about).map(el => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${el.tagName === 'IMG' ? 50 : 0}px)` }], { duration: 200, easing: 'ease-in', fill: 'both' }));
      await new Promise(r => setTimeout(r, 90));
      const g = geometry(), first = $('img', shots), f = flyer(g); first.style.opacity = 0;
      const o = { duration: 540, easing: 'cubic-bezier(.7,0,.16,1)', fill: 'both' };
      abK.animate([g.full, g.ink], { ...o, duration: 620 });
      abT.animate([{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 0, offset: .2 }, { ...g.title, opacity: 0, offset: .21 }, { ...g.title, opacity: 0, offset: .82 }, { ...g.title, opacity: 1 }], { ...o, duration: 700, easing: 'linear' });
      f.animate([g.imgEnd, g.img], o);
      await abO.animate([g.full, g.card], { ...o, duration: 700 }).finished;
      f.remove(); first.style.opacity = '';
      about.getAnimations({ subtree: true }).forEach(a => a.cancel()); busyAbout = false;
    }
    about.hidden = true; page.inert = false;
    if (!still) $$('.index,.words p,.btn,.putback', cards[BD].face).forEach((el, i) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: i * 40, fill: 'backwards' }));
    root.style.overflow = ''; opener && opener.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-about]'); if (b) openAbout(b); });
  $('#ab-close').addEventListener('click', closeAbout);

  /* ---------- opening ---------- */
  build();
  if (still) return;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const io = new IntersectionObserver(es => es.forEach((e, i) => { if (e.isIntersecting) { e.target.style.transitionDelay = i * 60 + 'ms'; e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('[data-rise]').forEach(el => io.observe(el));
  (async () => {
    await Promise.race([document.fonts.ready, wait(1200)]);
    await Promise.all($$('img', hand).map(i => i.decode().catch(() => {})));
    $$('.headline .mask>span').forEach((s, i) => s.style.transitionDelay = 120 + i * 60 + 'ms');
    $$('.intro .mask>span').forEach((s, i) => s.style.transitionDelay = 420 + i * 60 + 'ms');
    measure(); root.classList.add('go');
    await wait(300); wake();           // the deck slides up
    await wait(620);
    for (const i of [0, 2, BD]) {      // empty slots first, then the game lands in front, turning over as it goes
      const c = cards[i]; c.out = c.deal = true; c.v.y = i === BD ? -620 : -420; c.v.r = (i - BD) * 80; wake();
      if (i === BD) { c.el.classList.add('shown'); dip(c); }
      await wait(120);
    }
    await wait(750); cards.forEach(c => c.deal = false); dealt = true; root.classList.add('dealt');
    $$('img', about).forEach(i => i.decode && i.decode().catch(() => {}));
  })();
})();
