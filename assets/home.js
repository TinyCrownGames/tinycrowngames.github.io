/* ============================================================
   GAME: everything this page's cards say about the game, in one place.
   Rename the game: change `name` here, then replace the old name in index.html (descriptions in <head>, the plain
   game card), help.html and playtest.html. The folder games/ball-drop/ keeps its address: Google Play links to it.
   New art: overwrite the four files in games/ball-drop/img/ under the same names (720 x 1280), then check
   `alt` and `world` of each shot here, `crop` and the three `jewels`.
   ============================================================ */
const GAME = {
  name: 'Pocket Flippers',
  page: 'games/ball-drop/',
  test: 'games/ball-drop/join.html', // this game's own join page
  line: 'Pinball inside a drum. 75 levels, 3 worlds.', // on the opened card
  about: 'Pinball inside a drum, for Android phones and tablets. 75 short levels in 3 worlds, coming to Google Play.', // full game view
  shots: [ // real screenshots; first one = the picture on the card. To swap, overwrite the file or reorder
    { src: 'games/ball-drop/img/card.webp', world: 'The Keep', alt: 'A pinball drum in play: the orange ball with its trail bursting a target, one flipper raised, stars and heraldic targets, a bell above the open exit' },
    { src: 'games/ball-drop/img/shot-2.webp', world: 'The Dragon, level 25', alt: 'Boss fight on level 25: a crowned dragon in the middle of the drum, its health bar above, a locked exit, targets and the orange ball' },
    { src: 'games/ball-drop/img/shot-3.webp', world: 'The Crossing, level 33', alt: 'Level 33 in The Crossing: a turned cream drum on a green background with two spiral portals, stars, targets and the ball with a sparkle trail' },
    { src: 'games/ball-drop/img/shot-4.webp', world: 'Level won', alt: 'Level 13 won: three stars, the score, the coins earned, an optional button to watch an ad for more coins, and Next, Retry and Home buttons' },
    { src: 'games/ball-drop/img/shot-5.webp', world: 'The level map', alt: 'The level map of The Crossing, levels 26 to 50 with their stars, and the Dawnpeak banner below' },
    { src: 'games/ball-drop/img/shot-6.webp', world: 'The market', alt: 'The market on the Balls tab: ball looks with their coin prices' }
  ],
  crop: .125, // how much of the picture's height is cut off above the card
  jewels: [ // what shows inside a tapped jewel: a shot (0 is the first) and the spot in it, as a CSS background position
    { shot: 0, at: '45.1% 71.6%' }, { shot: 1, at: '50% 37.3%' }, { shot: 3, at: '50% 23.4%' }
  ]
};

/* ============================================================
   The page. index.html is complete without this file; from here on it moves.
   ============================================================ */
