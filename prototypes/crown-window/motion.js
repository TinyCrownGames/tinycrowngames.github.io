(() => {
  const root = document.documentElement;
  const MOTION = root.classList.contains('motion');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const track = $('#track'), stage = $('#stage'), hero = $('.hero'), game = $('.game'), slot = $('.slot'), test = $('.test');
  const mark = $('#mark'), w1 = $('.w1'), w2 = $('.w2'), meta = $('.hero-meta'), shade = $('.shade');
  const s1 = $('.s1'), s2 = $('.s2'), s3 = $('.s3'), s1img = $('.s1 .screen'), swaps = $$('.swap'), lits = $$('.lit'), gameText = $('.game-text');
  const soon = $('.slot-crown'), soonH = $('#soon'), slotLine = $('.slot-line');

  /* ---------- jewels: tap all three and the crown opens ---------- */
  const jewels = $$('.jewel'), pill = $('#pill'), pillText = $('#pill span');
  let touched = false, openTimer = 0, openGame, atTop = () => true;
  const lit = () => jewels.filter(b => b.getAttribute('aria-pressed') === 'true').length;
  const UP = 'cubic-bezier(.1,.7,.3,1)', DOWN = 'cubic-bezier(.6,0,.9,.5)';
  // one character each: the left leans out, the middle leaps, the right rolls over
  const HOPS = [
    [['-30%,-70%', '-16deg'], ['-8%,-16%', '6deg']],
    [['0,-100%', '0deg'], ['0,-28%', '0deg']],
    [['14%,-80%', '200deg'], ['0,-18%', '360deg']]
  ];
  function hop(i, size = 1) {
    if (!MOTION) return;
    const el = jewels[i].firstElementChild;
    el.getAnimations().forEach(a => a instanceof CSSTransition || a.cancel());
    if (i === 1) { // the middle jewel knocks the prompt upwards instead of hiding behind it
      const up = Math.max(0, el.offsetHeight * ((size < 1 ? .62 : 1) + (jewels[1].matches(':hover') ? .3 : 0)) - (jewels[1].offsetTop - jewels[1].offsetHeight / 2 + el.offsetTop - pill.offsetTop - pill.offsetHeight - 10) + 5);
      pill.animate([{ transform: 'none' }, { transform: 'none', offset: .1, easing: UP }, { transform: `translateY(${-up}px)`, offset: size < 1 ? .36 : .4, easing: DOWN }, { transform: 'translateY(2px)', offset: .68, easing: 'ease-out' }, { transform: 'none' }], { duration: size < 1 ? 680 : 760 });
    }
    if (size < 1) return el.animate([
      { transform: 'none', easing: UP },
      { transform: 'translateY(-62%) scale(.96,1.05)', offset: .36, easing: DOWN },
      { transform: 'translateY(3%) scale(1.1,.88)', offset: .66, easing: UP },
      { transform: 'translateY(-12%)', offset: .82, easing: DOWN },
      { transform: 'none' }
    ], { duration: 680 });
    const [a, b] = HOPS[i], end = i === 2 ? 'rotate(360deg)' : 'rotate(0deg)';
    el.animate([
      { transform: 'rotate(0deg)', easing: 'ease-out' },
      { transform: 'translateY(8%) rotate(0deg) scale(1.16,.82)', offset: .1, easing: UP },
      { transform: `translate(${a[0]}) rotate(${a[1]}) scale(.94,1.07)`, offset: .4, easing: DOWN },
      { transform: `translateY(4%) ${end} scale(1.14,.86)`, offset: .66, easing: UP },
      { transform: `translate(${b[0]}) rotate(${b[1]})`, offset: .81, easing: DOWN },
      { transform: end }
    ], { duration: 760 });
  }
  function say(text) {
    if (pillText.textContent === text) return;
    pillText.textContent = text;
    if (MOTION) pill.animate([{ scale: .8 }, { scale: 1 }], { duration: 350, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  }
  function resetJewels() {
    clearTimeout(openTimer);
    jewels.forEach(b => b.setAttribute('aria-pressed', 'false'));
    say('Tap the jewels');
  }
  jewels.forEach((b, i) => b.addEventListener('click', () => {
    touched = true;
    b.setAttribute('aria-pressed', 'true');
    hop(i);
    const n = lit();
    say(n + ' of 3');
    if (n < 3) return;
    clearTimeout(openTimer);
    if (!MOTION) return openGame();
    openTimer = setTimeout(() => {
      jewels.forEach((_, k) => setTimeout(() => atTop() && hop(k, .6), k * 80));
      openTimer = setTimeout(() => atTop() && openGame(), 860);
    }, 620);
  }));
  pill.addEventListener('click', () => jewels.forEach((b, k) => b.getAttribute('aria-pressed') === 'true' || setTimeout(() => hop(k, .6), k * 80)));

  if (!MOTION) {
    openGame = () => {
      $('.game').scrollIntoView({ behavior: 'instant' });
      $('#bd').focus({ preventScroll: true });
      resetJewels();
    };
    return;
  }

  /* ---------- timeline, in screens of scroll ---------- */
  const T = {
    grow: [0, .95],        // logo becomes a window
    open: [1.1, 1.8],      // window opens over the whole screen
    settle: [1.75, 2.45],  // screenshot settles into its frame
    close: [3.35, 4.1],    // window closes
    reopen: [4.2, 4.85],   // and opens again on the empty slot
    fill: [5.45, 6.15],    // the slot fills the screen: playtest
    end: 6.35
  };
  const STOPS = { top: 0, game: 2.75, slot: 5.1, test: T.end };

  /* ---------- small maths ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const geo = (a, b, t) => a * Math.pow(b / a, t);
  const seg = (t, [a, b]) => clamp((t - a) / (b - a));
  const io = t => t * t * (3 - 2 * t);
  const out = t => 1 - Math.pow(1 - t, 3);
  const back = t => 1 + 2.6 * Math.pow(t - 1, 3) + 1.6 * Math.pow(t - 1, 2);

  /* ---------- the crown as a clip path ---------- */
  // Same outline as the logo, in its own 48 x 36 units.
  const BODY = 'M11.4 35Q9 35 8.66 32.62L6.31 16.18Q6 14 7.7 15.39L15.76 21.99Q17 23 17.72 21.57L23.02 10.97Q24 9 24.98 10.97L30.28 21.57Q31 23 32.24 21.99L40.3 15.39Q42 14 41.69 16.18L39.34 32.62Q39 35 36.6 35Z'
    .match(/[A-Z][^A-Z]*/g).map(c => [c[0], (c.slice(1).match(/[\d.]+/g) || []).map(Number)]);
  const JEWELS = [[6, 10], [24, 5], [42, 10]];
  const CX = 24, CY = 18;      // centre of the box
  const FOCUS = 28.4;          // solid part of the crown that ends up covering the screen

  // s: pixels per unit, (x, y): screen position of the box centre, j: size of each jewel 0..1
  function clip(el, s, x, y, j) {
    const X = v => (x + (v - CX) * s).toFixed(1), Y = v => (y + (v - CY) * s).toFixed(1);
    let d = '';
    for (const [c, n] of BODY) { d += c; for (let i = 0; i < n.length; i += 2) d += X(n[i]) + ' ' + Y(n[i + 1]) + ' '; }
    JEWELS.forEach(([a, b], i) => {
      const r = 3.5 * s * j[i]; if (r < .3) return;
      const q = r.toFixed(1), D = (2 * r).toFixed(1);
      d += `M${(x + (a - CX) * s - r).toFixed(1)} ${Y(b)}a${q} ${q} 0 1 1 ${D} 0a${q} ${q} 0 1 1 -${D} 0Z`;
    });
    el.style.clipPath = `path("${d}")`;
  }

  /* ---------- layout, measured once per resize ---------- */
  let L = {}, U = innerHeight, lastW = 0;
  function pos(el) { // layout box inside the stage, ignoring transforms
    let x = 0, y = 0, e = el;
    while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
  }
  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (W !== lastW) { U = innerHeight; lastW = W; track.style.height = T.end * U + H + 'px'; }
    const wide = W >= 900, m = pos(mark), f = pos(s1img), full = Math.max(H / 9.4, W / 25);
    const slotS = Math.min(W * .9 / 48, H * (wide ? .6 : .5) / 36);
    const slotY = H * (wide ? .46 : .43);
    L = {
      W, H, wide, full,
      fullY: H / 2 - (FOCUS - CY) * full,
      logo: { s: m.w / 48, x: m.cx, y: m.cy },
      win: { s: Math.min(W * .94 / 48, H * .74 / 36), x: W / 2, y: H * .5 },
      tiny: { s: Math.min(W * .16, 110) / 48, x: W / 2, y: slotY },
      slot: { s: slotS, x: W / 2, y: slotY },
      frame: f, flank: [pos(s2), pos(s3)]
    };
    lits.forEach(el => el.style.width = el.style.height = 7 * L.logo.s + 'px');
    soonH.style.fontSize = slotS * 5.7 + 'px';
    slotLine.style.top = slotY + slotS * 17 + H * .055 + 'px';
  }

  /* ---------- draw one moment of the timeline ---------- */
  const FULLJ = [1, 1, 1];
  const set = (el, on, c = 'off') => el.classList.toggle(c, on);
  const AIM = .218;            // which part of the screenshot sits in the crown: ball and bumpers
  let scrambled = false;

  function draw(t) {
    const { W, H, full, fullY, logo, win, tiny, slot: sl, frame } = L;
    let c;

    /* hero */
    const g = io(seg(t, T.grow));
    const heroOn = t < T.open[1];
    if (t > T.open[1] && lit() === 3) resetJewels(); // ready to play again on the way back
    set(hero, !heroOn);
    mark.style.visibility = t > .002 ? 'hidden' : '';
    if (heroOn) {
      const away = Math.pow(seg(t, [.08, .85]), 1.6);
      w1.style.transform = `translate3d(${-away * W * 1.05}px,0,0)`;
      w2.style.transform = `translate3d(${away * W * 1.05}px,0,0)`;
      meta.style.transition = t > .002 ? 'none' : ''; // scroll drives it now, not the intro fade
      pill.style.opacity = 1 - seg(t, [.002, .09]);
      pill.style.pointerEvents = t > .002 ? 'none' : '';
      meta.style.opacity = t > .002 ? 1 - seg(t, [.02, .2]) : '';
    }

    /* game window */
    const gameOn = t > .002 && t < T.close[1];
    set(game, !gameOn);
    if (gameOn) {
      let shadeO = 0;
      if (t < T.open[0]) {
        c = { s: geo(logo.s, win.s, g), x: lerp(logo.x, win.x, g), y: lerp(logo.y, win.y, g) };
        shadeO = 1 - seg(t, [.03, .3]);
      } else if (t < T.open[1]) {
        const e = io(seg(t, T.open)), s = geo(win.s, full, e), k = (s - win.s) / (full - win.s);
        c = { s, x: W / 2, y: lerp(win.y, fullY, k) };
      } else if (t > T.close[0]) {
        const e = io(seg(t, T.close)), s = geo(full, tiny.s, e), k = (s - tiny.s) / (full - tiny.s);
        c = { s, x: W / 2, y: lerp(tiny.y, fullY, k) };
        shadeO = seg(e, [.6, .86]);
      }
      shade.style.opacity = shadeO;
      if (c) clip(game, c.s, c.x, c.y, FULLJ); else game.style.clipPath = 'none';

      /* screenshot: fits the crown, covers the screen, then settles in its frame */
      const cs = c && t < T.open[1] ? c : { s: win.s, x: win.x, y: win.y };
      const inW = cs.s * 50, inH = inW * 16 / 9;
      const covW = Math.max(W, H * 9 / 16) * 1.04, covH = covW * 16 / 9;
      const covY = clamp(H / 2 + covH * .1, H - covH / 2, covH / 2);
      let w, x, y;
      if (t < T.settle[0]) {
        const e = io(seg(t, T.open));
        const iw = win.s * 50;
        w = t < T.open[0] ? inW : geo(iw, covW, e);
        x = cs.x;
        y = t < T.open[0] ? cs.y + inH * AIM : lerp(win.y + iw * 16 / 9 * AIM, covY, e);
        // never let the window show past the edge of the screenshot
        if (c) {
          const L0 = Math.max(0, c.x - 21.5 * c.s), top = Math.max(0, c.y - 16.5 * c.s), bot = Math.min(H, c.y + 17 * c.s);
          w = Math.max(w, (W - 2 * L0) * 1.04, (bot - top) * 9 / 16 * 1.04);
          const h = w * 16 / 9;
          y = clamp(y, bot + h * .015 - h / 2, top - h * .015 + h / 2);
        }
      } else if (c) {
        // closing: the screenshot moves back to the middle and fills the crown again
        const e = io(seg(t, [T.close[0], lerp(T.close[0], T.close[1], .5)]));
        const fw = c.s * 50;
        w = geo(frame.w, fw, e); x = lerp(frame.cx, c.x, e); y = lerp(frame.cy, c.y + fw * 16 / 9 * AIM, e);
      } else {
        const e = io(seg(t, T.settle));
        w = geo(covW, frame.w, e);
        const k = (w - frame.w) / (covW - frame.w);
        x = lerp(frame.cx, W / 2, k); y = lerp(frame.cy, covY, k);
      }
      const z = w / frame.w;
      const gone = 1 - seg(t, [T.close[0] - .12, T.close[0] + .1]);
      gameText.style.opacity = gone;
      // jewels that were tapped keep their little picture while the window grows
      lits.forEach((el, i) => {
        const o = c && t < T.open[0] && jewels[i].getAttribute('aria-pressed') === 'true' ? 1 - seg(t, [.25, .7]) : 0;
        el.style.opacity = o;
        if (o) el.style.transform = `translate(${c.x + (JEWELS[i][0] - 3.5 - CX) * c.s}px,${c.y + (JEWELS[i][1] - 3.5 - CY) * c.s}px) scale(${c.s / logo.s})`;
      });
      // square corners while it fills the screen, rounded once it is a phone
      s1img.style.borderRadius = t < T.settle[1] ? 27 * io(seg(t, [T.settle[0] + .08, T.settle[1] - .15])) + 'px' : '';
      // scale about the figure centre, corrected so the screen itself lands on x, y
      const fig = L.fig;
      const ox = frame.cx - fig.cx, oy = frame.cy - fig.cy;
      s1.style.transform = !c && t > T.settle[1] ? '' : `translate(${x - fig.cx - ox * z}px,${y - fig.cy - oy * z}px) scale(${z})`;

      if (L.wide) [s2, s3].forEach((el, i) => {
        const e = out(seg(t, [T.settle[0] + .32 + i * .1, T.settle[1] + .12 + i * .1]));
        el.style.transform = e === 1 ? '' : `translateX(${(L.frame.cx - L.flank[i].cx) * (1 - e)}px) scale(${lerp(.86, 1, e)})`;
        el.style.opacity = t > T.settle[0] + .2 ? 1 - seg(t, [T.close[0], T.close[0] + .2]) : 0;
      });
      else {
        const n = t > 3.05 ? 2 : t > 2.75 ? 1 : 0;
        swaps.forEach((el, i) => set(el, n > i % 2, 'on'));
      }
      const show = t > 2.12;
      if (show !== game.classList.contains('in')) {
        set(game, show, 'in');
        if (show && !scrambled) { scrambled = true; scramble(); }
      }
    }

    /* slot: same crown, now empty */
    set(slot, t < T.close[0] - .1 || t > T.fill[1]);
    slotLine.style.transform = `translateY(${Math.pow(seg(t, T.fill), 1.4) * H * .8}px)`;
    set(slot, t > T.reopen[1] - .18 && t < T.fill[1], 'in');
    const testOn = t >= T.close[1];
    set(test, !testOn);
    if (testOn) {
      if (t < T.reopen[1]) {
        const p = seg(t, T.reopen), e = io(p);
        const near = 1 - seg(t, [T.close[1], T.reopen[0]]);
        c = { s: geo(tiny.s, sl.s, e), x: sl.x, y: sl.y };
        const j = [0, 1, 2].map(i => t < T.reopen[0] ? near : back(seg(p, [.45 + i * .14, .72 + i * .14])));
        clip(test, c.s, c.x, c.y, j);
      } else if (t < T.fill[1]) {
        const e = io(seg(t, T.fill)), s = geo(sl.s, full, e), k = (s - sl.s) / (full - sl.s);
        c = { s, x: W / 2, y: lerp(sl.y, fullY, k) };
        clip(test, c.s, c.x, c.y, FULLJ);
      } else { c = null; test.style.clipPath = 'none'; }
      if (c) {
        soon.style.transform = `translate(${c.x}px,${c.y + (28.1 - CY) * c.s}px) scale(${c.s / sl.s})`;
        soon.style.opacity = 1 - seg(t, [T.fill[0] + .12, T.fill[0] + .36]);
      }
      set(test, t > T.fill[1] - .2, 'in');
    }
  }

  /* ---------- title scramble, once ---------- */
  const letters = [];
  function prepScramble() {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '800 100px Archivo';
    const pool = [...'ABDEGHKNOPRSTUXZabcdeghknopqrsuvxyz2356789'].map(ch => [ch, ctx.measureText(ch).width]);
    $$('.scr').forEach(el => {
      const txt = el.textContent; el.textContent = '';
      [...txt].forEach(ch => {
        const b = document.createElement('b'); b.textContent = ch; el.append(b);
        const w = ctx.measureText(ch).width;
        b.style.width = w / 100 - .035 + 'em'; // locked, less the title's letter spacing
        // only letters of a similar width, so nothing shifts or collides
        let near = pool.filter(p => Math.abs(p[1] - w) < w * .14).map(p => p[0]);
        if (near.length < 3) near = [...'iltjf'];
        letters.push({ b, ch, near });
      });
    });
  }
  function scramble() {
    const t0 = performance.now(), step = 55;
    let last = -1;
    (function tick(now) {
      const e = now - t0, f = Math.floor(e / step);
      let busy = false;
      if (f !== last) {
        last = f;
        letters.forEach((l, i) => {
          const done = e > 380 + i * 75;
          l.b.textContent = done ? l.ch : l.near[Math.random() * l.near.length | 0];
        });
      }
      letters.forEach((l, i) => { if (e <= 380 + i * 75 + step) busy = true; });
      if (busy) requestAnimationFrame(tick); else letters.forEach(l => l.b.textContent = l.ch);
    })(t0);
  }

  /* ---------- scroll, lightly smoothed; sleeps when still ---------- */
  let cur = 0, raf = 0, prev = 0;
  const target = () => clamp(scrollY / U, 0, T.end);
  function frame(now) {
    const dt = Math.min(50, now - prev || 16); prev = now;
    const to = target();
    cur += (to - cur) * (1 - Math.exp(-dt / 70));
    if (Math.abs(to - cur) < .0004) cur = to;
    draw(cur);
    raf = cur === to ? 0 : requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } };

  function layout() { measure(); L.fig = pos(s1); cur = target(); draw(cur); }

  /* ---------- links inside the page and keyboard focus ---------- */
  const go = (name, smooth = true) => { cancelOpen(); scrollTo({ top: STOPS[name] * U, behavior: smooth ? 'smooth' : 'instant' }); };
  $$('[data-goto]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.dataset.goto); }));
  // the layers are hidden while out of view, so Tab moves on through the page with these
  addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const order = [[hero, 'top'], [game, 'game'], [test, 'test']];
    const i = order.findIndex(([el]) => el.contains(document.activeElement));
    if (i < 0) return;
    const items = $$('a:not([tabindex="-1"]),button', order[i][0]);
    const at = items.indexOf(document.activeElement);
    const next = order[i + (e.shiftKey ? -1 : 1)];
    if (next && at === (e.shiftKey ? 0 : items.length - 1)) {
      e.preventDefault(); go(next[1], false); cur = target(); draw(cur);
      const n = $$('a:not([tabindex="-1"]),button', next[0]);
      n[e.shiftKey ? n.length - 1 : 0].focus({ preventScroll: true });
    }
  });

  /* ---------- the crown opens by itself; any input from the visitor stops it ---------- */
  let auto = 0;
  const stopAuto = () => { cancelAnimationFrame(auto); auto = 0; };
  const cancelOpen = () => { stopAuto(); clearTimeout(openTimer); };
  atTop = () => scrollY < U * .02;
  openGame = () => {
    // logo to window, a breath, then on to the game
    const legs = [[0, 1.02, 1150], [1.02, STOPS.game, 1900]], t0 = performance.now();
    const moveFocus = jewels.includes(document.activeElement);
    let expected = scrollY;
    (function run() {
      if (Math.abs(scrollY - expected) > 3) return stopAuto(); // someone else moved the page
      let e = performance.now() - t0, i = 0;
      while (i < legs.length - 1 && e > legs[i][2]) e -= legs[i++][2];
      const [a, b, ms] = legs[i], p = clamp(e / ms);
      scrollTo({ top: lerp(a, b, io(p)) * U, behavior: 'instant' });
      expected = scrollY;
      wake();
      auto = p < 1 || i < legs.length - 1 ? requestAnimationFrame(run) : 0;
      if (!auto && moveFocus) $('#bd').focus({ preventScroll: true }); // the jewels are gone, so carry the keyboard along
    })();
  };
  ['wheel', 'touchmove'].forEach(n => addEventListener(n, cancelOpen, { passive: true }));
  ['touchstart', 'mousedown'].forEach(n => addEventListener(n, () => auto && stopAuto(), { passive: true }));
  addEventListener('keydown', e => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Tab', 'Escape'].includes(e.key) || (e.key === ' ' && auto)) cancelOpen();
  });

  /* ---------- a small hop now and then until the first tap ---------- */
  function idle(k = 0) {
    if (touched) return;
    if (atTop() && !document.hidden && !jewels.some(b => b.matches(':hover'))) hop([1, 0, 2][k % 3], .6);
    setTimeout(() => idle(k + 1), 2400);
  }

  /* ---------- start ---------- */
  $$('.btns,.test-line,.big,.test footer').forEach(el => el.classList.add('rise'));
  $('.btns').style.setProperty('--d', '.26s');
  $('.test-line').style.setProperty('--d', '.16s');
  $('.big').style.setProperty('--d', '.24s');
  $('.test footer').style.setProperty('--d', '.34s');

  const wait = ms => new Promise(r => setTimeout(r, ms));
  Promise.race([Promise.all([document.fonts.load('800 20px Archivo'), document.fonts.load('700 20px Archivo'), document.fonts.load('500 20px Archivo'), $('.s1 img').decode().catch(() => { })]), wait(2500)])
    .then(() => {
      prepScramble();
      layout();
      addEventListener('scroll', wake, { passive: true });
      addEventListener('resize', layout);
      const id = { '#games': 'game', '#playtest': 'test' }[location.hash];
      if (id) { go(id, false); cur = target(); draw(cur); }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        hero.classList.add('in');
        setTimeout(() => hero.classList.add('ready'), 1700);
        setTimeout(idle, 2150);
      }));
    });
})();
