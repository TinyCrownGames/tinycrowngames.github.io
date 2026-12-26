(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement, still = root.classList.contains('still');
  const stage = $('#stage'), hand = $('#hand'), caption = $('#caption'), page = $('#page');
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
  const backArt = `<svg viewBox="0 0 330 500" preserveAspectRatio="none" aria-hidden="true">
    <defs><clipPath id="fr"><path d="M76 29H254V74H301V426H254V471H76V426H29V74H76Z"/></clipPath></defs>
    <path d="${corner}" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M76 29H254V74H301V426H254V471H76V426H29V74H76Z" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <path d="${rays}" clip-path="url(#fr)" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="165" cy="250" r="96" fill="none" stroke="currentColor" stroke-width="3"/>
    <use href="#crown" x="99" y="192" width="132" height="110"/>
    <g id="pips"><use href="#crown" x="35" y="37" width="31" height="26"/><use href="#crown" x="264" y="37" width="31" height="26"/></g>
    <g transform="rotate(180 165 250)"><use href="#crown" x="35" y="37" width="31" height="26"/><use href="#crown" x="264" y="37" width="31" height="26"/></g>
  </svg>`;
  const putback = '<button class="putback" aria-label="Turn the card back over"><svg aria-hidden="true"><use href="#turn"/></svg></button>';
  const ballFace = `<div class="side face"><div class="ink"><div class="art"><img src="../../games/ball-drop/img/shot-1.webp" width="720" height="1280" alt="Ball Drop: an orange ball in a blue pinball drum." draggable="false"></div>${putback}
    <div class="words"><h2 class="name">Ball Drop</h2><p>Pinball inside a drum. 75 levels, 3 worlds.</p>
    <a class="btn" href="../../games/ball-drop/#test" draggable="false">Join the playtest</a><button class="btn line" data-about aria-haspopup="dialog">About the game</button></div></div><i class="shade"></i></div>`;
  const soonFace = `<div class="side face soon"><div class="ink"><svg class="pipc" aria-hidden="true"><use href="#crown"/></svg>${putback}
    <svg class="big" aria-hidden="true"><use href="#crown-line"/></svg>
    <div><h2 class="name">Coming soon</h2><p>A new game goes here when it is ready to play.</p></div></div><i class="shade"></i></div>`;

  /* ---------- state ---------- */
  let cards = [], BD = 0, pos = 0, picked = -1, hover = -1, ptr = null, drag = null, dealt = false, raf = 0, last = 0, G = {};
  const KEYS = ['x', 'y', 'r', 's', 'rx', 'ry', 'sh'];

  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight, w = wide.matches;
    const probe = cards[0] && cards[0].el, cw = probe.offsetWidth, ch = probe.offsetHeight;
    if (w) {
      const s = Math.min(.8, H * .44 / ch), gap = Math.min(cw * s * .79, (W - 220) / 5.2);
      G = { W, H, s, gap, step: 6.4, y: H * .582, lift: 26, pickY: Math.max(ch / 2 + 90, H * .545), push: 84 };
    } else {
      const s = Math.min(.66, H * .385 / ch);
      G = { W, H, s, gap: cw * s * .44, step: 8.5, y: H * .66, lift: 16, pickY: H * .515, push: 74 };
    }
    G.R = G.gap / Math.sin(G.step * Math.PI / 180);
  }
  // Where card i wants to be right now.
  function aim(c, i) {
    if (!c.out) return Object.assign(c.t, { x: (i - cards.length / 2) * 1.6, y: G.y + 70 - i * 1.6, r: -3, s: G.s, rx: 0, ry: 0, sh: 0 });
    const d = i - pos, a = d * G.step, rad = a * Math.PI / 180, t = c.t;
    t.x = G.R * Math.sin(rad); t.y = G.y + G.R * (1 - Math.cos(rad)); t.r = a; t.s = G.s; t.rx = 0; t.ry = 0; t.sh = 0;
    if (picked === i) {
      Object.assign(t, { x: 0, y: G.pickY, r: 0, s: 1 });
      if (ptr && ptr.mouse) { t.ry = clamp((ptr.x - G.W / 2) / 340, -1, 1) * 5; t.rx = clamp(-(ptr.y - G.pickY) / 340, -1, 1) * 4; }
      return;
    }
    if (picked >= 0) {
      const side = i < picked ? -1 : 1;
      t.x += side * G.push; t.y += 46; t.r += side * 5; t.sh = .72; return;
    }
    const f = hover >= 0 ? hover : (wide.matches ? -1 : Math.round(clamp(pos, 0, cards.length - 1)));
    if (f === i) { t.x += Math.sin(rad) * G.lift; t.y -= Math.cos(rad) * G.lift; t.s *= 1.035; t.r *= .8; }
    else if (hover >= 0) t.x += (i < hover ? -1 : 1) * 20 / Math.abs(i - hover);
    if (ptr) {
      const dx = ptr.x - G.W / 2 - c.p.x, dy = ptr.y - c.p.y, fall = Math.exp(-(dx * dx + dy * dy) / (2 * 330 * 330));
      t.ry = clamp(dx / 170, -1, 1) * 17 * fall; t.rx = clamp(-dy / 220, -1, 1) * 13 * fall;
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

  /* ---------- caption under the hand ---------- */
  let said = '';
  function say() {
    const i = hover >= 0 ? hover : Math.round(clamp(pos, 0, cards.length - 1)), key = i === BD ? 'b' : 's';
    if (key === said || still) return; said = key;
    $$('div', caption).forEach(o => { o.className = 'post'; setTimeout(() => o.remove(), 320); });
    const d = document.createElement('div'); d.className = 'pre';
    d.innerHTML = key === 'b' ? '<b>Ball Drop</b><i>In testing now</i>' : '<b>Coming soon</b><i>Not ready yet</i>';
    caption.append(d); d.offsetWidth; d.className = '';
  }

  /* ---------- build ---------- */
  function build() {
    const n = wide.matches && !still ? 5 : 4; BD = wide.matches ? 2 : 1;
    hand.textContent = ''; picked = hover = -1; stage.classList.remove('picked');
    cards = Array.from({ length: n }, (_, i) => {
      const el = document.createElement('div'); el.className = 'card' + (i === BD ? ' bd' : '');
      el.innerHTML = `<div class="shadow"></div><div class="tilt"><div class="flip"><button class="side back" aria-label="${i === BD ? 'Ball Drop' : 'Coming soon'}, card ${i + 1} of ${n}. Turn it over.">${backArt}<i class="shade"></i></button>${i === BD ? ballFace : soonFace}</div></div>`;
      el.style.zIndex = i + 1; hand.append(el);
      const c = { el, tilt: $('.tilt', el), back: $('.back', el), face: $('.face', el), shades: $$('.shade', el), p: {}, v: {}, t: {}, out: dealt };
      c.face.inert = !still;
      c.back.addEventListener('click', () => { if (!moved) pick(i); });
      c.back.addEventListener('focus', () => { if (c.back.matches(':focus-visible')) { pos = i; hover = i; say(); wake(); } });
      c.back.addEventListener('blur', () => { if (hover === i) { hover = -1; wake(); } });
      $('.putback', el).addEventListener('click', () => pick(-1));
      return c;
    });
    pos = BD;
    if (still) return;
    measure();
    cards.forEach((c, i) => { aim(c, i); KEYS.forEach(k => { c.p[k] = c.t[k]; c.v[k] = 0; }); if (!dealt) c.p.y = G.H + 420; draw(c); });
    say();
  }

  /* ---------- pick a card, put it back ---------- */
  function pick(i) {
    const old = cards[picked];
    if (old) {
      old.el.classList.remove('up'); old.face.inert = true; old.back.inert = false;
      const j = picked; setTimeout(() => { if (picked !== j) old.el.style.zIndex = j + 1; }, 250);
      if (i < 0) old.back.focus({ preventScroll: true });
    }
    picked = i; hover = -1;
    stage.classList.toggle('picked', i >= 0);
    if (i >= 0) {
      const c = cards[i]; if (!wide.matches) pos = i; say();
      c.el.classList.add('up'); c.back.inert = true; c.face.inert = false;
      setTimeout(() => { if (picked === i) c.el.style.zIndex = 50; }, 230); // swap layers while the card is edge on
      setTimeout(() => { if (picked === i) $('.btn,.putback', c.face).focus({ preventScroll: true }); }, 520);
    }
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
          let p = drag.pos - dx / (G.gap * 1.15), n = cards.length - 1;
          pos = p < 0 ? p * .35 : p > n ? n + (p - n) * .35 : p; say();
        }
      } else if (ptr.mouse && picked < 0) {
        const el = e.target.closest('.card'), h = el ? cards.findIndex(c => c.el === el) : -1;
        if (h !== hover) { hover = h; say(); }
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
      drag = null; if (e.pointerType !== 'mouse') ptr = null; say(); wake();
      setTimeout(() => { moved = false; }, 0);
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', () => { if (drag) return; ptr = null; hover = -1; say(); wake(); });
    addEventListener('resize', () => { measure(); wake(); });
  }
  wide.addEventListener('change', () => { said = ''; build(); });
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
    const card = r(c.face), ink = r($('.ink', c.face)), art = r($('.art', c.face)), img = r($('.art img', c.face)), name = r($('.name', c.face));
    const shot = r($('img', shots)), title = r(abT);
    const panel = (b, rad) => { const sx = b.width / W, sy = b.height / H; return { transform: `translate(${b.left}px,${b.top}px) scale(${sx},${sy})`, borderRadius: `${rad / sx}px / ${rad / sy}px` }; };
    const k = img.width / shot.width, box = r(about);
    return {
      card: panel(card, 20), ink: panel(ink, 11), full: { transform: 'translate(0px,0px) scale(1,1)', borderRadius: '0px / 0px' }, shot, box,
      title: { transform: `translate(${name.left - title.left}px,${name.top - title.top}px) scale(${name.width / title.width})` },
      img: { transform: `translate(${img.left - shot.left}px,${img.top - shot.top}px) scale(${k})`, clipPath: `inset(${(art.top - img.top) / k}px 0px ${(img.bottom - art.bottom) / k}px 0px round 0px)` },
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
    if (!still) $$('.words p,.btn,.putback', cards[BD].face).forEach((el, i) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: i * 40, fill: 'backwards' }));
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
    await wait(420); wake();           // the deck slides up
    await wait(720);
    for (let i = 0; i < cards.length; i++) { // and is dealt
      const c = cards[i]; c.out = c.deal = true; c.v.y = -480; c.v.r = (i - BD) * 70; wake();
      await wait(95);
    }
    await wait(750); cards.forEach(c => c.deal = false); dealt = true; root.classList.add('dealt');
    $$('img', about).forEach(i => i.decode && i.decode().catch(() => {}));
  })();
})();