(() => {
  const root = document.documentElement, MOTION = root.classList.contains('motion'), still = !MOTION;
  if (!root.classList.contains('js')) return; // we came too late: the plain page is already being read
  clearTimeout(window.homeLate);
  const plainHand = document.getElementById('hand').innerHTML;
  try { start(); } catch (e) { // whatever happens, leave a page that can be read
    console.error(e); root.className = ''; document.getElementById('track').style.height = ''; document.getElementById('hand').innerHTML = plainHand;
    document.querySelectorAll('.jewel').forEach(b => b.disabled = true);
  }
  function start() {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const track = $('#track'), stage = $('#stage'), page = $('#page'), hero = $('.hero'), table = $('.table'), deal = $('#deal'), hand = $('#hand');
  const mark = $('#mark'), w1 = $('.w1'), w2 = $('.w2'), heroMeta = $('.hero-meta'), gems = $$('.gem'), playtest = $('#playtest'), theme = $('meta[name=theme-color]');
  const wide = matchMedia('(min-width:900px)');
  const phone = matchMedia('(max-width:599px), (max-width:899px) and (max-height:500px)'); // one card in front, a clean edge of the next at each side

  /* ---------- small maths, one easing family for everything ---------- */
  const OUT = 'cubic-bezier(.16,1,.3,1)', GROW = 'cubic-bezier(.7,0,.16,1)';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const geo = (a, b, t) => a * Math.pow(b / a, t);
  const seg = (t, [a, b]) => clamp((t - a) / (b - a));
  const io = t => t * t * (3 - 2 * t);
  const out = t => 1 - Math.pow(1 - t, 3);
  const over = t => { const u = io(t); return 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); }; // lands a little past, then back
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const D2R = Math.PI / 180;

  /* ---------- the light on the cards: a picture, not a calculation ----------
     assets/foil.webp is one large flat sheet of the cards' gold as the studio lights it, made ahead of time from
     assets/light.js (tools/foil/mkplate.mjs on branch design/motion-prototypes). It lies under the ink of every card,
     and each card is a window on to it: as a card moves or leans, its piece of the sheet slides, the way a reflection
     does. The browser only moves pictures: nothing is built first and the graphics card has little to do. assets/glare.webp is the same
     for the varnish over the game picture: the lights alone, see-through.
     w, h: the sheet in u (the height of a card in the hand). lean: how far, in u, the reflection travels for a normal
     leaning all the way over; shift: the same for the pointer carrying the room. These come from EYE, ROOM and SHIFT in
     light.js (2 / (1/EYE + 1/ROOM), SHIFT / ROOM / (1/EYE + 1/ROOM)): keep them and mkplate.mjs in step.
     ?light=old in the address brings back the calculated light (light.js), to compare. */
  const FOIL = { w: 5.6, h: 3.6, lean: 2.19, shift: [.152, .091], gold: 'assets/foil.webp', glare: 'assets/glare.webp' };
  const FOILED = !/[?&]light=old\b/.test(location.search);

  /* ---------- the timeline, in screens of scroll ---------- */
  const T = {
    away: [.03, .56],                                   // the words leave
    grow: [.02, .7],                                    // the crown steps forward
    gem: [[.3, .72], [.38, .8], [.46, .88]],            // three jewels jump into the crown
    rise: [[.8, 1.3], [.9, 1.4], [1.0, 1.52]],          // three cards jump out: left slot, right slot, Pocket Flippers
    open: [1.5, 2.15],                                  // the crown grows until it is the whole table
    settle: [[1.5, 2.16], [1.54, 2.2], [1.6, 2.3]],     // the cards fall into the hand
    hand: 2.32, stop: 2.44, end: 2.78
  };

  /* ---------- opening: jewels ---------- */
  const jewels = $$('.jewel'), pill = $('#pill'), pillText = $('#pill span');
  let touched = false, openTimer = 0, openHand, FX = null;
  jewels.forEach(b => b.disabled = false);
  const isLit = b => b.getAttribute('aria-pressed') === 'true';
  const UP = 'cubic-bezier(.1,.7,.3,1)', DOWN = 'cubic-bezier(.6,0,.9,.5)';
  const HOPS = [
    [['-30%,-70%', '-16deg'], ['-8%,-16%', '6deg']],
    [['0,-100%', '0deg'], ['0,-28%', '0deg']],
    [['14%,-80%', '200deg'], ['0,-18%', '360deg']]
  ];
  function hop(i, size = 1) {
    if (still) return;
    const el = jewels[i].firstElementChild;
    el.getAnimations().forEach(a => a instanceof CSSTransition || a.cancel());
    if (i === 1) { // the middle jewel knocks the tag upwards instead of hiding behind it
      const up = Math.max(0, el.offsetHeight * ((size < 1 ? .62 : 1) + (jewels[1].matches(':hover') ? .3 : 0)) - (jewels[1].offsetTop - jewels[1].offsetHeight / 2 + el.offsetTop - pill.offsetTop - pill.offsetHeight - 10) + 5);
      pill.animate([{ transform: 'none' }, { transform: 'none', offset: .1, easing: UP }, { transform: `translateY(${-up}px)`, offset: size < 1 ? .36 : .4, easing: DOWN }, { transform: 'translateY(2px)', offset: .68, easing: 'ease-out' }, { transform: 'none' }], { duration: size < 1 ? 680 : 760 });
    }
    if (size < 1) return el.animate([
      { transform: 'none', easing: UP },
      { transform: 'translateY(-62%) scale(.96,1.05)', offset: .36, easing: DOWN },
      { transform: 'translateY(3%) scale(1.1,.88)', offset: .66, easing: UP },
      { transform: 'translateY(-12%)', offset: .82, easing: DOWN },
      { transform: 'none' }], { duration: 680 });
    const [a, b] = HOPS[i], end = i === 2 ? 'rotate(360deg)' : 'rotate(0deg)';
    el.animate([
      { transform: 'rotate(0deg)', easing: 'ease-out' },
      { transform: 'translateY(8%) rotate(0deg) scale(1.16,.82)', offset: .1, easing: UP },
      { transform: `translate(${a[0]}) rotate(${a[1]}) scale(.94,1.07)`, offset: .4, easing: DOWN },
      { transform: `translateY(4%) ${end} scale(1.14,.86)`, offset: .66, easing: UP },
      { transform: `translate(${b[0]}) rotate(${b[1]})`, offset: .81, easing: DOWN },
      { transform: end }], { duration: 760 });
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
  const atTop = () => scrollY < innerHeight * .02;
  jewels.forEach((b, i) => b.addEventListener('click', () => {
    touched = true;
    b.setAttribute('aria-pressed', 'true');
    hop(i);
    if (FX) { const r = b.getBoundingClientRect(); FX.burst(r.x + r.width / 2, r.y + r.height / 2, 14, { ink: 1, up: 120 }); }
    const n = jewels.filter(isLit).length;
    say(n + ' of 3');
    if (n < 3) return;
    clearTimeout(openTimer);
    if (still) return openHand();
    openTimer = setTimeout(() => {
      jewels.forEach((_, k) => setTimeout(() => atTop() && hop(k, .6), k * 80));
      openTimer = setTimeout(() => atTop() && openHand(true), 700);
    }, 560);
  }));
  pill.addEventListener('click', () => jewels.forEach((b, k) => isLit(b) || setTimeout(() => hop(k, .6), k * 80)));

  /* ---------- card artwork ---------- */
  const rays = (() => {
    let d = '';
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = i % 2 ? 112 : 104;
      d += `M${(165 + c * r).toFixed(1)} ${(250 + s * r).toFixed(1)}L${(165 + c * 330).toFixed(1)} ${(250 + s * 330).toFixed(1)}`;
    }
    return d;
  })();
  const frameIn = 'M76 29H254V74H301V426H254V471H76V426H29V74H76Z';
  // the label is the card's own gold, so the rays stop at its edge instead of being painted over: the gold under it stays in one piece
  const ray = clip => `<path d="${rays}" clip-path="url(#${clip})" stroke="currentColor" stroke-width="1.5"/>`;
  const label = `<g class="banner">${ray('frb')}<rect x="58" y="366" width="214" height="54" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><text x="165" y="403.5" text-anchor="middle">Coming soon</text></g>
    <g class="tag">${ray('frt')}<path d="M29 74H72V426H29Z M258 74H301V426H258Z" fill="none" stroke="currentColor" stroke-width="1.4"/><text transform="translate(61 250) rotate(-90)" text-anchor="middle">Coming soon</text><text transform="translate(269 250) rotate(90)" text-anchor="middle">Coming soon</text></g>`;
  const pips = '<use href="#crown" x="35" y="38" width="31" height="23"/><use href="#crown" x="264" y="38" width="31" height="23"/>';
  // the flat print. When WebGL is there, light.js draws the same art as real materials into the canvas on top.
  const surface = '<canvas class="surf" aria-hidden="true"></canvas>';
  const foil = '<i class="foil" aria-hidden="true"></i>'; // the gold sheet, or the glare: build() puts the picture in
  const backArt = extra => `${foil}<svg viewBox="0 0 330 500" preserveAspectRatio="none" aria-hidden="true">
    <clipPath id="fr"><path d="${frameIn}"/></clipPath>
    <clipPath id="frb"><path clip-rule="evenodd" d="${frameIn}M66 366H264a8 8 0 0 1 8 8V412a8 8 0 0 1-8 8H66a8 8 0 0 1-8-8V374a8 8 0 0 1 8-8Z"/></clipPath>
    <clipPath id="frt"><path d="M76 29H254V74H258V426H254V471H76V426H72V74H76Z"/></clipPath>
    <path d="M34 20H296A14 14 0 0 1 310 34V466A14 14 0 0 1 296 480H34A14 14 0 0 1 20 466V34A14 14 0 0 1 34 20Z" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="${frameIn}" fill="none" stroke="currentColor" stroke-width="1.4"/>
    ${extra ? '' : ray('fr')}
    <circle cx="165" cy="250" r="96" fill="none" stroke="currentColor" stroke-width="3"/>
    <use href="#crown" x="101" y="200" width="128" height="96"/>${pips}<g transform="rotate(180 165 250)">${pips}</g>${extra}</svg>${surface}`;
  const putback = '<button class="putback" type="button" aria-label="Put the card back"><svg aria-hidden="true"><use href="#cross"/></svg></button>';
  const first = GAME.shots[0];
  const ballFace = `<div class="side face">${foil}${surface}<div class="ink"><div class="art"><img src="${first.src}" width="720" height="1280" alt="${first.alt}" style="transform:translateY(${-GAME.crop * 100}%)" draggable="false">${foil}</div>
    <span class="index" aria-hidden="true"><svg><use href="#crown"/></svg></span>
    <div class="words"><div class="plate"><h3 class="name">${GAME.name}</h3><svg aria-hidden="true"><use href="#crown"/></svg></div>
    <div class="more"><p>${GAME.line}</p>
    <a class="btn" href="${GAME.test}" draggable="false">Join the playtest</a><button class="btn ghost" type="button" data-about aria-haspopup="dialog">About the game</button></div></div>${putback}</div>
    <button class="open" type="button" aria-label="${GAME.name}. Open the card."></button><i class="shade"></i></div>`;
  const soonFace = `<div class="side face soon">${foil}${surface}<div class="ink"><svg class="pipc" aria-hidden="true"><use href="#crown"/></svg>${putback}
    <svg class="big" aria-hidden="true"><use href="#crown-line"/></svg>
    <div><h3 class="name">Coming soon</h3><p>A new game goes here when it is ready to play.</p></div></div><i class="shade"></i></div>`;

  // the full game view
  $('#ab-title').textContent = GAME.name; $('#ab-text').textContent = GAME.about; $('#ab-test').href = GAME.test; $('#ab-page').href = GAME.page;
  $('#ab-shots').setAttribute('aria-label', 'Pictures of ' + GAME.name);
  $('#ab-shots').innerHTML = GAME.shots.map((s, i) => `<figure${i ? ' data-in' : ''}><img data-src="${s.src}" width="720" height="1280" alt="${s.alt}"><figcaption${i ? '' : ' data-in'}>${s.world}</figcaption></figure>`).join('');
  const loadShots = () => $$('#ab-shots img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); // only once the page is in use
  function loadJewels() {
    GAME.jewels.forEach((j, i) => { root.style.setProperty(`--j${i + 1}`, `url("${new URL(GAME.shots[j.shot].src, document.baseURI)}")`); root.style.setProperty(`--at${i + 1}`, j.at); });
  }
  // a longer name than the space allows gets smaller letters
  function fit(el, room) { el.style.fontSize = ''; const w = el.offsetWidth; if (w > room) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * room / w + 'px'; }

  // on a narrow card (phone lying down, smallest phones) the small crown on the name plate gives its room to the name
  function fitName() {
    const el = cards[BD].el, nm = $('.name', cards[BD].face), slim = el.offsetWidth < 280;
    el.classList.toggle('slim', slim); fit(nm, nm.parentElement.clientWidth - (slim ? 0 : 48));
  }

  /* ---------- the hand ---------- */
  const N = 3, BD = 1; // one game in front, an empty slot either side
  const ORDER = [0, 2, 1]; // card -> place in the deal
  const KEYS = ['x', 'y', 'r', 's', 'rx', 'ry', 'sh'];
  const rank = i => i === BD ? 10 : i + 1;
  let cards = [], pos = BD, picked = -1, hover = -1, ptr = null, drag = null, moved = false, live = false, G = {}, L = {}, U = innerHeight, lastW = 0, bow = 0;
  const room = { x: 0, y: 0 }; // where the pointer is, eased: it carries the light's one room a little, the same for every card
  const tip = { x: 0, y: 0, on: false }; // how the phone is tilted away from how it was held, -1 to 1, eased. x: right edge away, y: top edge away

  // where each name stands on its card, from the card's corner (for the foil in the letters)
  const nameSpots = c => c.names.forEach(n => { n.x = n.y = 0; n.at = n.size = ''; for (let e = n.el; e && e !== c.face; e = e.offsetParent) { n.x += e.offsetLeft; n.y += e.offsetTop; } });
  // the corner tab of the game card is foil as well: the picture is cut away there, so the gold of the frame shows through
  const tabHole = () => { if (!FOILED) return; const f = cards[BD].face, art = $('.art', f), ix = $('.index', f), x = ix.offsetLeft + ix.offsetWidth, y = ix.offsetTop + ix.offsetHeight; art.style.clipPath = `path("M${x} 0H${art.offsetWidth}V${art.offsetHeight}H0V${y}H${x - 14}A14 14 0 0 0 ${x} ${y - 14}Z")`; };
  function measure() {
    fitName(); cards.forEach(nameSpots); tabHole();
    const W = stage.clientWidth, H = stage.clientHeight, w = wide.matches, cw = cards[0].el.offsetWidth, ch = cards[0].el.offsetHeight;
    if (W !== lastW) { U = innerHeight; lastW = W; track.style.height = T.end * U + H + 'px'; }
    if (w) {
      const s = Math.min(.9, H * .595 / ch), u = Math.min(cw * s, W / 4.2);
      G = { W, H, cw, ch, s, s2: s * .9, near: u * .96, far: u * 1.8, slide: u * .98, turn: 9, drop: ch * s * .07, y: H * .575, lift: 22, pickY: Math.max(ch / 2 + 50, H * .52), push: 70, unit: u };
    } else if (phone.matches) {
      // the card takes the room between the title and "Pick a card", less the dots. Neighbours show a narrow edge, or stand whole where there is width
      const top = $('.fresh').offsetTop + $('.fresh').offsetHeight, foot = $('#hint').offsetTop, from = Math.max(top, 64); // never above the bar, where the title sits when the phone lies down
      const s = Math.min(.9, W * .7 / cw, (foot - from - 36 - 2 * clamp(H * .025, 6, 24)) / ch), y = (from + foot - 36) / 2, nw = cw * s * .9;
      const near = Math.min(W / 2 + nw / 2 - clamp(W * .055, 16, 24), (cw * s + nw) / 2 + 40);
      G = { W, H, cw, ch, s, s2: s * .9, near, far: W / 2 + nw / 2 + 60, slide: near, turn: 3, tip: 3, drop: ch * s * .02, y, lift: 14, pickY: Math.max(ch / 2 + 8, H * .51), push: 60, unit: Math.min(near * .75, W * .48), dots: (y + ch * s / 2 + foot) / 2 };
    } else {
      const s = Math.min(.86, H * .52 / ch, W * .7 / cw);
      G = { W, H, cw, ch, s, s2: s * .87, near: W * .222, far: W * .7, slide: W * .52, turn: 8, drop: ch * s * .04, y: H * .53, lift: 14, pickY: H * .51, push: 60, unit: W * .42 };
    }
    hand.style.setProperty('--dots', (G.dots || 0) + 'px');
    hand.style.setProperty('--floor', G.y + G.ch * G.s / 2 - H * .055 + 'px');
    G.wordsH = cards[BD].words.offsetHeight;
    G.u = G.ch * G.s; // the light's measure: a card in the hand
    hand.style.setProperty('--fw', Math.round(FOIL.w * G.u) + 'px'); hand.style.setProperty('--fh', Math.round(FOIL.h * G.u) + 'px');
    // the crown: where it starts, where it stands to deal, and how large it must be to fill the screen
    let x = 0, y = 0, e = mark; while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    const ks = Math.min(W * .84 / 48, H * (w ? .4 : .34) / 36), base = H * (w ? .945 : .92), full = Math.max(H / 9.4, W / 25);
    const peak = base - 26 * ks, ha = Math.min((peak - H * (w ? .1 : .13)) * .86, ch * .66) / ch;
    L = {
      logo: { s: mark.offsetWidth / 48, x: x + mark.offsetWidth / 2, y: y + mark.offsetHeight / 2 },
      deal: { s: ks, x: W / 2, y: base - 17 * ks }, base, peak, full, fullY: H / 2 - 10.4 * full,
      apex: ha, seed: Math.min(ha * .74, ks * 24 / cw)
    };
    gems.forEach(g => g.style.width = g.style.height = 7 * L.logo.s + 'px');
  }

  // Where card i rests in the hand, given the drag position.
  function rest(i, t, at = pos) {
    const f = at - BD, m = Math.abs(f), side = i - BD;
    t.rx = t.ry = t.sh = 0;
    if (!side) { t.x = -f * G.slide; t.y = G.y + m * G.drop; t.r = -f * (G.tip || 8); t.s = lerp(G.s, G.s2, Math.min(1, m)); }
    else {
      const g = f * side, a = clamp(g), b = Math.max(0, -g);
      t.x = side * (G.near * (1 - a) + (G.far - G.near) * b); t.y = G.y + G.drop * (1 - a + b * 1.4);
      t.r = side * (G.turn * (1 - a) + 5 * b); t.s = lerp(G.s2, G.s, a);
    }
    return t;
  }
  function sway(t, i, k) { const a = performance.now() / 1000; t.ry += Math.sin(a * .72 + i * .9) * 7 * k; t.rx += Math.sin(a * .51 + i * 1.3 + 1) * 4 * k; }
  function aim(c, i) {
    const t = rest(i, c.t);
    if (picked === i) {
      Object.assign(t, { x: 0, y: G.pickY, r: 0, s: 1 });
      if (ptr) { t.ry = clamp((ptr.x - G.W / 2) / 300, -1, 1) * 9; t.rx = clamp(-(ptr.y - G.pickY) / 320, -1, 1) * 7; }
      if (tip.on) { t.ry += tip.x * TIP.open[0]; t.rx += tip.y * TIP.open[1]; } // a little: the buttons stay under the finger
      return; // no breathing here: an open card holds still, so its buttons do not drift under a finger
    }
    if (picked >= 0) { const d = i < picked ? -1 : 1; t.x += d * G.push; t.y += 40; t.r += d * 5; t.sh = .72; return; }
    if (bow) { t.y = G.H + G.ch * c.t.s * (i === BD ? .1 : .16); t.x *= .8; t.rx = -14; return; } // the hand bows
    if (!ptr && !drag) sway(t, i, 1);
    if (hover === i) { const a = t.r * Math.PI / 180; t.x += Math.sin(a) * G.lift; t.y -= Math.cos(a) * G.lift; t.s *= 1.03; }
    else if (hover >= 0) t.x += (i < hover ? -1 : 1) * 16;
    if (ptr) { // the card leans toward the pointer
      const dx = ptr.x - G.W / 2 - c.p.x, dy = ptr.y - c.p.y, R = wide.matches ? 330 : 240, fall = Math.exp(-(dx * dx + dy * dy) / (2 * R * R));
      t.ry = clamp(dx / 170, -1, 1) * 17 * fall; t.rx = clamp(-dy / 230, -1, 1) * 12 * fall;
    }
    if (drag && drag.on) t.ry += clamp(drag.v * 9, -16, 16);
    if (tip.on) { t.ry += tip.x * TIP.hand[0]; t.rx += tip.y * TIP.hand[1]; }
  }

  // Card i during the hand-over: out of the crown, a moment in the air, down into the hand.
  function flight(c, i, t) {
    const o = ORDER[i], side = i - BD, a = seg(t, T.rise[o]), b = seg(t, T.settle[o]), p = c.t, K = L.deal;
    rest(i, p);
    const e = out(a), seed = L.seed, ap = L.apex, ch = G.ch;
    const r0 = side * (wide.matches ? 13 : 10), tilt = Math.abs(Math.sin(r0 * Math.PI / 180)) * G.cw * ap / 2;
    const s = lerp(seed, ap * (side ? .92 : 1), e), x = side * G.cw * ap * (wide.matches ? .78 : .5) * e * e * e;
    const y0 = L.base - 11 * K.s + ch * seed / 2, y1 = L.peak - 14 - tilt - ch * ap * (side ? .46 : .5) - (side ? 0 : 12);
    const g = io(b), h = over(b);
    p.x = lerp(x, p.x, h); p.r = lerp(r0 * e, p.r, h); p.s = geo(s, p.s, g); p.y = lerp(lerp(y0, y1, e), p.y, g);
    p.rx = -26 * a * (1 - a) * 4 * (1 - b) + 10 * Math.sin(b * Math.PI); p.ry = 0;
    c.turn = side ? 180 * io(c.flip01) : lerp(0, 180, io(seg(a, [.3, .92])));
    c.lift = b; c.seen = a > 0;
    // light for the deal: the lean would only show the dark floor, so most of it is taken back, and the card is swept past the lamps
    c.lx = -p.rx * .8 + 5 * (1 - b) * a; c.ly = (1 - io(b)) * (side ? lerp(side * 17, side * -7, a) : 0);
  }
  function drawCard(c, i) {
    const p = c.p, st = c.el.style;
    st.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) rotate(${p.r.toFixed(3)}deg) scale(${p.s.toFixed(4)})`;
    st.opacity = c.seen ? '' : 0; // still there for the keyboard
    c.tilt.style.transform = `rotateX(${p.rx.toFixed(2)}deg) rotateY(${(p.ry + c.spin).toFixed(2)}deg)`;
    c.flip.style.transform = `rotateY(${c.turn.toFixed(1)}deg)`;
    if (c.words) c.words.style.transform = `translateY(${((1 - c.plate) * (G.wordsH - 86)).toFixed(1)}px)`;
    c.shadow.style.opacity = (c.lift * Math.abs(Math.cos((c.spin + p.ry + c.turn) * Math.PI / 180))).toFixed(2);
    const far = Math.cos((p.ry + c.spin + c.turn) * Math.PI / 180) < 0; if (far !== c.far) { c.far = far; c.sides[0].style.opacity = far ? 0 : ''; c.sides[1].style.opacity = far ? '' : 0; } // Safari's engine shows the far side through; still there for the keyboard
    c.shades.forEach(s => s.style.opacity = p.sh.toFixed(3));
  }
  // turning over and the name plate sliding up: plain eased time, so the light always knows the exact angle
  function turning(c, i, dt) {
    const up = picked === i ? 1 : 0; let busy = false;
    if (i !== BD) { const d = up - c.flip01; if (d) { c.flip01 = clamp(c.flip01 + Math.sign(d) * Math.min(Math.abs(d), dt / .52)); busy = true; } c.turn = 180 * io(c.flip01); }
    else { const d = up - c.plate; if (Math.abs(d) > .001) { c.plate += d * (1 - Math.exp(-dt / .11)); busy = true; } else c.plate = up; }
    return busy;
  }

  /* ---------- how much this device can afford ----------
     0 low: the light is drawn ahead at a few angles and blended (bake), no floating dust, small shadows. 1 middle: the card light at lower resolution, only on
     the settled hand, less dust. 2 high: everything. Start at 0; a device whose first frames all arrive on time goes
     straight to its best tier, during the opening. Step down within half a second of late frames. A tier that failed
     twice rests, 15 s at first and then twice as long each time, in case it was another program. Nothing is stored. */
  const hints = () => {
    const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    return (navigator.connection || {}).saveData || cores <= 2 || mem <= 2 ? 0 : cores <= 4 && mem <= 4 ? 1 : 2;
  };
  let tier = 0, cap = hints(), probed = false, moved1 = 0, building = false, strikes = [0, 0, 0], best = cap, pause = 15000, heal = 0;
  root.dataset.tier = 0;
  const atRest = () => performance.now() - moved1 > 300 && !(drag && drag.on) && !auto && !busyAbout;
  const moving = () => performance.now() - moved1 < 250 || !!(drag && drag.on) || !!auto || busyAbout || document.hidden;
  ['scroll', 'wheel', 'touchstart', 'touchmove'].forEach(n => addEventListener(n, () => { moved1 = performance.now(); }, { passive: true }));
  // a software renderer draws the light on the processor: never use it there
  function probe() {
    if (probed) return; probed = true; look(); best = Math.min(best, cap);
  }
  function look() {
    const gl2 = o => document.createElement('canvas').getContext('webgl2', o);
    let gl = gl2({ failIfMajorPerformanceCaveat: true });
    if (!gl) { if (gl2()) cap = 0; return; }
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) cap = 0;
    const lose = gl.getExtension('WEBGL_lose_context'); lose && lose.loseContext();
  }
  // the meter: frame times, only while something is being drawn, against the screen's own refresh rate
  let beatRaf = 0, beatLast = 0, beatEnd = 0, fastest = 33.4, recent = [], last = [], lates = 0, seen = 0, late = 0, since = 0, settle = 0;
  function beat(now) {
    const d = now - beatLast;
    if (beatLast && d < 1000 && !document.hidden) judge(d, now);
    beatLast = now;
    beatRaf = now < beatEnd && !document.hidden ? requestAnimationFrame(beat) : (beatLast = 0);
  }
  function watch(ms = 300) { if (!MOTION) return; beatEnd = Math.max(beatEnd, performance.now() + ms); if (!beatRaf) { beatLast = 0; beatRaf = requestAnimationFrame(beat); } }
  function judge(d, now) {
    recent.push(d); if (recent.length === 30) { fastest = Math.max(6, Math.min(fastest, recent.sort((a, b) => a - b)[7])); recent = []; }
    if (now < settle || building && !moving()) return; // our own building, done while nobody is looking for movement
    const bad = d > Math.max(22, fastest * 1.6);
    last.push(bad); lates += bad; if (last.length > 90) lates -= last.shift();
    if (!seen) since = now; seen++; if (bad) late++;
    // 8 of the last 90 frames late. Counted, not timed: a few long stalls while something is painted for the first time
    // are not the same as a slow device
    if (lates >= 8) { if (tier) setTier(tier - 1, true); last = []; lates = seen = late = 0; return; }
    const fresh = !tier && !strikes[1] && !strikes[2];
    if (seen < 45 || now - since < (fresh ? 500 : 900)) return;
    if (late / seen < .04 && fastest <= 18 && tier < cap && atRest()) { probe(); if (tier < cap) setTier(fresh ? cap : tier + 1); }
    seen = late = 0;
  }
  function setTier(n, down) {
    // one more try: the first scroll of a visit stalls while the browser prepares each effect, even on a fast computer
    if (down && ++strikes[tier] > 1) {
      cap = n; if (!heal) { heal = setTimeout(() => { heal = 0; cap = best; strikes = [0, 1, 1]; prove(); }, pause); pause *= 2; }
    }
    tier = n; if (down) setTimeout(prove, 2500);
    root.dataset.tier = n; settle = performance.now() + 500;
    FX && FX.level();
    if (!n) {
      if (pics && !still) { keep(pics); if (pics.whole) root.classList.add('whole'); setTimeout(dropLight, 500); } // drawn before: straight back to them
      else if (glow && !still) { const g = glow; glow = null; building = true; bake(g, ++glowTry); } // the light is there: keep pictures of it
      else setTimeout(dropLight, 500);
    }
    else if (!glow) wantLight();
    else { glow.size(n > 1 ? 1 : .6); cards.forEach(c => c.key = ''); wake(); }
  }
  // with nothing else going on, look at a second of frames now and then, until the tier is as high as it will go
  function prove(left = 8) { if (tier >= cap || !left) return; if (atRest() && !document.hidden) watch(1100); setTimeout(prove, 1600, left - 1); }

  /* ---------- light on the cards (light.js), when the device can ---------- */
  let glow = null, glowTry = 0, skip = 0, wanted = 0;
  function dropLight() { if (tier || still) return; glowTry++; building = false; if (glow) glow.free(); glow = null; }
  // building it is heavy work: only once the visitor has been still for a moment
  function wantLight() {
    if (FOILED) return;
    clearTimeout(wanted);
    wanted = setTimeout(() => { if (!still && !tier) return; if (atRest()) loadLight(); else wantLight(); }, 200);
  }
  // the tilt the light goes by (c.rx, c.ry): mostly one lean for the whole hand, the average as seen from the stage, plus
  // a little of each card's own, so the lights stay where they are from card to card while each one breathes and leans.
  // A card on its own (picked, dragged, spun, being dealt: c.solo) goes by its own tilt, and fades back
  const OWN = .15;
  function oneRoom() {
    let x = 0, y = 0, n = 0;
    cards.forEach(c => {
      const a = c.p.r * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), w = 1 - c.solo;
      c.cs = cs; c.sn = sn; c.tx = cs * c.p.ry + sn * c.p.rx; c.ty = sn * c.p.ry - cs * c.p.rx;
      x += c.tx * w; y += c.ty * w; n += w;
    });
    cards.forEach(c => {
      const own = c.solo + (1 - c.solo) * OWN, tx = n ? lerp(x / n, c.tx, own) : c.tx, ty = n ? lerp(y / n, c.ty, own) : c.ty;
      c.rx = c.sn * tx - c.cs * ty; c.ry = c.cs * tx + c.sn * ty;
    });
  }
  // the picture light. Where on the sheet a card looks: its place on the stage, plus how far its lean and the pointer
  // carry the reflection. The sheet stays put on the stage, so it is moved back by that much inside the card, and turned
  // and sized against the card. Near the edge of the sheet the reflection slows down, it never runs out
  const hem = (v, L) => { const a = L * .7, m = Math.abs(v); return m < a ? v : Math.sign(v) * (a + (L - a) * Math.tanh((m - a) / (L - a))); };
  function foilMove(x, y, r, s, nx, ny, u, mx, my) { // x, y: card centre from the middle of the stage. nx, ny: which way the face looks, in the card's own frame
    const a = r * D2R, cs = Math.cos(a), sn = Math.sin(a);
    const X = hem(x + u * (FOIL.lean * (cs * nx - sn * ny) + FOIL.shift[0] * mx), u * (FOIL.w / 2 - .55)), Y = hem(y + u * (FOIL.lean * (sn * nx + cs * ny) + FOIL.shift[1] * my), u * (FOIL.h / 2 - .8));
    return [-(cs * X + sn * Y) / s, (sn * X - cs * Y) / s];
  }
  const foilPut = (tx, ty, r, s) => `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) rotate(${(-r).toFixed(2)}deg) scale(${(1 / s).toFixed(4)})`;
  // the names are letters cut out of the same sheet (background-clip in home.css): put the sheet where it lies under them.
  // Whole pixels, and only when they change, since this is the one part the browser has to paint again
  function foilNames(c, tx, ty, s, u) {
    const w = Math.round(FOIL.w * u) / s, h = Math.round(FOIL.h * u) / s, down = c.words ? (1 - c.plate) * (G.wordsH - 86) : 0;
    c.names.forEach(n => {
      const at = `${Math.round(G.cw / 2 + tx - w / 2 - n.x)}px ${Math.round(G.ch / 2 + ty - h / 2 - n.y - down)}px`, size = `${Math.round(w)}px ${Math.round(h)}px`;
      if (at !== n.at) n.el.style.backgroundPosition = n.at = at; if (size !== n.size) n.el.style.backgroundSize = n.size = size;
    });
  }
  function foilShine() {
    cards.forEach(c => {
      if (!c.seen) return;
      const p = c.p, total = p.ry + c.spin + c.turn, front = Math.cos(total * D2R) < 0, side = front ? 1 : 0;
      if (c.front !== front) { c.front = front; c.foils[side].forEach(f => f.style.visibility = ''); c.foils[1 - side].forEach(f => f.style.visibility = 'hidden'); c.key = ''; } // the far side is not drawn
      // the same angles the calculated light goes by (see glow.draw below)
      const rx = (c.rx + c.lx) * D2R, ry = (total - p.ry + c.ry + (front ? 180 : 0) + c.ly) * D2R;
      const [tx, ty] = foilMove(p.x, p.y - G.H / 2, p.r, p.s, Math.sin(ry), -Math.sin(rx) * Math.cos(ry), G.u, room.x, room.y);
      // every change of a style is work for the browser, and this page has a long stylesheet: a sheet is only put again
      // once it would move by more than half a pixel, which a soft reflection does not show. A breathing hand then needs it less than once a frame
      const w = c.was; if (c.key && Math.abs(tx - w[0]) + Math.abs(ty - w[1]) < .6 && Math.abs(p.r - w[2]) < .06 && Math.abs(p.s - w[3]) < .0015 * p.s) return;
      c.key = 'put'; c.was = [tx, ty, p.r, p.s];
      const t = foilPut(tx, ty, p.r, p.s); c.foils[side].forEach(f => f.style.transform = t);
      if (front) foilNames(c, tx, ty, p.s, G.u);
    });
  }
  // reduced motion: every card where it lies in the row, all turned the same way (as stillLight does)
  const foilStill = () => {
    const u = G.ch, mid = root.clientWidth / 2;
    hand.style.setProperty('--fw', Math.round(FOIL.w * u) + 'px'); hand.style.setProperty('--fh', Math.round(FOIL.h * u) + 'px');
    cards.forEach(c => { const b = c.el.getBoundingClientRect(), [tx, ty] = foilMove(clamp(b.left + b.width / 2 - mid, -1.2 * u, 1.2 * u), 0, 0, 1, Math.sin(-10 * D2R), -Math.sin(2 * D2R), u, 0, 0), t = foilPut(tx, ty, 0, 1); c.foils[1].forEach(f => f.style.transform = t); nameSpots(c); c.plate = 1; foilNames(c, tx, ty, 1, u); }); tabHole();
  };
  function shine(force) {
    oneRoom();
    if (FOILED) return foilShine();
    if (!tier || baked && !glow) return blend(force);
    if (!glow) return;
    if (tier < 2 && !live) return root.classList.remove('lit'); // the middle tier lights only the settled hand
    const quick = cards.some((c, i) => c.spin || Math.abs(c.v.ry) + Math.abs(c.v.rx) > 30 || (picked === i ? 1 : 0) !== (i === BD ? c.plate : c.flip01));
    if (!force && !quick && (tier < 2 || !wide.matches) && calm() && (skip ^= 1)) return; // half rate on lesser machines, only while the hand just breathes
    cards.forEach((c, i) => {
      if (!c.seen || (MOTION && c.p.y * 1 > G.H + G.ch)) return;
      const p = c.p, total = p.ry + c.spin + c.turn, front = Math.cos(total * Math.PI / 180) < 0, kind = front ? (i === BD ? 'ball' : 'soon') : (i === BD ? 'back' : 'slot');
      const key = [front, p.r.toFixed(2), p.rx.toFixed(2), total.toFixed(2), p.x.toFixed(1), p.y.toFixed(1), p.s.toFixed(3), c.plate.toFixed(3), c.rx.toFixed(2), c.ry.toFixed(2), room.x.toFixed(3), room.y.toFixed(3)].join();
      if (key === c.key && !force) return; c.key = key;
      glow.draw(c.surf[front ? 1 : 0], kind, { r: p.r, rx: c.rx + c.lx, ry: total - p.ry + c.ry + (front ? 180 : 0) + c.ly, face: Math.abs(Math.cos(total * Math.PI / 180) * Math.cos(p.rx * Math.PI / 180)), x: p.x, y: p.y - G.H / 2, s: p.s, unit: G.u, mx: room.x, my: room.y, plate: c.plate, seed: i * .31 + .1 });
    });
    root.classList.add('lit');
  }
  // low tier: the real light, drawn ahead at seven leans of the card, in strips, while the page is still. After that a
  // moving card only blends two of those pictures, which any machine can do. Each card is drawn for its own place in the
  // hand, so the three show one room
  const REACH = 16, LEANS = [0, -10, 10, -16, 16, -5, 5]; // wide steps first, so the shine moves early and gets finer
  // which card each picture is of. The other two faces are only ever looked at straight on, so one lean does
  const SHOTS = { ball: BD, slot0: 0, slot2: 2, back: BD, soon: BD }, LEANING = ['ball', 'slot0', 'slot2'];
  const shotName = (i, front) => front ? (i === BD ? 'ball' : 'soon') : (i === BD ? 'back' : 'slot' + i);
  // where on the stage each picture is drawn for: asked of the layout itself, so a new layout needs nothing here. A change
  // of layout or card size only has to throw the pictures away and draw them again (the resize handler does)
  function shotPlace(name) {
    if (name === 'soon') return { r: 0, x: 0, y: G.pickY - G.H / 2, s: 1 }; // a coming-soon face is read when the card is picked
    const t = rest(SHOTS[name], {}, BD); // the hand as it settles
    return { r: t.r, x: t.x, y: t.y - G.H / 2, s: t.s };
  }
  let baked = null, pics = null; // in use now; the finished set, kept for the next time
  const keep = set => {
    // fresh canvases: these have see-through corners, the live light's are opaque
    if (!!set !== !!baked) cards.forEach(c => { c.surf = c.surf.map(old => { const s = old.cloneNode(); s.removeAttribute('style'); old.replaceWith(s); return s; }); $('.ink', c.face).style.visibility = ''; });
    baked = set; root.classList.toggle('baked', !!set); root.classList.remove('whole'); root.classList.toggle('lit', !!set); cards.forEach(c => c.key = ''); wake(); };
  async function bake(g, run) {
    const SHARP = 1, STRIPS = 20, set = {};
    for (const name in SHOTS) set[name] = [];
    const one = async (name, lean) => {
      const to = document.createElement('canvas'), i = SHOTS[name], at = shotPlace(name), kind = name.startsWith('slot') ? 'slot' : name;
      for (let k = 0; k < STRIPS; k++) {
        while (moving()) await wait(120);
        if (run !== glowTry) return false;
        g.draw(to, kind, { ...at, rx: 0, ry: lean, unit: G.u, plate: 0, face: 1, seed: i * .31 + .1, band: [k / STRIPS, (k + 1) / STRIPS] });
        await new Promise(requestAnimationFrame);
      }
      // the round corners and the dark rim go into the picture once, so the browser need not cut them out of a moving card
      const cut = document.createElement('canvas'), pen = cut.getContext('2d'), W = cut.width = Math.round(G.cw * SHARP), H = cut.height = Math.round(G.ch * SHARP), q = SHARP, r = 20 * q;
      pen.beginPath(); pen.moveTo(r, 0); pen.arcTo(W, 0, W, H, r); pen.arcTo(W, H, 0, H, r); pen.arcTo(0, H, 0, 0, r); pen.arcTo(0, 0, W, 0, r); pen.closePath();
      pen.save(); pen.clip(); pen.imageSmoothingQuality = 'high'; pen.drawImage(to, 0, 0, W, H); pen.strokeStyle = '#0D0D0C'; pen.lineWidth = 3 * q; pen.stroke(); pen.restore();
      set[name].push([lean, cut]); set[name].sort((a, b) => a[0] - b[0]); set[name].x = at.x; return true;
    };
    for (const name in SHOTS) if (!await one(name, 0)) return g.free();
    if (!tier) keep(set); // shining from here on, moving as soon as the other leans are there
    for (const lean of LEANS.slice(1)) for (const name of LEANING) if (!await one(name, lean)) return g.free();
    g.free(); building = false; set.whole = true; pics = set; root.classList.add('whole'); wake();
  }
  function blend(force) {
    root.classList.toggle('lit', !!baked);
    if (!baked) return;
    cards.forEach((c, i) => {
      if (!c.seen) return;
      const p = c.p, total = p.ry + c.spin + c.turn, front = Math.cos(total * Math.PI / 180) < 0, name = shotName(i, front);
      if (c.front !== front || !c.key) { c.front = front; c.surf[front ? 1 : 0].style.visibility = ''; c.surf[front ? 0 : 1].style.visibility = 'hidden'; $('.ink', c.face).style.visibility = front ? '' : 'hidden'; } // the far side is not painted
      // which two pictures, and how much of each. Away from where it was drawn, and as the pointer carries the room,
      // a card shows what a lean would. Beyond the last lean the shine slows down, it never stops
      const all = baked[name], { move, shift } = CardLight.lean, away = (p.x - all.x) / G.u * move + room.x * shift;
      const v = REACH * Math.tanh((c.ry * 1.1 + c.rx * .8 + c.ly + c.spin + away) / REACH);
      let n = 0; while (n < all.length - 2 && v > all[n + 1][0]) n++;
      const next = all[n + 1], mix = next ? Math.round(clamp((v - all[n][0]) / (next[0] - all[n][0])) * 50) / 50 : 0;
      const key = name + n + ' ' + mix + ' ' + all.length; if (key === c.key) return; c.key = key;
      const to = c.surf[front ? 1 : 0], first = all[n][1], pen = to.pen || (to.pen = to.getContext('2d'));
      if (to.width !== first.width || to.height !== first.height) { to.width = first.width; to.height = first.height; }
      pen.globalAlpha = 1; pen.clearRect(0, 0, to.width, to.height); pen.drawImage(first, 0, 0);
      if (mix) { pen.globalAlpha = mix; pen.drawImage(next[1], 0, 0); pen.globalAlpha = 1; }
    });
  }
  // no better tier in reach: at once when there is no graphics card, else after a few seconds without a step up
  function wantBake(tries = 12) {
    if (FOILED || tier || baked || still) return;
    if (!atRest() || building) return void setTimeout(wantBake, 300, tries);
    probe();
    if (cap && tries) return void setTimeout(wantBake, 400, tries - 1);
    loadLight(true);
  }
  async function loadLight(once) { // after the page is up and usable; anything missing leaves the flat print
    if (FOILED) return;
    const run = ++glowTry, old = glow; if (!baked) root.classList.remove('lit'); glow = null; if (old) old.free();
    try {
      probe();
      if (!window.WebGL2RenderingContext || !(still || once || tier)) return;
      building = true;
      if (!window.CardLight) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/light.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
      const soon = $('h3', cards[0].face), ink = $('.ink', cards[0].face), img = $('.art img', cards[BD].face), wd = cards[BD].words; await img.decode();
      let y = 0; for (let e = soon; e && e !== ink; e = e.offsetParent) y += e.offsetTop;
      const g = await CardLight.create({
        // drawn larger than shown on ordinary screens and shrunk by the browser: thin lines on a leaning card stay whole
        cw: G.cw, ch: G.ch, k: wide.matches ? (once ? 1.5 : 2) : clamp(devicePixelRatio || 1, 1.25, 1.5), small: !wide.matches, tags: !phone.matches && matchMedia('(max-width:1000px)').matches, big: wide.matches, img, title: GAME.name, slim: cards[BD].el.classList.contains('slim'), crop: GAME.crop, moving: () => { if (run !== glowTry) throw 'superseded'; return !still && moving(); },
        name: parseFloat(getComputedStyle($('.name', cards[BD].face)).fontSize), words: wd.offsetHeight, soon: { y, h: soon.offsetHeight }, maps: old && old.small === !wide.matches ? old.maps : null,
        lost: () => { root.classList.remove('lit'); glow = null; }
      });
      if (run !== glowTry) { g && g.free(); return; }
      if (!g) return void (building = false); g.small = !wide.matches;
      if (once) return bake(g, run);
      if (still) { glow = g; stillLight(); root.classList.add('lit'); }
      else {
        g.size(tier > 1 ? 1 : .6);
        // the first draw of each face is the slow one: get it over with now, not during a scroll
        for (const [i, c] of cards.entries()) for (const front of [0, 1]) { g.draw(c.surf[front], front ? (i === BD ? 'ball' : 'soon') : (i === BD ? 'back' : 'slot'), { r: 0, rx: 0, ry: 0, x: 0, y: 0, s: 1, unit: G.u, plate: 0, seed: i * .31 + .1 }); await new Promise(requestAnimationFrame); }
        if (run !== glowTry) return g.free();
        if (baked) keep(null); glow = g; cards.forEach(c => c.key = ''); shine(true); wake();
      }
      building = false; settle = performance.now() + 500;
    } catch (e) { if (run === glowTry) { console.warn('card light off:', e); root.classList.remove('lit'); glow = null; building = false; } }
  }
  // the still picture: every card where it lies in the row, all turned the same way so that the names catch a light
  const stillLight = () => {
    const mid = document.documentElement.clientWidth / 2;
    cards.forEach((c, i) => { const b = c.el.getBoundingClientRect(); glow.draw(c.surf[1], i === BD ? 'ball' : 'soon', { r: 0, rx: 2, ry: -10, x: clamp(b.left + b.width / 2 - mid, -1.2 * G.ch, 1.2 * G.ch), y: 0, s: 1, unit: G.ch, plate: 1, face: 1, seed: i * .31 + .1 }); });
  };

  function springs(dt) {
    let busy = !!(drag && drag.on);
    mark3();
    if (drag) drag.v *= Math.pow(.002, dt);
    cards.forEach((c, i) => {
      aim(c, i); c.lift = c.seen = 1; c.lx = c.ly = 0; if (i === BD) c.turn = 180; if (turning(c, i, dt)) busy = true;
      const dragging = drag && drag.on, k = dragging ? 420 : 175, z = dragging ? 1 : .86, n = Math.max(1, Math.round(dt * 240)), h = dt / n;
      for (const key of KEYS) {
        const lean = key === 'rx' || key === 'ry', kk = lean ? 92 : key === 'sh' ? 110 : k, cc = 2 * (lean ? .46 : key === 'sh' ? 1 : z) * Math.sqrt(kk); // the lean is the soft one
        for (let j = 0; j < n; j++) { c.v[key] += (kk * (c.t[key] - c.p[key]) - cc * c.v[key]) * h; c.p[key] += c.v[key] * h; }
        const e = key === 's' || key === 'sh' ? .0005 : .02;
        if (Math.abs(c.v[key]) > e * 8 || Math.abs(c.t[key] - c.p[key]) > e) busy = true; else { c.p[key] = c.t[key]; c.v[key] = 0; }
      }
      if (c.spin) { // a hard flick
        const dir = Math.sign(c.spinTo); c.spin += (c.spinTo - c.spin) * (1 - Math.exp(-dt * 4.2)) + dir * dt * 14;
        if ((c.spinTo - c.spin) * dir <= 0) c.spin = 0; else busy = true;
      }
      const alone = picked === i || (drag && drag.on && drag.card === i) || c.spin || bow ? 1 : 0; // see oneRoom
      c.solo += (alone - c.solo) * (1 - Math.exp(-dt / .2)); if (Math.abs(alone - c.solo) > .01) busy = true; else c.solo = alone;
      drawCard(c, i);
    });
    return busy;
  }

  // phones: three dots under the hand say there are more cards, and which one is in front
  const dots = document.createElement('div'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true'); // the cards themselves serve keys and screen readers
  dots.innerHTML = '<button type="button" tabindex="-1"><i></i></button>'.repeat(N);
  [...dots.children].forEach((b, i) => b.addEventListener('click', () => { if (!live || picked >= 0) return; pos = i; hover = -1; wake(); }));
  const mark3 = () => { const at = clamp(Math.round(pos), 0, N - 1); [...dots.children].forEach((b, i) => b.classList.toggle('on', i === at)); };

  function build() {
    hand.textContent = ''; picked = hover = -1; stage.classList.remove('picked'); pos = BD;
    cards = Array.from({ length: N }, (_, i) => {
      const el = document.createElement('div'), game = i === BD;
      el.className = 'card' + (game ? ' bd' : '');
      el.innerHTML = `<div class="shadow"></div><div class="tilt"><div class="flip">${game
        ? `<div class="side back" aria-hidden="true">${backArt('')}</div>${ballFace}`
        : `<button class="side back" type="button" aria-label="Coming soon. Turn the card over.">${backArt(label)}<i class="shade"></i></button>${soonFace}`}</div></div>`;
      el.style.zIndex = rank(i); hand.append(el);
      const c = { el, tilt: $('.tilt', el), flip: $('.flip', el), shadow: $('.shadow', el), back: $(game ? '.open' : '.back', el), face: $('.face', el), shades: $$('.shade', el), p: {}, v: {}, t: {}, off: {}, words: $('.words', el), surf: $$('.surf', el), sides: $$('.side', el), spin: 0, turn: 0, flip01: 0, plate: 0, lift: 0, lx: 0, ly: 0, solo: 1, rx: 0, ry: 0, was: [0, 0, 0, 1] };
      KEYS.forEach(k => { c.p[k] = c.v[k] = c.off[k] = 0; });
      // per side (back, face): the pictures that slide. One of gold under the ink, and on the game card the glare over the picture
      c.foils = c.sides.map(side => FOILED ? $$('.foil', side).map(f => { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.src = f.parentElement.classList.contains('art') ? FOIL.glare : FOIL.gold; f.append(im); return im; }) : []);
      c.names = FOILED ? $$('.name', c.face).map(el => ({ el })) : [];
      c.locks = game ? [$('.more', el), $('.putback', el)] : [c.face];
      c.locks.forEach(l => l.inert = !still);
      c.back.addEventListener('click', () => { if (moved || !live) return; if (phone.matches && Math.round(pos) !== i) { pos = i; wake(); } else pick(i); }); // on a phone a tap on the edge of a card first brings it forward
      c.back.addEventListener('focus', () => { if (c.back.matches(':focus-visible')) { pos = i; hover = i; wake(); } });
      c.back.addEventListener('blur', () => { if (hover === i) { hover = -1; wake(); } });
      $('.putback', el).addEventListener('click', () => pick(-1));
      return c;
    });
    hand.append(dots); mark3();
    if (FOILED) cards[BD].foils[0][0].decode().then(() => root.classList.add('foiled'), () => { }); // a picture that fails to load leaves the flat print
  }
  const dip = c => c.shadow.animate([{ opacity: 1 }, { opacity: 0, offset: .4 }, { opacity: 0, offset: .6 }, { opacity: 1 }], 540);
  let pickedAt = 0, pickedOn = 0;
  function pick(i, focus = true) {
    const old = cards[picked];
    if (old) {
      old.el.classList.remove('up'); if (picked !== BD) dip(old); old.locks.forEach(l => l.inert = true); old.back.inert = false;
      const j = picked; setTimeout(() => { if (picked !== j) old.el.style.zIndex = rank(j); }, 250);
    }
    picked = i; hover = -1; bow = 0; pickedAt = scrollY; pickedOn = performance.now();
    if (i < 0) pos = BD; // the hand always settles with the game in front
    stage.classList.toggle('picked', i >= 0);
    if (i >= 0) {
      const c = cards[i]; if (!wide.matches) pos = i;
      FX && FX.clear();
      c.el.classList.add('up'); if (i !== BD) dip(c); c.back.inert = true; c.locks.forEach(l => l.inert = false);
      setTimeout(() => { if (picked === i) c.el.style.zIndex = 50; }, i === BD ? 0 : 230);
      setTimeout(() => { if (picked === i) $('.btn,.putback', c.face).focus({ preventScroll: true }); }, 520);
    }
    if (old && i < 0 && focus) old.back.focus({ preventScroll: true });
    wake();
  }
  $('#veil').addEventListener('click', () => pick(-1));

  /* ---------- the game view: the card grows to fill the screen ---------- */
  const about = $('#about'), abO = $('.ab-orange'), abK = $('.ab-black'), abT = $('#ab-title'), abScroll = $('.ab-scroll'), shots = $('#ab-shots');
  let busyAbout = false, opener;
  const lock = on => { const g = innerWidth - root.clientWidth; root.style.overflow = on ? 'hidden' : ''; document.body.style.paddingRight = on && g ? g + 'px' : ''; page.inert = on; };
  function geometry() {
    const c = cards[BD];
    if (MOTION) { c.p.rx = c.p.ry = c.v.rx = c.v.ry = c.spin = 0; ptr = null; drawCard(c, BD); shine(true); }
    const r = el => el.getBoundingClientRect(), W = root.clientWidth, H = innerHeight;
    const card = r(c.face), ink = r($('.ink', c.face)), words = r($('.words', c.face)), img = r($('.art img', c.face)), name = r($('.name', c.face)), shot = r($('img', shots)), title = r(abT);
    const z = card.width / G.cw || 1;
    const panel = (b, rad) => { const sx = b.width / W, sy = b.height / H; return { transform: `translate(${b.left}px,${b.top}px) scale(${sx},${sy})`, borderRadius: `${rad * z / sx}px / ${rad * z / sy}px` }; };
    const k = img.width / shot.width, inset = (b, rad) => ({ clipPath: `inset(${b.top}px ${W - b.right}px ${H - b.bottom}px ${b.left}px round ${rad}px)` });
    return {
      card: panel(card, 20), ink: panel(ink, 11), hole: [inset(ink, 11 * z), { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], full: { transform: 'translate(0px,0px) scale(1,1)', borderRadius: '0px / 0px' }, shot,
      title: { transform: `translate(${name.left - title.left}px,${name.top - title.top}px) scale(${name.width / title.width})` },
      img: { transform: `translate(${img.left - shot.left}px,${img.top - shot.top}px) scale(${k})`, clipPath: `inset(${(ink.top - img.top) / k}px 0px ${(img.bottom - words.top) / k}px 0px round 0px)` },
      foot: `inset(${(ink.top - img.top) / k}px 0px ${Math.max(0, img.bottom - ink.bottom) / k}px 0px round 0px)`,
      imgEnd: { transform: 'translate(0px,0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 14px)' }
    };
  }
  function flyer(g) {
    const f = $('img', shots).cloneNode(); f.removeAttribute('data-src'); f.className = 'fly'; f.alt = '';
    Object.assign(f.style, { left: g.shot.left + 'px', top: g.shot.top + 'px', width: g.shot.width + 'px', height: g.shot.height + 'px' });
    about.append(f); return f;
  }
  const fitTitle = () => fit(abT, $('.ab-bar').clientWidth - (wide.matches ? $('.ab-side').offsetWidth + 40 : 0));
  addEventListener('resize', () => about.hidden || fitTitle());
  let aboutBack = null; // the history entry that lets Back close the view
  async function openAbout(btn) {
    if (busyAbout) return; opener = btn;
    loadShots(); FX && FX.clear(true); about.hidden = false; fitTitle(); abScroll.scrollTop = 0; shots.scrollLeft = 0; lock(true);
    if (window.tinyCrownBack) aboutBack = window.tinyCrownBack.push(function back() { if (busyAbout) setTimeout(back, 60); else closeAbout(); });
    if (still) return $('#ab-close').focus();
    busyAbout = true;
    const g = geometry(), first = $('img', shots), f = flyer(g); first.style.opacity = 0;
    const o = { duration: 640, easing: GROW, fill: 'both' };
    abO.animate([g.card, g.full], { ...o, duration: 560 });
    abK.animate([g.ink, g.full], o);
    // the page is already laid out behind the card and shows through it as it grows, so the panel is never empty
    abScroll.animate(g.hole, { ...o, fill: 'none' });
    abT.animate([{ ...g.title, opacity: 1 }, { ...g.title, opacity: 0, offset: .16 }, { transform: 'translateY(40px)', opacity: 0, offset: .17, easing: OUT }, { transform: 'none', opacity: 1 }], { duration: 760, fill: 'both' });
    const fa = f.animate([{ transform: g.img.transform }, { transform: g.imgEnd.transform }], o);
    // its window has a clock of its own: it first runs down over the name plate, so the card never has an empty black foot
    f.animate([{ clipPath: g.img.clipPath, easing: 'ease-out' }, { clipPath: g.foot, offset: .2, easing: GROW }, { clipPath: g.imgEnd.clipPath }], { duration: o.duration, fill: 'both' });
    $$('[data-in]', about).forEach((el, i) => el.animate([{ opacity: 0, transform: `translateY(${el.tagName === 'FIGURE' ? 40 : 16}px)` }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { duration: 640, delay: i * 20, easing: OUT, fill: 'both' }));
    await fa.finished; first.style.opacity = ''; f.remove(); busyAbout = false;
    $('#ab-close').focus({ preventScroll: true });
  }
  // Closing goes straight back to the hand. The real card, complete with frame and name, takes over exactly where
  // the first screenshot is and springs home while the page around it fades, so nothing is ever an empty black panel.
  async function closeAbout() {
    if (busyAbout) return;
    if (aboutBack) { window.tinyCrownBack.drop(aboutBack); aboutBack = null; }
    if (MOTION) {
      busyAbout = true;
      const c = cards[BD], shot = $('img', shots).getBoundingClientRect();
      stage.classList.add('snap'); if (picked >= 0) pick(-1, false);
      ptr = null; c.spin = c.plate = 0; c.el.style.zIndex = 50;
      cards.forEach((c, i) => { rest(i, c.t); KEYS.forEach(k => { c.p[k] = c.t[k]; c.v[k] = 0; }); drawCard(c, i); });
      const img = $('.art img', c.face), at = Math.max(shot.left, -shot.width * 1.2);
      c.p.s *= shot.width / img.getBoundingClientRect().width; drawCard(c, BD);
      const now = img.getBoundingClientRect(); c.p.x += at - now.left; c.p.y += shot.top - now.top; drawCard(c, BD); shine(true);
      const fade = about.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' });
      setTimeout(wake, 70);
      await fade.finished;
      about.hidden = true; about.getAnimations({ subtree: true }).forEach(a => a.cancel()); busyAbout = false;
      setTimeout(() => { stage.classList.remove('snap'); if (picked < 0) c.el.style.zIndex = rank(BD); FX.burst(G.W / 2, c.t.y + G.ch * c.t.s / 2, 12, { wide: G.cw * c.t.s, land: 1 }); }, 260);
    }
    about.hidden = true; lock(false); wake();
    (still ? opener : cards[BD].back).focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-about]'); if (b) openAbout(b); });
  $('#ab-close').addEventListener('click', closeAbout);

  // help and the sign-up are panels (assets/panel.js): the page behind rests while one is open
  const covered = () => !!(window.tinyCrownPanel && window.tinyCrownPanel.isOpen());
  document.addEventListener('panelclose', () => wake());
  const gone = () => !root.className; // start() failed: links and keys do what the plain page does
  const native = e => gone() || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

  addEventListener('keydown', e => {
    if (gone()) return;
    if (e.key === 'Escape') {
      if (!about.hidden) return closeAbout();
      if (picked >= 0) return pick(-1);
    }
    // keep Tab inside the open game view
    const box = !about.hidden ? about : null;
    if (box && e.key === 'Tab') {
      const f = $$('a[href],button,summary,input,select,textarea,[tabindex="0"]', box).filter(x => x.offsetParent && !(x.type === 'radio' && !x.checked));
      const at = document.activeElement, end = e.shiftKey ? f[0] : f[f.length - 1];
      if (at === end) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key], i = cards.findIndex(c => c.back === document.activeElement);
    if (!box && step && i >= 0 && picked < 0) { e.preventDefault(); cards[clamp(i + step, 0, N - 1)].back.focus({ preventScroll: true }); }
  });

  build();
  if (still) {
    const lay = () => { G = { cw: cards[BD].el.offsetWidth, ch: cards[BD].el.offsetHeight }; fitName(); if (FOILED) foilStill(); else loadLight(); };
    addEventListener('load', () => document.fonts.ready.then(() => {
      loadJewels(); lay();
      const at = /^#[a-z]+$/.test(location.hash) && $(location.hash); if (at) at.scrollIntoView({ behavior: 'instant' });
    }));
    wide.addEventListener('change', () => { build(); lay(); });
    openHand = () => { $('#games').scrollIntoView({ behavior: 'instant' }); $('[data-about]').focus({ preventScroll: true }); resetJewels(); };
    return;
  }

  /* ---------- the crown as a clip path, standing on its base ---------- */
  const BODY = 'M11.4 35Q9 35 8.66 32.62L6.31 16.18Q6 14 7.7 15.39L15.76 21.99Q17 23 17.72 21.57L23.02 10.97Q24 9 24.98 10.97L30.28 21.57Q31 23 32.24 21.99L40.3 15.39Q42 14 41.69 16.18L39.34 32.62Q39 35 36.6 35Z'
    .match(/[A-Z][^A-Z]*/g).map(c => [c[0], (c.slice(1).match(/[\d.]+/g) || []).map(Number)]);
  const JEWELS = [[6, 10], [24, 5], [42, 10]];
  function crownPath(s, x, y, q) { // q squashes it, always from the base
    const sx = s * (1 + q * .55), sy = s * (1 - q), base = y + 17 * s; let d = '';
    for (const [c, n] of BODY) { d += c; for (let i = 0; i < n.length; i += 2) d += (x + (n[i] - 24) * sx).toFixed(1) + ' ' + (base + (n[i + 1] - 35) * sy).toFixed(1) + ' '; }
    return `path("${d}")`;
  }
  const bump = (t, at, w) => { const u = (t - at) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (1 - u * .4); };

  /* ---------- draw one moment ---------- */
  const set = (el, on, c = 'off') => el.classList.toggle(c, on);
  let dark = false, lastT = 0, spelling = false, unspell = 0;
  const hint = $('#hint');
  const LAND = T.settle.map(([, b]) => b - .1);
  function draw(t) {
    const { W, H } = G;
    const heroOn = t < T.open[1], moving = t > .002;
    set(hero, !heroOn); set(table, !moving, 'away');
    set(mark, moving, 'gone');
    if (!heroOn && jewels.some(isLit)) { gems.forEach(g => g.classList.remove('lit')); resetJewels(); }
    if (heroOn) {
      const a = Math.pow(seg(t, T.away), 1.7) * W * 1.06;
      w1.style.transform = `translate3d(${-a}px,0,0)`; w2.style.transform = `translate3d(${a}px,0,0)`;
      heroMeta.style.transition = moving ? 'none' : ''; heroMeta.style.opacity = moving ? 1 - seg(t, [.02, .18]) : '';
    }
    // the crown
    let q = 0, C;
    if (t < T.open[0]) {
      const g = io(seg(t, T.grow)), a = L.logo, b = L.deal;
      C = { s: geo(a.s, b.s, g), x: lerp(a.x, b.x, g), y: lerp(a.y, b.y, g) };
      T.gem.forEach(([, e]) => q += .1 * bump(t, e - .05, .13));          // each jewel lands
      T.rise.forEach(([s]) => q += .15 * bump(t, s - .06, .12) - .09 * bump(t, s + .05, .2)); // each card kicks off
    } else {
      const s = geo(L.deal.s, L.full, io(seg(t, T.open))), k = (s - L.deal.s) / (L.full - L.deal.s);
      C = { s, x: W / 2, y: lerp(L.deal.y, L.fullY, k) };
    }
    table.style.clipPath = t < T.open[1] ? crownPath(C.s, C.x, C.y, q) : 'none';
    // the jewels: up, over the rim, and in
    gems.forEach((el, i) => {
      const p = seg(t, T.gem[i]), on = moving && p < 1; set(el, !on); if (!on) return;
      set(el, isLit(jewels[i]), 'lit');
      const [jx, jy] = JEWELS[i], k = p < .001 ? 0 : p, ux = lerp(jx, 24 + (jx - 24) * .3, k), uy = jy + (31 - jy) * k - 64 * k * (1 - k), r = 3.5 * L.logo.s, z = C.s / L.logo.s;
      el.style.transform = `translate(${C.x + (ux - 24) * C.s}px,${C.y + (uy - 18) * C.s}px) rotate(${(i - 1 || .6) * 230 * k}deg) scale(${z * lerp(1, .9, k)}) translate(${-r}px,${-r}px)`;
    });
    // the cards stay behind the rim until all three are in the air
    const front = t >= T.open[0];
    set(deal, front, 'front'); deal.style.clipPath = front ? 'none' : `inset(0 0 ${(H - L.base + 2).toFixed(1)}px 0)`;
    hand.style.setProperty('--pool', seg(t, [1.95, 2.3]).toFixed(2)); set(table, t > 2.02, 'in'); set(stage, t >= T.hand, 'live');
    if (spelling !== t >= T.hand) { spelling = !spelling; clearTimeout(unspell); if (spelling) set(hint, true, 'spelled'); else unspell = setTimeout(() => set(hint, false, 'spelled'), 460); }
    const d = t > 1.85; if (d !== dark) { dark = d; theme.content = d ? '#0D0D0C' : '#FFB21A'; }
    if (t > lastT) {
      T.rise.forEach(([s], o) => lastT < s + .1 && t >= s + .1 && FX.burst(W / 2, L.base - 14 * C.s, 9, { ink: 1, up: 260, wide: 18 * C.s }));
      LAND.forEach((at, o) => { if (lastT < at && t >= at) { const i = ORDER.indexOf(o), p = rest(i, {}); FX.burst(W / 2 + p.x, p.y + G.ch * p.s * .5, i === BD ? 26 : 12, { wide: G.cw * p.s, land: 1 }); if (i === BD) setTimeout(() => crownHop(.6), 120); } });
    }
    lastT = t;
  }
  const crownHop = (k = 1) => $$('#logo circle').forEach((c, i) => c.animate([{ transform: 'none', easing: UP }, { transform: `translateY(${-110 * k}%)`, offset: .38, easing: DOWN }, { transform: 'translateY(8%) scale(1.1,.86)', offset: .72, easing: 'ease-out' }, { transform: 'none' }], { duration: 420 + 60 * k, delay: i * 60 }));

  /* ---------- gold dust, sparks and eggs: one canvas ---------- */
  FX = (() => {
    const cv = $('#dust'), g = cv.getContext('2d'), small = !wide.matches, MOTES = small ? 24 : 54, CAP = small ? 170 : 320, TAU = Math.PI * 2;
    const shape = new Path2D('M11.4 35Q9 35 8.66 32.62L6.31 16.18Q6 14 7.7 15.39L15.76 21.99Q17 23 17.72 21.57L23.02 10.97Q24 9 24.98 10.97L30.28 21.57Q31 23 32.24 21.99L40.3 15.39Q42 14 41.69 16.18L39.34 32.62Q39 35 36.6 35Z');
    JEWELS.forEach(([x, y]) => { shape.moveTo(x + 3.5, y); shape.arc(x, y, 3.5, 0, TAU); });
    let W = 0, H = 0, motes = [], sparks = [], balls = [], stars = [], raf = 0, last = 0, sy = scrollY, off = 0, odd = 0, mouse = null, quiet = 1, headline = null, quietTop = 0, quietW = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);
    function size() {
      const d = tier > 1 ? Math.min(devicePixelRatio || 1, small ? 1.5 : 2) : 1, was = W; W = root.clientWidth; H = innerHeight;
      const t = $('.fresh'), l = $('.line', t); quietTop = t.offsetTop + t.offsetHeight; quietW = l.offsetWidth / 2 + 8;
      const pw = Math.round(W * d), ph = Math.round(H * d); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; g.setTransform(d, 0, 0, d, 0, 0); }
      if (motes.length && was === W) return; // only the address bar moved
      motes = Array.from({ length: MOTES }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.35, 1), vx: 0, vy: 0, a: rnd(0, TAU) }));
    }
    // is this point on a card? returns the push out of it as well
    function onCard(x, y, r) {
      const top = stage.getBoundingClientRect().top;
      for (let i = N - 1; i >= 0; i--) {
        const c = cards[[0, 2, 1][i]], p = c.p; if (!c.seen) continue;
        const a = p.r * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), dx = x - W / 2 - p.x, dy = y - top - p.y;
        const u = dx * cs + dy * sn, v = -dx * sn + dy * cs, hw = G.cw * p.s / 2, hh = G.ch * p.s / 2;
        const cx = clamp(u, -hw, hw), cy = clamp(v, -hh, hh), ex = u - cx, ey = v - cy, d = Math.hypot(ex, ey);
        if (d > r) continue;
        let nx, ny, push;
        if (d > .01) { nx = ex / d; ny = ey / d; push = r - d; }
        else if (hh - Math.abs(v) < hw - Math.abs(u)) { nx = 0; ny = Math.sign(v) || -1; push = hh - Math.abs(v) + r; }
        else { nx = Math.sign(u); ny = 0; push = hw - Math.abs(u) + r; }
        return { c, u: u / hw, nx: nx * cs - ny * sn, ny: nx * sn + ny * cs, push };
      }
    }
    function burst(x, y, n, o = {}) {
      if (small) n = Math.ceil(n * .7);
      for (let i = 0; i < n && sparks.length < CAP; i++) {
        const a = rnd(0, TAU), v = rnd(40, 230);
        sparks.push({ x: x + rnd(-.5, .5) * (o.wide || 6), y, vx: Math.cos(a) * v, vy: (o.land ? Math.abs(Math.sin(a)) * v * .45 : Math.sin(a) * v * .8) - (o.up || 0) * rnd(.4, 1.2), l: 1, d: rnd(.9, 1.9), r: rnd(1.4, 3.4), ink: o.ink });
      }
      go();
    }
    // solid things: side walls, headline, cards and other balls. A ball is a solid sphere: it keeps its own spin, grips
    // what it touches, and stops bouncing once it is slow
    const G0 = 1900, SPHERE = 2.5; // gravity in px/s2; a sphere's resistance to turning, 1 / .4
    // n points out of the solid, (sx, sy) is how fast that spot of the solid moves. Returns the speed of the impact
    function contact(b, nx, ny, push, sx, sy, bounce, grip) {
      b.x += nx * push; b.y += ny * push;
      const vx = b.vx - sx, vy = b.vy - sy, vn = vx * nx + vy * ny; if (vn >= 0) return 0;
      const j = -(1 + (vn < -80 ? bounce : 0)) * vn, slip = -vx * ny + vy * nx - b.w * b.r, t = clamp(-slip / (1 + SPHERE), -grip * j, grip * j);
      b.vx += j * nx - t * ny; b.vy += j * ny + t * nx; b.w -= SPHERE * t / b.r;
      return -vn;
    }
    // nearest way out of a turned rectangle, or nothing. Its top is very slightly rounded, so nothing balances there for ever
    function out2(b, r, cx, cy, hw, hh, a) {
      const cs = Math.cos(a), sn = Math.sin(a), dx = b.x - cx, dy = b.y - cy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
      const ex = u - clamp(u, -hw, hw), ey = v - clamp(v, -hh, hh), d = Math.hypot(ex, ey); if (d >= r) return;
      let nx, ny, push;
      if (d > .01) { nx = ex / d; ny = ey / d; push = r - d; }
      else if (hh - Math.abs(v) < hw - Math.abs(u)) { nx = 0; ny = Math.sign(v) || -1; push = hh - Math.abs(v) + r; }
      else { nx = Math.sign(u) || 1; ny = 0; push = hw - Math.abs(u) + r; }
      if (ny < -.99) { nx = (u < 0 ? -1 : 1) * (.03 + .05 * Math.abs(u) / hw); ny = -Math.sqrt(1 - nx * nx); }
      return { nx: nx * cs - ny * sn, ny: nx * sn + ny * cs, push, u: u / hw, dx, dy };
    }
    function hit(b, r, bounce, grip) {
      b.left = b.right = 0;
      const nudge = !b.crown && !b.coin; let left = 0, right = 0;
      if (b.x < r) contact(b, 1, 0, r - b.x, 0, 0, bounce, grip); else if (b.x > W - r) contact(b, -1, 0, b.x - W + r, 0, 0, bounce, grip);
      if (!live || picked >= 0) return;
      if (headline && !b.past) {
        const h = out2(b, r, (headline.l + headline.r) / 2, (headline.t + headline.b) / 2, (headline.r - headline.l) / 2, (headline.b - headline.t) / 2, 0);
        if (h) {
          const v = contact(b, h.nx, h.ny, h.push, 0, 0, bounce, grip); if (b.crown) b.past = 1; // little crowns bounce off the headline once
          if (nudge && v > 160 && h.ny < 0) { const k = Math.min(1, v / 900); $('.fresh').animate([{ transform: 'none' }, { transform: `translateY(${7 * k}px) rotate(${h.u * 1.2 * k}deg)`, offset: .25 }, { transform: `translateY(${-2 * k}px)`, offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); burst(b.x, b.y + r, 2 + 5 * k, { up: 60 }); }
        }
      }
      const top = tableTop;
      for (const c of cards) {
        if (!c.seen || b.thru) continue;
        const p = c.p, h = out2(b, r, W / 2 + p.x, top + p.y, G.cw * p.s / 2, G.ch * p.s / 2, p.r * Math.PI / 180); if (!h) continue;
        const om = c.v.r * Math.PI / 180, v = contact(b, h.nx, h.ny, h.push, clamp(c.v.x - om * h.dy, -900, 900), clamp(c.v.y + om * h.dx, -900, 900), bounce, grip);
        if (h.nx > .6) left = c; if (h.nx < -.6) right = c;
        if (nudge && v > 420 && b.hot <= 0) { b.hot = .5; coins(b.x, b.y - r, v > 900 ? 3 : 2); }
        if (nudge && v > 120) { const k = clamp(v / 1100, .1, 1); c.v.y -= 260 * k * h.ny; c.v.x -= 160 * k * h.nx; c.v.r += h.u * 50 * k; c.v.rx -= 130 * k; c.v.ry += h.u * 170 * k; burst(b.x - h.nx * r, b.y - h.ny * r, 2 + 7 * k, { up: 40 }); wake(); }
      }
      b.left = left; b.right = right; if (left && left !== cards[BD]) b.side = left; if (right && right !== cards[BD]) b.side = right;
    }
    // caught between two cards: the ball looks around, starts to tremble, and the Pocket Flippers card sneezes it out.
    // The second time goes quicker. A coin, or a ball caught a third time, just drops through
    function wedged(b, h) {
      b.hot -= h; b.tl = b.left ? .2 : b.tl - h; b.tr = b.right ? .2 : b.tr - h;
      b.held = b.tl > 0 && b.tr > 0 ? b.held + h : 0; if (b.held < .25) return;
      b.held = 0; if (b.coin || b.pops++ > 1) return void (b.thru = 1);
      const side = [b.left, b.right].find(c => c && c !== cards[BD]) || b.side || cards[0];
      b.gag = { t: b.pops > 1 ? .95 : 0, side, dx: b.x - W / 2 - cards[BD].p.x, dy: b.y - tableTop - cards[BD].p.y }; b.vx = b.vy = b.w = 0; b.l = Math.max(b.l, 7);
    }
    function sneeze(b, h) {
      const q = b.gag, big = cards[BD], out = Math.sign(q.side.p.x) || 1; q.t += h;
      if (!live || picked >= 0 || drag && drag.on) { b.gag = 0; return; } // the visitor comes first
      b.x = W / 2 + big.p.x + q.dx + (q.t > 1 ? Math.sin(q.t * 85) * 1.6 * Math.min(1, (q.t - 1) * 2) : 0); b.y = tableTop + big.p.y + q.dy;
      b.look = q.t < .25 ? [0, 0] : q.t < .65 ? [-1, 0] : q.t < 1.05 ? [1, 0] : [0, -1]; b.eyes = .9;
      if (q.t > 1.05) { big.v.rx += 620 * h; big.v.s += .34 * h; big.v.y += 60 * h; big.v.r += Math.sin(q.t * 60) * 260 * h; } // ah... aah...
      wake(); if (q.t < 1.95) return;
      const top = tableTop + q.side.p.y - G.ch * q.side.p.s / 2; // ...choo
      b.gag = 0; b.vy = -Math.sqrt(2 * G0 * (Math.max(0, b.y - top) + 130)); b.vx = -b.vy * .24 * out; b.w = 16 * out; b.look = [out, -.6]; b.eyes = 1.3;
      b.say = { x: clamp(b.x, 70, W - 70), y: Math.max(tableTop + big.p.y - G.ch * big.p.s / 2 - 16, 40), t: 0 };
      big.v.rx -= 420; big.v.ry -= out * 120; big.v.y -= 330; big.v.s -= .5; q.side.v.r += out * 34; q.side.v.x += out * 200; coins(b.x, b.y - 8, 5); burst(b.x, b.y, 16, { up: 260 }); wake();
    }
    function knock(a, b) { // two balls of the same weight
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, over = a.r + b.r + 3 - d; if (over <= 0 || a.gag || b.gag) return;
      const nx = d > .1 ? dx / d : 1, ny = d > .1 ? dy / d : 0, vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      a.x -= nx * over / 2; a.y -= ny * over / 2; b.x += nx * over / 2; b.y += ny * over / 2;
      if (vn < 0) { const j = -(1 + (vn < -80 ? .75 : 0)) * vn / 2; a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny; }
    }
    let tableTop = 0;
    function solids() { tableTop = stage.getBoundingClientRect().top; const r = $('.fresh .line').getBoundingClientRect(); headline = live && r.bottom > 0 ? { l: r.left - 4, r: r.right + 4, t: r.top + r.height * .16, b: r.bottom - r.height * .2 } : null; }
    function ball(x, y, vx = 0) { solids(); const old = balls.filter(b => !b.crown && !b.coin); if (old.length > 4) balls.splice(balls.indexOf(old[0]), 1);
      balls.push({ x, y, vx: vx || rnd(-30, 30), vy: 0, r: small ? 12 : 15, a: 0, w: 0, l: 12, ...LOOSE }); coins(x, y, 3); burst(x, y, 6); }
    const LOOSE = { tl: 0, tr: 0, held: 0, pops: 0, hot: 0, gag: 0, eyes: 0, say: 0 };
    function coins(x, y, n) { // gold coins jump out, turning over as they fly
      const room = (tier ? 18 : 8) - balls.filter(b => b.coin).length;
      for (let i = 0; i < Math.min(n, room); i++) { const r = rnd(8, 11) * (small ? .85 : 1); balls.push({ coin: 1, x: x + rnd(-8, 8), y: y - rnd(4, 14), vx: rnd(-230, 230), vy: rnd(-560, -300), r, a: rnd(-.6, .6), w: rnd(-5, 5), f: rnd(0, TAU), fs: rnd(9, 16), l: 7, ...LOOSE }); }
      go();
    }
    // the ball and the coin are painted once and then only copied
    const paint = (r, f) => { const c = document.createElement('canvas'); c.width = c.height = r * 4 + 16; const q = c.getContext('2d'); q.scale(2, 2); q.translate(r + 4, r + 4); f(q); return c; };
    const disc = (q, r, fill) => { q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fillStyle = fill; q.fill(); };
    const pinball = paint(16, q => {
      disc(q, 19, '#0D0D0C'); const s = q.createRadialGradient(-5, -6, 1, 0, 0, 16); s.addColorStop(0, '#FFC48A'); s.addColorStop(.3, '#FF8A1E'); s.addColorStop(.75, '#F26A05'); s.addColorStop(1, '#A53F00'); disc(q, 15.6, s);
      q.globalAlpha = .9; q.translate(-5.5, -7); q.rotate(-.6); q.scale(1, .6); disc(q, 3.4, '#FFF3E2');
    });
    const coin = paint(16, q => {
      disc(q, 17.5, '#0D0D0C'); const s = q.createLinearGradient(-12, -14, 12, 14); s.addColorStop(0, '#FFE9A8'); s.addColorStop(.35, '#FFC63C'); s.addColorStop(.7, '#E89A0C'); s.addColorStop(1, '#FFD873'); disc(q, 15.5, s);
      q.strokeStyle = '#9A5F00'; q.lineWidth = 1; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; q.beginPath(); q.moveTo(Math.cos(a) * 13.7, Math.sin(a) * 13.7); q.lineTo(Math.cos(a) * 15.4, Math.sin(a) * 15.4); q.stroke(); }
      q.beginPath(); q.arc(0, 0, 12.6, 0, TAU); q.lineWidth = 1.2; q.stroke();
      q.scale(.4, .4); q.translate(-24, -19); q.save(); q.translate(1.6, 1.8); q.fillStyle = '#FFF0C0'; q.fill(shape); q.restore(); q.fillStyle = '#8A5200'; q.fill(shape);
    });
    function rain() {
      solids(); const n = small ? 26 : 46;
      for (let i = 0; i < n; i++) balls.push({ crown: 1, x: rnd(0, W), y: rnd(-H * .9, -30), vx: rnd(-40, 40), vy: rnd(0, 160), r: rnd(9, small ? 17 : 23), a: rnd(-.5, .5), w: rnd(-3, 3), l: 5 });
      go();
    }
    // dust gathers into a large crown
    function gather() {
      const n = small ? 150 : 270, p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), pts = [];
      p.setAttribute('d', BODY.map(([c, v]) => c + v.join(' ')).join(''));
      const len = p.getTotalLength(), m = Math.round(n * .62);
      for (let i = 0; i < m; i++) { const q = p.getPointAtLength(len * i / m); pts.push([q.x, q.y]); }
      JEWELS.forEach(([x, y]) => { const k = Math.round((n - m) / 3); for (let i = 0; i < k; i++) pts.push([x + Math.cos(i / k * TAU) * 3.3, y + Math.sin(i / k * TAU) * 3.3]); });
      const s = Math.min(W * .84 / 48, H * .5 / 36), ox = W / 2 - 24 * s, oy = H * .47 - 18 * s;
      stars = pts.map(([x, y], i) => ({ x: rnd(0, W), y: rnd(H * .1, H * 1.1), vx: rnd(-200, 200), vy: rnd(-300, 0), tx: ox + x * s, ty: oy + y * s, r: rnd(1.5, 3.2), d: i / n * .35, t: 0 }));
      go();
    }
    function dot(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    function frame(now) {
      raf = 0; watch();
      const busy = sparks.length || balls.length || stars.length;
      if (small && !busy && (odd ^= 1)) return go(); // ambient dust at half rate on phones
      const dt = Math.min(.04, (now - last) / 1000 || .016), ds = scrollY - sy, was = off; last = now; sy = scrollY; off = Math.max(0, scrollY - T.end * U); const df = off - was; // the table stays put until its hold is over
      g.clearRect(0, 0, W, H);
      // dust, only once the table is black
      const show = clamp((cur - 1.95) / .35); quiet += ((picked >= 0 ? .25 : 1) - quiet) * .08;
      if (show > 0 && tier) {
        g.fillStyle = '#FFB21A';
        for (let k = 0, many = tier > 1 ? motes.length : motes.length >> 1; k < many; k++) {
          const m = motes[k];
          m.a += dt * (.5 + m.z);
          m.vx += (Math.cos(m.a) * 9 * m.z - m.vx) * dt * 1.6; m.vy += ((-9 - 8 * m.z) + Math.sin(m.a * 1.3) * 6 - m.vy) * dt * 1.6;
          if (mouse) { const dx = m.x - mouse.x, dy = m.y - mouse.y, d = Math.hypot(dx, dy) || 1, R = small ? 110 : 170; if (d < R) { const f = (1 - d / R) ** 2 * 1500 * dt; m.vx += dx / d * f; m.vy += dy / d * f; } }
          m.x += m.vx * dt; m.y += m.vy * dt - ds * m.z * .5;
          if (m.y < -8) m.y += H + 16; if (m.y > H + 8) m.y -= H + 16; if (m.x < -8) m.x += W + 16; if (m.x > W + 8) m.x -= W + 16;
          if (off < 40 && m.y < quietTop && (m.y < 76 || Math.abs(m.x - W / 2) < quietW) || onCard(m.x, m.y, 5)) continue; // dust keeps clear of the words and hangs behind the cards
          g.globalAlpha = show * quiet * m.z * (.6 + .4 * Math.sin(m.a * 2.1)); dot(m.x, m.y, 1 + m.z * 1.7);
        }
      }
      sparks = sparks.filter(s => (s.l -= dt / s.d) > 0);
      for (const s of sparks) {
        const drag = Math.pow(.12, dt); s.vx *= drag; s.vy = s.vy * drag + 190 * dt; s.x += s.vx * dt; s.y += s.vy * dt - df;
        g.fillStyle = s.ink ? '#0D0D0C' : '#FFB21A'; g.globalAlpha = Math.min(1, s.l * 1.8); dot(s.x, s.y, s.r * (.35 + .65 * s.l));
      }
      g.globalAlpha = 1;
      if (balls.length) solids();
      const steps = balls.length ? Math.max(1, Math.round(dt * (tier ? 240 : 150))) : 0, h = dt / steps, solid = balls.filter(b => !b.crown && !b.coin && !b.out);
      for (const b of balls) { b.y -= df; b.l -= dt; if (b.coin) { b.f += b.fs * dt; b.fs *= Math.exp(-dt * .5); }
        if (b.eyes > 0 && !b.gag) b.eyes -= dt; if (b.say && (b.say.t += dt) > 1.1) b.say = 0;
        if (b.gag || !b.at || Math.hypot(b.x - b.at.x, b.y - b.at.y) > 14) b.at = { x: b.x, y: b.y, t: 0 }; else if ((b.at.t += dt) > 1.6) b.thru = 1; } // hardly moved for a while, whatever holds it: let it drop
      for (let i = 0; i < steps; i++) {
        for (const b of balls) { if (b.out) continue; if (b.gag) { sneeze(b, h); continue; } b.vy += (b.crown ? 900 : G0) * h; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; hit(b, b.r * (b.crown ? .7 : 1), b.crown ? .3 : b.coin ? .46 : .58, b.crown ? .1 : .25); if (!b.crown) wedged(b, h); }
        for (let m = 0; m < solid.length; m++) for (let k = m + 1; k < solid.length; k++) knock(solid[m], solid[k]);
      }
      for (const b of balls) {
        g.save(); g.translate(b.x, b.y); g.rotate(b.a); const gone = clamp(b.l / .35); g.scale(gone, gone); // shrinks away at the end of its time
        if (b.crown) { const s = b.r * 2 / 48; g.scale(s, s); g.translate(-24, -18); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#0D0D0C'; g.stroke(shape); g.fillStyle = '#FFB21A'; g.fill(shape); }
        else if (b.coin) { const c = Math.cos(b.f), e = b.r * 20 / 16; g.fillStyle = '#7A4700'; g.fillRect(-1.6, -b.r, 3.2, b.r * 2); g.scale(Math.max(.1, Math.abs(c)), 1); g.drawImage(coin, -e, -e, e * 2, e * 2); }
        else { g.rotate(-b.a); const e = b.r * 20 / 16; g.drawImage(pinball, -e, -e, e * 2, e * 2); g.rotate(b.a); g.strokeStyle = '#8A3300'; g.globalAlpha = b.eyes > 0 ? 0 : .55; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, b.r * .97, b.r * .34, 0, .25, Math.PI - .25); g.stroke(); g.globalAlpha = 1; } // the light stays above, the seam shows the roll
        if (b.eyes > 0) { // awake
          const [lx, ly] = b.look, k = b.r / 15, blink = b.gag && b.gag.t % .7 < .07 ? .12 : 1; g.rotate(-b.a);
          for (const e of [-1, 1]) { g.fillStyle = '#0D0D0C'; g.beginPath(); g.ellipse(e * 5 * k, -2 * k, 5 * k, 6 * k * blink, 0, 0, TAU); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.ellipse(e * 5 * k, -2 * k, 4 * k, 5 * k * blink, 0, 0, TAU); g.fill(); if (blink === 1) { g.fillStyle = '#0D0D0C'; dot((e * 5 + lx * 1.8) * k, (-2 + ly * 2) * k, 2 * k); } }
          g.fillStyle = '#0D0D0C'; dot(lx * k, 7.5 * k, (b.gag && b.gag.t < 1.05 ? 1.3 : 2.6) * k);
        }
        g.restore();
      }
      for (const b of balls) if (b.say) {
        const t = b.say.t, k = Math.min(1, t / .16), z = k * (1 + .35 * Math.sin(k * Math.PI)); g.save(); g.translate(b.say.x, b.say.y - t * 26); g.rotate(-.09); g.scale(z, z); g.globalAlpha = clamp((1.1 - t) / .3);
        g.font = `800 ${small ? 26 : 36}px Archivo, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#0D0D0C'; g.strokeText('Achoo!', 0, 0); g.fillStyle = '#FFB21A'; g.fillText('Achoo!', 0, 0); g.restore();
      }
      balls = balls.filter(b => b.y < H + 60 && b.l > 0);
      if (stars.length) {
        g.fillStyle = '#FFB21A';
        for (const s of stars) {
          s.t += dt; const on = s.t > s.d && s.t < 2.5 + s.d * .5;
          if (on) { s.vx += ((s.tx - s.x) * 46 - s.vx * 10.5) * dt; s.vy += ((s.ty - s.y) * 46 - s.vy * 10.5) * dt; } else if (s.t > 2) { if (!s.go) { s.go = 1; const dx = s.tx - W / 2, dy = s.ty - H * .47, d = Math.hypot(dx, dy) || 1; s.vx = dx / d * rnd(120, 420); s.vy = dy / d * rnd(120, 420) - 80; } s.vy += 260 * dt; s.r *= Math.pow(.3, dt); }
          s.x += s.vx * dt; s.y += s.vy * dt; g.globalAlpha = Math.min(1, s.t * 3) * (s.go ? clamp(s.r / 1.6) : .8 + .2 * Math.sin(s.t * 9 + s.tx)); dot(s.x, s.y, s.r);
        }
        if (stars[0].t > 4.4) stars = [];
      }
      g.globalAlpha = 1;
      if (show > 0 && tier || sparks.length || balls.length || stars.length) go(); // nothing to draw, nothing to run
      else if (!tier) cv.hidden = true;
    }
    const go = () => { if (!raf && !document.hidden && about.hidden && !covered() && (tier || sparks.length || balls.length || stars.length)) { cv.hidden = false; raf = requestAnimationFrame(frame); } };
    const level = () => { size(); cv.hidden = !tier; go(); };
    cv.hidden = true;
    addEventListener('visibilitychange', () => { last = performance.now(); go(); });
    size();
    return { burst, ball, rain, gather, size, level, go, clear: now => { stars = []; if (now) balls = []; else balls.forEach(b => { b.out = 1; b.l = Math.min(b.l, .35); }); }, point: p => { mouse = p; } }; // clear: balls stop where they are and shrink out; with now they go at once
  })();

  /* ---------- one loop for scroll and cards; sleeps when still ---------- */
  let cur = 0, raf = 0, prev = 0;
  const target = () => clamp(scrollY / U, 0, T.end);
  function frame(now) {
    watch();
    const dt = clamp((now - prev) / 1000, .001, .05); prev = now;
    const to = target(); cur += (to - cur) * (1 - Math.exp(-dt / .07)); if (Math.abs(to - cur) < .0004) cur = to;
    draw(cur);
    const was = live; live = cur >= T.hand;
    let busy = cur !== to;
    if (tip.on) { if (live) busy = tilted(dt) || busy; else { tipBase = tipQ; tip.x = tip.y = 0; } } // away from the hand, however the phone is held becomes the rest
    if (live) busy = springs(dt) || busy;
    else {
      if (was) { if (picked >= 0) pick(-1, false); hover = -1; drag = null; ptr = null; bow = 0; pos = BD; cards.forEach((c, i) => { flight(c, i, cur); c.spin = 0; KEYS.forEach(k => { c.off[k] = c.p[k] - c.t[k]; }); }); }
      cards.forEach((c, i) => { c.solo = 1; flight(c, i, cur); KEYS.forEach(k => { c.off[k] *= Math.exp(-dt / .09); if (Math.abs(c.off[k]) > .01) busy = true; else c.off[k] = 0; c.p[k] = c.t[k] + c.off[k]; c.v[k] = 0; }); if (turning(c, i, dt)) busy = true; drawCard(c, i); });
    }
    for (const [k, size] of [['x', G.W], ['y', G.H]]) { // the room follows the pointer, and settles back when it leaves
      const to = ptr ? clamp(ptr[k] / size * 2 - 1, -1, 1) : tip.on ? (k === 'x' ? tip.x : -tip.y) : 0; // a tilted phone carries the room as well
      room[k] += (to - room[k]) * (1 - Math.exp(-dt / .18)); if (Math.abs(to - room[k]) > .004) busy = true; else room[k] = to;
    }
    shine(); if (live && calm()) busy = true;
    FX.go();
    raf = 0; if (busy) raf = requestAnimationFrame(frame);
  }
  function wake() { if (MOTION && !raf) { prev = performance.now() - 16; raf = requestAnimationFrame(frame); } }
  // with nobody steering, the cards breathe a little, so the reflections keep moving. Stops when the hand is off screen or covered.
  const calm = () => live && !ptr && !drag && !bow && scrollY < T.end * U + G.H * .8 && about.hidden && !covered();
  const layout = () => { measure(); FX.size(); cur = lastT = target(); wake(); };

  /* ---------- moving the page by itself; the visitor always wins ---------- */
  let auto = 0;
  const stopAuto = () => { cancelAnimationFrame(auto); auto = 0; };
  const cancelOpen = () => { stopAuto(); clearTimeout(openTimer); };
  const soft = p => { const r = .16, k = 1 / (1 - r); return p < r ? k * p * p / (2 * r) : p > 1 - r ? 1 - k * (1 - p) ** 2 / (2 * r) : k * (p - r / 2); }; // steady, with soft ends: the timeline has its own easing
  function travel(y, ms, done, ease = soft) {
    cancelOpen(); const from = scrollY, t0 = performance.now(); let expected = from;
    (function run() {
      if (Math.abs(scrollY - expected) > 3) return stopAuto(); // someone else moved the page
      const p = clamp((performance.now() - t0) / ms);
      scrollTo({ top: lerp(from, y, ease(p)), behavior: 'instant' }); expected = scrollY; wake();
      auto = p < 1 ? requestAnimationFrame(run) : 0;
      if (!auto && done) done();
    })();
  }
  openHand = tapped => {
    const focus = tapped && jewels.includes(document.activeElement);
    travel(T.stop * U, 3300 * Math.max(.3, 1 - scrollY / (T.stop * U)), () => focus && cards[BD].back.focus({ preventScroll: true }));
  };
  const spot = el => () => el.getBoundingClientRect().top + scrollY;
  const places = { top: () => 0, games: () => T.stop * U, playtest: spot(playtest), contact: spot($('#contact')) };
  $$('[data-goto]').forEach(a => a.addEventListener('click', e => {
    if (native(e)) return; e.preventDefault(); const n = a.dataset.goto; if (picked >= 0) pick(-1, false);
    if (n === 'games' && scrollY < T.stop * U) openHand(); else travel(places[n](), 1500, () => n === 'playtest' && $('.mega').focus({ preventScroll: true }), io);
  }));
  ['wheel', 'touchmove'].forEach(n => addEventListener(n, cancelOpen, { passive: true }));
  ['touchstart', 'mousedown'].forEach(n => addEventListener(n, () => auto && stopAuto(), { passive: true }));
  addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Tab', 'Escape'].includes(e.key) || (e.key === ' ' && auto)) cancelOpen(); });
  // keyboard focus brings its own scene with it
  const jump = y => { scrollTo({ top: y, behavior: 'instant' }); cur = lastT = target(); wake(); };
  hero.addEventListener('focusin', () => { if (cur > .3) jump(0); });
  [table, hand].forEach(el => el.addEventListener('focusin', () => { if (cur < T.hand || scrollY > T.end * U + 60) { jump(T.stop * U); live = true; } }));

  $('#skip').addEventListener('click', e => { if (gone()) return; e.preventDefault(); jump(T.stop * U); cards[BD].back.focus({ preventScroll: true }); });
  // arriving by address: /#games, /#playtest, /#contact go straight there; panel.js opens Help for /#help
  function arrive() {
    const n = location.hash.slice(1); if (gone() || !Object.hasOwn(places, n) || !about.hidden) return;
    if (picked >= 0) pick(-1, false); cancelOpen(); jump(places[n]());
  }
  addEventListener('hashchange', arrive);
  addEventListener('pageshow', e => { if (e.persisted) wake(); });

  /* ---------- pointer: tilt, hover, drag, flick ---------- */
  const local = e => { const b = stage.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, mouse: e.pointerType === 'mouse' }; };
  addEventListener('pointermove', e => FX.point({ x: e.clientX, y: e.clientY }), { passive: true });
  addEventListener('pointerup', e => e.pointerType !== 'mouse' && FX.point(null));
  addEventListener('pointercancel', () => FX.point(null));
  stage.addEventListener('pointermove', e => {
    if (!live) return;
    ptr = local(e);
    if (drag) {
      const dx = e.clientX - drag.x;
      if (!drag.on && Math.abs(dx) > 7) { drag.on = moved = true; hover = -1; try { stage.setPointerCapture(e.pointerId); } catch (_) { } }
      if (drag.on) {
        const now = performance.now(), dv = (e.clientX - drag.lx) / Math.max(8, now - drag.t);
        drag.v = drag.v * .6 + dv * .4; drag.lx = e.clientX; drag.t = now; drag.top = Math.abs(drag.v) > Math.abs(drag.top) ? drag.v : drag.top;
        const p = drag.pos - dx / G.unit; pos = p < 0 ? p * .35 : p > N - 1 ? N - 1 + (p - N + 1) * .35 : p;
      }
    } else if (ptr.mouse && picked < 0) { const el = e.target.closest('.card'); hover = el ? cards.findIndex(c => c.el === el) : -1; }
    wake();
  });
  stage.addEventListener('pointerdown', e => {
    moved = false; if (!live || e.button) return;
    if (picked >= 0) { ptr = local(e); return wake(); }
    if (e.target.closest('.bar')) return;
    ptr = local(e); const el = e.target.closest('.card');
    drag = { x: e.clientX, lx: e.clientX, t: performance.now(), pos, v: 0, top: 0, on: false, card: el ? cards.findIndex(c => c.el === el) : -1 }; wake();
  });
  const endDrag = e => {
    if (drag && drag.on) {
      const hard = wide.matches ? 2 : 1.3;
      if (e.type === 'pointerup' && Math.abs(drag.top) > hard && drag.v * drag.top > 0 && Math.abs(drag.v) > hard * .4) spin(drag.card < 0 ? BD : drag.card, Math.sign(drag.top)); // egg: a hard flick spins the card
      else pos = clamp(Math.round(pos - drag.v * .55), 0, N - 1);
    }
    drag = null; if (e.pointerType !== 'mouse') ptr = null; wake(); setTimeout(() => { moved = false; }, 0);
  };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', () => { if (drag) return; ptr = null; hover = -1; wake(); });

  /* ---------- phones: the hand leans as the phone is tilted ----------
     The browser gives the phone's attitude as three angles. They are turned into one rotation and compared with how the
     phone was held a moment ago (tipBase, which follows slowly), so any way of holding it is the rest, lying down or
     upright, and a held tilt settles back in a few seconds. What is left, about the screen's two axes, leans the cards
     and carries the light's room. Android: the events come by themselves on a secure page (https or localhost, not a
     plain http address). iPhone and iPad: only after the visitor allows it, and the question may only be asked from
     a tap, so the first tap on the hand asks, once. Nothing is stored or sent. Not on with reduced motion.
     To turn a direction round after trying it on a phone: the signs in TIP.hand and TIP.open. */
  const TIP = { reach: 16, drift: 4, ease: .1, hand: [14, 9], open: [6, 4] }; // degrees of tilt for the full lean; seconds until a held pose is the rest; smoothing; lean of the hand and of an open card, in degrees (across, up and down)
  let tipQ = null, tipBase = null;
  const quat = (al, be, ga) => { // x, y, z, w from alpha, beta, gamma (turned in the order Z, X, Y, as the standard says)
    const x = be * D2R / 2, y = ga * D2R / 2, z = al * D2R / 2, cx = Math.cos(x), cy = Math.cos(y), cz = Math.cos(z), sx = Math.sin(x), sy = Math.sin(y), sz = Math.sin(z);
    return [sx * cy * cz - cx * sy * sz, cx * sy * cz + sx * cy * sz, cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz];
  };
  function tilted(dt) { // once a frame while the hand is up. True while the lean is still moving
    let q = tipQ; if (tipBase[0] * q[0] + tipBase[1] * q[1] + tipBase[2] * q[2] + tipBase[3] * q[3] < 0) q = q.map(v => -v);
    const k = 1 - Math.exp(-dt / TIP.drift); tipBase = tipBase.map((v, n) => v + (q[n] - v) * k); const m = Math.hypot(...tipBase); tipBase = tipBase.map(v => v / m);
    // the turn from the rest to now, in the phone's own axes (x across it, y along it), in degrees
    const [ax, ay, az, aw] = tipBase, [bx, by, bz, bw] = q, sg = (aw * bw + ax * bx + ay * by + az * bz < 0 ? -2 : 2) / D2R;
    const ox = sg * (aw * bx - ax * bw - ay * bz + az * by), oy = sg * (aw * by + ax * bz - ay * bw - az * bx);
    // and in the screen's axes: the page may be shown turned
    const th = (screen.orientation ? screen.orientation.angle : +window.orientation || 0) * D2R, c = Math.cos(th), s = Math.sin(th);
    const tx = clamp((ox * s + oy * c) / TIP.reach, -1, 1), ty = clamp(-(ox * c - oy * s) / TIP.reach, -1, 1), e = 1 - Math.exp(-dt / TIP.ease);
    tip.x += (tx - tip.x) * e; tip.y += (ty - tip.y) * e;
    return Math.abs(tx - tip.x) + Math.abs(ty - tip.y) > .004;
  }
  function onTip(e) {
    if (e.beta == null || e.gamma == null) return; // a computer without the sensor says so once
    tipQ = quat(e.alpha || 0, e.beta, e.gamma);
    if (!tip.on) { tip.on = true; tipBase = tipQ; root.dataset.tilt = 1; }
    if (live) wake();
  }
  const DOE = matchMedia('(any-pointer:coarse)').matches && window.DeviceOrientationEvent; // only where there is a touch screen: a desk computer has nothing to tilt, and Firefox notes every listener in its console
  if (DOE) {
    // listen from the start: where the browser needs no yes (Android), the tilt works before any tap. Newer Chrome also has
    // the function that asks, and answers "granted" by itself, so its presence does not mean the visitor must be asked
    const listen = () => { removeEventListener('deviceorientation', onTip); addEventListener('deviceorientation', onTip); };
    listen();
    if (typeof DOE.requestPermission === 'function') {
      const ask = () => { if (!live || tip.on) return; stage.removeEventListener('click', ask, true); DOE.requestPermission().then(a => { if (a === 'granted') listen(); }).catch(() => { }); };
      stage.addEventListener('click', ask, true); // iPhone and iPad: the question may only be asked from a tap. Not asked where the tilt already arrives
    }
  }

  /* ---------- easter eggs ---------- */
  const EGGS = new Set(), found = $('#found'); let foundTimer = 0;
  function egg(name) {
    if (EGGS.has(name)) return; EGGS.add(name);
    found.textContent = `Secret ${EGGS.size} of 4`; found.classList.add('on'); clearTimeout(foundTimer);
    foundTimer = setTimeout(() => { found.classList.remove('on'); setTimeout(() => { if (!found.classList.contains('on')) found.textContent = ''; }, 400); }, 2200);
  }
  // 1. tap the empty table: a pinball drops and bounces off the headline and the cards
  let down = 0; stage.addEventListener('pointerdown', () => { down = scrollY; });
  stage.addEventListener('click', e => {
    if (!live || moved || picked >= 0 || bow || Math.abs(scrollY - down) > 8 || e.target.closest('.bar,button,a')) return;
    const el = e.target.closest('.card');
    if (el) { // the browser sometimes gives a tap on a card to a flat wrapper in front of its button (see .tilt in home.css): answer it here
      const i = cards.findIndex(c => c.el === el); if (phone.matches && Math.round(pos) !== i) { pos = i; return wake(); } return pick(i);
    }
    if (phone.matches && (e.clientX < 44 || e.clientX > G.W - 44) && Math.abs(local(e).y - G.y) < G.ch * G.s / 2) { // the edge of the next card is narrow: the whole 44 px answer
      const to = clamp(Math.round(pos) + (e.clientX < G.W / 2 ? -1 : 1), 0, N - 1); if (to !== Math.round(pos)) { pos = to; return wake(); }
    }
    FX.ball(e.clientX, e.clientY); egg('ball');
  });
  // 2. flick a card hard: it spins
  function spin(i, dir) {
    const c = cards[i]; pos = BD; c.spin = dir * .01; c.spinTo = dir * 720; c.v.y -= 420;
    FX.burst(G.W / 2 + c.p.x, c.p.y, 22, { wide: G.cw * c.p.s, up: 80 }); egg('spin');
  }
  // 3. tap the small crown five times: it rains crowns. 4. hold it, or type its name: the hand bows and the dust makes a crown
  const logo = $('#logo'); let taps = 0, tapTimer = 0, hold = 0, held = false;
  logo.addEventListener('click', () => {
    if (held) { held = false; return; }
    taps++; clearTimeout(tapTimer); tapTimer = setTimeout(() => taps = 0, 1400); crownHop(.5 + taps * .22);
    const r = $('svg', logo).getBoundingClientRect(); FX.burst(r.x + r.width / 2, r.y + 4, 3 + taps * 2, { up: 60 });
    if (taps === 5) { taps = 0; FX.rain(); egg('rain'); }
  });
  logo.addEventListener('pointerdown', () => { held = false; clearTimeout(hold); hold = setTimeout(() => { held = true; royal(); }, 800); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => logo.addEventListener(n, () => clearTimeout(hold)));
  logo.addEventListener('contextmenu', e => e.preventDefault());
  let bowTimer = 0;
  function royal() {
    if (!live || picked >= 0 || bow || scrollY > T.end * U + G.H * .3) return;
    bow = 1; ptr = null; hover = -1; FX.clear(); FX.gather(); crownHop(1.4); wake();
    clearTimeout(bowTimer); bowTimer = setTimeout(() => { bow = 0; egg('royal'); wake(); }, 2650);
  }
  let typed = '';
  addEventListener('keydown', e => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || !about.hidden || covered() || e.target.closest('input,textarea,select')) return;
    typed = (typed + e.key.toLowerCase()).slice(-5); if (typed === 'crown') { typed = ''; if (cur < .1) jewels.forEach((_, k) => setTimeout(() => hop(k), k * 90)); else royal(); }
  });

  /* ---------- a small hop now and then until the first tap ---------- */
  function idle(k = 0) {
    if (touched) return;
    if (atTop() && !document.hidden && !jewels.some(b => b.matches(':hover'))) hop([1, 0, 2][k % 3], .6);
    setTimeout(() => idle(k + 1), 2400);
  }

  /* ---------- start ---------- */
  // [data-rise] comes in on scroll and goes out once well out of sight, to come in again. The margin is wider than the shift, so no flicker at the edge
  let together = 0;
  const rises = new IntersectionObserver(es => es.forEach((e, n) => {
    if (!n) together = 0;
    if (!e.isIntersecting || e.target.classList.contains('in')) return;
    if (e.target.dataset.rise) e.target.style.setProperty('--d', together++ * 70 + 'ms'); // those arriving at once follow one another
    e.target.classList.add('in');
    $$('circle', e.target).forEach((c, k) => c.animate([{ transform: 'none', easing: UP }, { transform: 'translateY(-95%)', offset: .4, easing: DOWN }, { transform: 'translateY(8%)', offset: .75 }, { transform: 'none' }], { duration: 520, delay: 480 + k * 80 }));
  }), { threshold: .15 });
  const sinks = new IntersectionObserver(es => es.forEach(e => e.isIntersecting || e.target.classList.remove('in')), { rootMargin: '60px 0px' });
  $$('[data-rise]').forEach(el => { rises.observe(el); sinks.observe(el); });

  // the invitation under the hand only animates while it is on screen
  new IntersectionObserver(([e]) => e.target.classList.toggle('vis', e.isIntersecting)).observe($('#hint'));
  $$('.art img', hand).forEach(i => i.decode().catch(() => { }));
  measure(); draw(0); cards.forEach((c, i) => { flight(c, i, 0); Object.assign(c.p, c.t); drawCard(c, i); });
  wide.addEventListener('change', () => { build(); layout(); wantLight(); pics = null; if (baked) keep(null); wantBake(0); });
  Promise.race([Promise.all([...[500, 700, 800].map(w => document.fonts.load(w + ' 20px Archivo')), ]), wait(1500)]).then(() => {
    layout();
    addEventListener('scroll', () => {
      if (picked >= 0 && about.hidden && !covered() && Math.abs(scrollY - pickedAt) > 30) { if (performance.now() - pickedOn < 300) pickedAt = scrollY; else pick(-1, false); } // focus may still be bringing the card into view
      wake();
    }, { passive: true });
    let sized = 0; addEventListener('resize', () => { const a = G.cw, b = G.ch; layout(); if (G.cw !== a || G.ch !== b) { clearTimeout(sized); sized = setTimeout(() => { wantLight(); pics = null; if (baked) keep(null); wantBake(0); }, 250); } });
    arrive();
    // the browser does its own scrolling to the address once everything is loaded: put it right again
    let steered = false; const mine = () => { steered = true; }; ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(n => addEventListener(n, mine, { once: true, passive: true }));
    if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(() => { if (!steered && !covered()) arrive(); }, 60), { once: true });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      hero.classList.add('in');
      setTimeout(() => hero.classList.add('ready'), 1700); setTimeout(idle, 2150); setTimeout(prove, 700); setTimeout(wantBake, 1300);
      setTimeout(loadJewels, 1200); // pictures are fetched and decoded ahead of time and off the main thread, once the visitor pauses
      const later = () => { if (!atRest()) return setTimeout(later, 400); loadShots(); $$('img', shots).forEach(i => i.decode().catch(() => { })); };
      setTimeout(later, 2500);
    }));
  });
  }
})();
