// Card light: a small physically based renderer for the card surfaces, lit by a high dynamic range studio.
// It draws each card face flat, into a canvas that lives on that face. CSS still turns the card in 3D, and the
// shader is given the same rotation, so every pixel knows its real normal, its real view direction and what it reflects.
window.CardLight = (() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), D2R = Math.PI / 180;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rest = (ms = 0) => new Promise(r => setTimeout(r, ms));
  // Building happens in slices of a few milliseconds. moving() is true while the visitor scrolls or drags: wait then.
  function slicer(moving = () => false) {
    let began = performance.now();
    return async () => { if (performance.now() - began < 5 && !moving()) return; do await rest(moving() ? 120 : 0); while (moving()); began = performance.now(); };
  }

  /* ---------- 1. the studio, as linear radiance. x right, y up, z toward the viewer. 1 = paper white ---------- */
  const place = (az, el, roll) => { // a light facing the table: direction and its two axes
    const a = az * D2R, e = el * D2R, r = roll * D2R, c = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
    const u = [Math.cos(a), 0, -Math.sin(a)], v = [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)];
    return { c, u: u.map((x, i) => x * Math.cos(r) + v[i] * Math.sin(r)), v: v.map((x, i) => x * Math.cos(r) - u[i] * Math.sin(r)) };
  };
  const NEUTRAL = [1, .97, .92], WARM = [1, .8, .54], LAMP = [1, .66, .3];
  const LIGHTS = [
    { ...place(0, 13, 30), w: 1.3, h: .07, e: .04, L: 3.0, k: NEUTRAL, kind: 'box' },     // two broad soft bands, rising to the right: they run across the whole hand
    { ...place(0, -18, 30), w: 1.3, h: .04, e: .03, L: 2.4, k: WARM, kind: 'box' },
    { ...place(-31, 18, 9), w: .15, h: .2, e: .1, L: 3.5, k: NEUTRAL, kind: 'box' },        // softbox, upper left
    { ...place(29, 4, -6), w: .09, h: .34, e: .06, L: 3.2, k: NEUTRAL, kind: 'window' },    // tall window with bars, right
    { ...place(4, 39, -3), w: .5, h: .03, e: .03, L: 6, k: NEUTRAL, kind: 'box' },          // long tube, overhead
    { ...place(-7, 5, -11), w: .03, h: .3, e: .03, L: 1.8, k: NEUTRAL, kind: 'box' },       // two thin strips in front, so a card at rest has something to show
    { ...place(12, -5, 16), w: .025, h: .2, e: .025, L: 1.6, k: WARM, kind: 'box' },
    { ...place(-9, -35, 0), w: .062, h: .062, e: .012, L: 26, k: LAMP, kind: 'lamp' },      // three warm lamps, low
    { ...place(5, -41, 0), w: .046, h: .046, e: .01, L: 26, k: LAMP, kind: 'lamp' },
    { ...place(17, -37, 0), w: .055, h: .055, e: .012, L: 22, k: LAMP, kind: 'lamp' },
    { ...place(0, -56, 0), w: 1.1, h: .26, e: .06, L: 1.2, k: WARM, kind: 'box' },          // light bounced off the floor, for a card leaning back
    { ...place(-64, 2, 4), w: .12, h: .7, e: .1, L: 3, k: WARM, kind: 'box' },              // warm wall, far left
    { ...place(66, 12, -6), w: .24, h: .4, e: .14, L: 2.8, k: NEUTRAL, kind: 'box' },       // second softbox, far right
    { ...place(-108, 8, 0), w: .4, h: .7, e: .1, L: 5, k: WARM, kind: 'box' },              // rim lights, only seen at grazing angles
    { ...place(108, 8, 0), w: .4, h: .7, e: .1, L: 5, k: NEUTRAL, kind: 'box' }
  ];
  const FLAGS = [ // soft shade between the lights: this is what gives metal its contrast
    { ...place(0, 30, 30), w: .9, h: .06, e: .07, d: .4 }, { ...place(-50, 0, 8), w: .1, h: .6, e: .16, d: .28 }, { ...place(50, -4, 8), w: .1, h: .6, e: .16, d: .28 }, { ...place(0, -3, 30), w: 1.2, h: .09, e: .07, d: .5 }
  ];
  function radiance(x, y, z, o) {
    // the room: a dim warm bounce in front, darker walls behind, a dark table below
    const front = Math.exp(-((x * x) / 1.4 + (y - .06) ** 2 / .8)) * Math.max(0, z);
    let b = .66 + .12 * step(-.5, .9, y) + .28 * front; b *= .7 + .3 * step(-.95, -.1, y);
    for (const f of FLAGS) {
      const d = x * f.c[0] + y * f.c[1] + z * f.c[2]; if (d < .2) continue;
      const u = Math.abs(x * f.u[0] + y * f.u[1] + z * f.u[2]) / d, v = Math.abs(x * f.v[0] + y * f.v[1] + z * f.v[2]) / d;
      b *= 1 - f.d * (1 - step(f.w - f.e, f.w + f.e, u)) * (1 - step(f.h - f.e * 2, f.h + f.e * 2, v));
    }
    let r = b, g = b * .95, bl = b * .86;
    for (const l of LIGHTS) {
      const d = x * l.c[0] + y * l.c[1] + z * l.c[2]; if (d < .15) continue;
      const u = (x * l.u[0] + y * l.u[1] + z * l.u[2]) / d, v = (x * l.v[0] + y * l.v[1] + z * l.v[2]) / d;
      let m;
      if (l.kind === 'lamp') { const q = Math.hypot(u / l.w, v / l.h); m = (1 - step(.82, 1.06, q)) * (1.25 - .5 * q) + .035 * Math.exp(-q * .8); }
      else {
        m = (1 - step(l.w - l.e, l.w + l.e, Math.abs(u))) * (1 - step(l.h - l.e, l.h + l.e, Math.abs(v)));
        if (!m) continue;
        if (l.kind === 'window') { // two by five panes
          const pv = Math.abs(((v / l.h + 1) * 2.5) % 1 - .5), pu = Math.abs(u) / l.w;
          m *= step(.05, .1, pu) * (1 - step(.43, .47, pv)) * (.8 + .4 * step(-1, 1, v / l.h));
        } else m *= .72 + .45 * Math.exp(-((u / l.w - .15) ** 2 + (v / l.h - .2) ** 2) * 1.3); // hotter in the middle, like real diffusion cloth
      }
      const L = l.L * m; r += L * l.k[0]; g += L * l.k[1]; bl += L * l.k[2];
    }
    o[0] = r; o[1] = g; o[2] = bl;
  }

  /* ---------- 2. prefiltering: one blurrier copy per roughness step (GGX lobe) ---------- */
  // one room for every card, measured in heights of a card in the hand (so phones and computers see the same): the camera
  // stands EYE in front of the stage, the lights sit on a sphere of ROOM around its middle. The pointer carries the
  // room a little: SHIFT to either side of the stage moves it this far
  const EYE = 2.8, ROOM = 1.8, SHIFT = [.25, .15];
  const LEVELS = 7, roughAt = k => Math.pow(k / (LEVELS - 1), 1.5);
  async function studio(w0, pause = slicer()) {
    const o = [0, 0, 0], dir = (i, j, w, h, d) => { const a = (i + .5) / w * 2 * Math.PI - Math.PI, e = Math.PI / 2 - (j + .5) / h * Math.PI; d[0] = Math.sin(a) * Math.cos(e); d[1] = Math.sin(e); d[2] = Math.cos(a) * Math.cos(e); };
    const d = [0, 0, 0], h0 = w0 / 2, base = new Float32Array(w0 * h0 * 4);
    for (let j = 0, p = 0; j < h0; j++) {
      for (let i = 0; i < w0; i++, p += 4) { dir(i, j, w0, h0, d); radiance(d[0], d[1], d[2], o); base[p] = o[0]; base[p + 1] = o[1]; base[p + 2] = o[2]; base[p + 3] = 1; }
      await pause();
    }
    const box = [base]; // plain averages, so the lobe can be sampled with few taps and no noise
    for (let k = 1; k < 5; k++) {
      const s = box[k - 1], sw = w0 >> (k - 1), w = w0 >> k, h = h0 >> k, t = new Float32Array(w * h * 4);
      for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) for (let c = 0; c < 4; c++) { const a = (j * 2 * sw + i * 2) * 4 + c; t[(j * w + i) * 4 + c] = (s[a] + s[a + 4] + s[a + sw * 4] + s[a + sw * 4 + 4]) / 4; } await pause(); }
      box.push(t);
    }
    const out = [base];
    for (let k = 1; k < LEVELS; k++) {
      const rough = roughAt(k), a2 = rough ** 4, w = w0 >> k, h = h0 >> k, t = new Float32Array(w * h * 4), lod = Math.min(4, Math.max(0, k - 1)), S = box[lod], sw = w0 >> lod, sh = h0 >> lod;
      const taps = []; for (let n = 0; n < 48; n++) { let b = n, q = 0, f = .5; while (b) { q += f * (b & 1); b >>= 1; f /= 2; } const u = (n + .5) / 48, ct = Math.sqrt((1 - u) / (1 + (a2 - 1) * u)), st = Math.sqrt(1 - ct * ct), ph = 2 * Math.PI * q, nl = 2 * ct * ct - 1; if (nl > 0) taps.push([2 * ct * st * Math.cos(ph), 2 * ct * st * Math.sin(ph), nl]); }
      for (let j = 0, p = 0; j < h; j++) {
        for (let i = 0; i < w; i++, p += 4) {
          dir(i, j, w, h, d); const [x, y, z] = d, m = Math.hypot(x, z) || 1, tx = z / m, tz = -x / m, bx = y * tz, by = z * tx - x * tz, bz = -y * tx;
          let r = 0, g = 0, b = 0, W = 0;
          for (const [u, v, n] of taps) {
            const lx = x * n + tx * u + bx * v, ly = y * n + by * v, lz = z * n + tz * u + bz * v;
            const fx = (Math.atan2(lx, lz) / (2 * Math.PI) + .5) * sw - .5, fy = clamp(.5 - Math.asin(clamp(ly, -1, 1)) / Math.PI) * sh - .5;
            const x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0, xa = (x0 + sw) % sw, xb = (x0 + 1) % sw, ya = clamp(y0, 0, sh - 1) * sw, yb = clamp(y0 + 1, 0, sh - 1) * sw;
            const A = (ya + xa) * 4, B = (ya + xb) * 4, C = (yb + xa) * 4, E = (yb + xb) * 4, wa = (1 - ax) * (1 - ay) * n, wb = ax * (1 - ay) * n, wc = (1 - ax) * ay * n, we = ax * ay * n;
            r += S[A] * wa + S[B] * wb + S[C] * wc + S[E] * we; g += S[A + 1] * wa + S[B + 1] * wb + S[C + 1] * wc + S[E + 1] * we; b += S[A + 2] * wa + S[B + 2] * wb + S[C + 2] * wc + S[E + 2] * we; W += n;
          }
          t[p] = r / W; t[p + 1] = g / W; t[p + 2] = b / W; t[p + 3] = 1;
        }
        await pause();
      }
      out.push(t);
    }
    return out;
  }

  /* ---------- 3. material masks, drawn from the card art. red = gold foil, green = printed picture, neither = black ink ---------- */
  const CROWN = 'M11.4 35Q9 35 8.66 32.62L6.31 16.18Q6 14 7.7 15.39L15.76 21.99Q17 23 17.72 21.57L23.02 10.97Q24 9 24.98 10.97L30.28 21.57Q31 23 32.24 21.99L40.3 15.39Q42 14 41.69 16.18L39.34 32.62Q39 35 36.6 35Z';
  const JEWELS = [[6, 10], [24, 5], [42, 10]], GOLD = '#f00', INK = '#000', ART = '#0f0';
  const sheet = (w, h, k) => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.scale(c.width / w, c.height / h); return [c, g]; };
  function crown(g, x, y, w, color, line) {
    g.save(); g.translate(x, y); g.scale(w / 48, w / 48); const p = new Path2D(CROWN); JEWELS.forEach(([a, b]) => { p.moveTo(a + (line ? 3 : 3.5), b); p.arc(a, b, line ? 3 : 3.5, 0, 7); });
    if (line) { g.lineWidth = 1.5; g.lineJoin = 'round'; g.strokeStyle = color; g.stroke(p); } else { g.fillStyle = color; g.fill(p); } g.restore();
  }
  function words(g, text, x, y, size, em, align) { // y is the middle of the line box
    g.font = `800 ${size}px Archivo, sans-serif`; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const sp = em * size, own = 'letterSpacing' in g;
    if (own) g.letterSpacing = sp + 'px';
    const m = g.measureText(text), a = m.fontBoundingBoxAscent || size * .88, d = m.fontBoundingBoxDescent || size * .21, w = own ? m.width : m.width + sp * text.length;
    let px = align === 'center' ? x - w / 2 : x; const py = y + (a - d) / 2;
    if (own) { g.fillText(text, px, py); g.letterSpacing = '0px'; } else for (const c of text) { g.fillText(c, px, py); px += g.measureText(c).width + sp; }
  }
  const round = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  function backMask(o, slot) {
    const [c, g] = sheet(o.cw, o.ch, o.k); g.fillStyle = GOLD; g.fillRect(0, 0, o.cw, o.ch); g.scale(o.cw / 330, o.ch / 500); g.strokeStyle = g.fillStyle = INK;
    round(g, 20, 20, 290, 460, 14); g.lineWidth = 3; g.stroke();
    const f = new Path2D('M76 29H254V74H301V426H254V471H76V426H29V74H76Z'); g.lineWidth = 1.4; g.stroke(f);
    g.save(); g.clip(f); g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), r = i % 2 ? 112 : 104; g.moveTo(165 + x * r, 250 + y * r); g.lineTo(165 + x * 330, 250 + y * 330); }
    g.stroke(); g.restore(); g.lineWidth = 3; g.beginPath(); g.arc(165, 250, 96, 0, 7); g.stroke(); crown(g, 101, 200, 128, INK);
    for (const turn of [0, 1]) { g.save(); if (turn) { g.translate(330, 500); g.rotate(Math.PI); } crown(g, 35, 38, 31, INK); crown(g, 264, 38, 31, INK); g.restore(); }
    if (slot && !o.tags) { round(g, 58, 366, 214, 54, 8); g.fillStyle = GOLD; g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = INK; words(g, 'Coming soon', 165, 393, 31, -.03, 'center'); }
    if (slot && o.tags) for (const s of [0, 1]) { const x = s ? 258 : 29; g.fillStyle = GOLD; g.fillRect(x, 74, 43, 352); g.lineWidth = 1.4; g.strokeRect(x, 74, 43, 352); g.save(); g.translate(x + 21.5, 250); g.rotate(s ? Math.PI / 2 : -Math.PI / 2); g.fillStyle = INK; words(g, 'Coming soon', 0, 0, 31, -.03, 'center'); g.restore(); }
    return c;
  }
  function ballMask(o) {
    const [c, g] = sheet(o.cw, o.ch, o.k), iw = o.cw - 20, [w, h, cr, ch] = o.big ? [76, 66, 46, 34.5] : [62, 56, 37, 27.75];
    g.fillStyle = GOLD; g.fillRect(0, 0, o.cw, o.ch); round(g, 10, 10, iw, o.ch - 20, 11); g.fillStyle = ART; g.fill(); g.save(); g.clip();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(9 + w, 0); g.lineTo(9 + w, 9 + h - 14); g.arcTo(9 + w, 9 + h, 9 + w - 14, 9 + h, 14); g.lineTo(0, 9 + h); g.closePath(); g.fillStyle = GOLD; g.fill();
    crown(g, 9 + (w - 5 - cr) / 2, 9 + (h - 5 - ch) / 2, cr, INK); g.restore(); return c;
  }
  function plateMask(o) { // the name plate, which slides up when the card opens
    const w = o.cw - 20, [c, g] = sheet(w, 90, o.k); g.fillStyle = GOLD; g.fillRect(0, 0, w, 4); words(g, o.title, 16, 45, o.name, o.slim ? -.02 : -.05); if (!o.slim) crown(g, w - 52, 31.5, 36, GOLD); return c;
  }
  function soonMask(o) {
    const [c, g] = sheet(o.cw, o.ch, o.k), iw = o.cw - 20; g.fillStyle = GOLD; g.fillRect(0, 0, o.cw, o.ch); round(g, 10, 10, iw, o.ch - 20, 11); g.fillStyle = INK; g.fill();
    crown(g, 32, 32, 30, GOLD); const top = 10 + o.soon.y, bw = (iw - 44) * .68, bh = bw * 37 / 50, mid = (54.5 + top) / 2, u = bw / 50;
    crown(g, o.cw / 2 - bw / 2 + u, mid - bh / 2, 48 * u, GOLD, 1); g.fillStyle = GOLD;
    const lh = 47 * .92; if (o.soon.h > lh * 1.5) { words(g, 'Coming', 32, top + lh / 2, 47, -.05); words(g, 'soon', 32, top + lh * 1.5, 47, -.05); } else words(g, 'Coming soon', 32, top + lh / 2, 47, -.05);
    return c;
  }
  function artSheet(o) { const [c, g] = sheet(o.cw, o.ch, o.k), w = o.cw - 20, h = w * 16 / 9; g.imageSmoothingQuality = 'high'; g.drawImage(o.img, 10, 10 - h * o.crop, w, h); return c; }

  /* ---------- 4. surface: normal (rg), roughness (b), slow unevenness (a). Tiles. ---------- */
  async function grain(pause) { // red, green: fine brushing and linen height; blue: scuffs; alpha: slow waves
    const n = 256, d = new Uint8Array(n * n * 4); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const noise = (cx, cy) => { const g = Array.from({ length: cx * cy }, rnd); return (x, y) => { const fx = x / n * cx, fy = y / n * cy, x0 = Math.floor(fx), y0 = Math.floor(fy), a = step(0, 1, fx - x0), b = step(0, 1, fy - y0), q = (i, j) => g[((j + cy) % cy) * cx + (i + cx) % cx]; return (q(x0, y0) * (1 - a) + q(x0 + 1, y0) * a) * (1 - b) + (q(x0, y0 + 1) * (1 - a) + q(x0 + 1, y0 + 1) * a) * b; }; };
    const hair = noise(12, 256), hair2 = noise(4, 128), sc = noise(20, 20), sc2 = noise(60, 60), wave = noise(3, 3), wave2 = noise(6, 6);
    for (let y = 0, p = 0; y < n; y++, await pause()) for (let x = 0; x < n; x++, p += 4) {
      d[p] = 255 * (.65 * hair(x, y) + .35 * hair2(x, y));
      d[p + 1] = 255 * (.5 + .25 * Math.sin(x / n * 2 * Math.PI * 64) * (.6 + .8 * sc2(x, y)) + .25 * Math.sin(y / n * 2 * Math.PI * 64) * (.6 + .8 * sc2(y, x))) | 0;
      d[p + 2] = 255 * (.6 * sc(x, y) + .4 * sc2(x, y)); d[p + 3] = 255 * (.7 * wave(x, y) + .3 * wave2(x, y));
    }
    return d;
  }

  const VS = `#version 300 es
  out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0,1); }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2D;
  in vec2 uv; out vec4 o;
  uniform mat3 M; uniform vec3 at, hub; uniform float zoom, eye, radius, plate, wordsH, hasArt, seed, face; uniform vec2 size;
  uniform sampler2D mask, plateMask, art, grain, env;
  const float PI=3.14159265; const vec3 GOLD=vec3(1.,.445,.0103);
  vec3 P; // where this pixel really is on the stage
  // the lights are not infinitely far: follow the reflected ray from the pixel to the wall of the room, and look up the
  // direction of that spot as seen from the middle. So each light has one place, and neighbouring cards agree on it
  vec3 studio(vec3 d,float r){ vec3 h=P-hub; float b=dot(h,d); d=normalize(h+d*(sqrt(max(b*b-dot(h,h)+radius*radius,0.))-b)); vec2 q=vec2(atan(d.x,d.z)/(2.*PI)+.5,.5+asin(clamp(d.y,-1.,1.))/PI); return textureLod(env,q,6.*pow(r,.6667)).rgb; } // d.y points down the page
  vec2 mat(vec2 p){ // gold, picture
    vec2 m=texture(mask,p/size).rg;
    if(hasArt>.5){ float top=size.y-10.-mix(86.,wordsH,plate), y=p.y-top; vec2 b=min(p-10.,size-10.-p); float in_=step(0.,min(b.x,b.y))*step(0.,y);
      vec2 cr=vec2(11.)-min(b,vec2(11.)); in_*=1.-smoothstep(10.5,11.5,length(cr)); 
      float g=y<90.?texture(plateMask,vec2((p.x-10.)/(size.x-20.),y/90.)).r:0.; m=mix(m,vec2(g,0.),in_); }
    return m; }
  void main(){
    vec2 p=uv*size, c=p-size*.5; vec2 m=mat(p); float e=1.;
    // height of the print: the foil is pressed a little below the ink, so every line has a lip
    vec2 lip=vec2(mat(p+vec2(e,0)).x-mat(p-vec2(e,0)).x,mat(p+vec2(0,e)).x-mat(p-vec2(0,e)).x);
    P=M*vec3(c*zoom,0.)+at;
    // slow unevenness belongs to the place on the stage, not to the card, so it runs on from one card to the next
    vec2 w=P.xy*vec2(.8,.9)/radius;
    vec4 fine=texture(grain,p/vec2(256.)+seed), slow=texture(grain,w);
    float px=1./256.; float hx=texture(grain,p/256.+seed+vec2(px,0)).g-fine.g, hy=texture(grain,p/256.+seed+vec2(0,px)).g-fine.g;
    float sx=texture(grain,w+vec2(.02,0)).a-slow.a, sy=texture(grain,w+vec2(0,.02)).a-slow.a;
    // the slope of the surface: a slight bend, slow unevenness, linen, brushing, lips and a rounded edge
    // the bend is only a hint, and only from top to bottom: across, it would break the lights between one card and the next
    vec2 s=vec2(0., c.y/size.y*-.05);
    s+=vec2(sx,sy)*.12;
    float gold=m.x, pic=m.y, ink=clamp(1.-gold-pic,0.,1.);
    s+=vec2(hx,hy)*(gold*.012+ink*.07+pic*.007); s.y+=(fine.r-.5)*.022*gold;
    s-=lip*.16;
    vec2 q=abs(c)-size*.5+20.; float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-20.; vec2 gd=q.x>0.&&q.y>0.?normalize(q):(q.x>q.y?vec2(1,0):vec2(0,1));
    float rim=smoothstep(-6.,-.4,sd); s+=gd*sign(c)*rim*rim*1.1;
    vec3 N=normalize(M*vec3(s,1.));
    vec3 V=normalize(vec3(0,0,eye)-P); float nv=clamp(dot(N,V),.02,1.); vec3 R=reflect(-V,N);
    float side=smoothstep(.02,.5,face); // face: how much of the card is turned to us. Nearly edge-on, everything would mirror the pale rim lights, so it falls into shade instead
    float fres=pow(1.-nv,5.)*side;
    // gold foil: polished, with a light horizontal brushing that drags reflections a little up and down
    float rg=.045+.035*fine.b*fine.b+.025*fine.r; vec3 T=normalize(M*vec3(0,1,0)); vec3 G=vec3(0);
    G+=studio(R,rg)*.4; G+=(studio(normalize(R+T*.022),rg)+studio(normalize(R-T*.022),rg))*.2; G+=(studio(normalize(R+T*.05),rg+.04)+studio(normalize(R-T*.05),rg+.04))*.1;
    vec3 Fg=GOLD+(1.-GOLD)*fres; float lum=dot(G,vec3(.3,.6,.1));
    // metal keeps its own hue around full brightness, and only a real light washes it toward pale gold the way film does,
    // never toward lemon or white. Shade is held up and leans to orange: dimmed evenly, gold turns olive and brown
    float wash=1.-exp(-max(lum-1.15,0.)*.55), lit=lum<1.?1.-(1.-lum)*.65:min(lum,1.04); vec3 cg=G/max(lum,.001)*Fg*lit; cg.g*=1.-max(1.-lit,0.)*.6; cg=mix(cg,vec3(1.,.77,.36)+.12*smoothstep(3.,8.,lum),wash*.9);
    // black ink: matte, almost no reflection until it is seen from the side
    vec3 amb=studio(N,1.); vec3 ci=vec3(.0026,.0026,.0024)*(.6+amb*.4)+studio(R,.55)*(.0011+.2*fres);
    // the picture: print under a clear coat
    vec3 a=texture(art,uv).rgb; float al=dot(amb,vec3(.33)); vec3 cp=a*(.8+.2*clamp(al,0.,1.3)); float rc=.03+.03*fine.b; float Fc=.042+.958*fres;
    vec3 coat=studio(R,rc); coat*=coat/(coat+.9); // the dim room barely shows in clear varnish, the lights do
    cp=cp*(1.-Fc)+coat*Fc*.72; // held back a little: a flat card shows each light large, and the picture has to stay readable 
    cg=mix(GOLD*.42,cg,side);
    vec3 col=cg*gold+ci*ink+cp*pic*mix(.45,1.,side);
    col=mix(col,col*.8,abs(lip.x+lip.y)*.25*gold);
    // tone map: straight up to .85, then a soft shoulder per channel, so mid gold stays exactly the brand colour
    vec3 hi=.85+.15*(1.-exp(-(col-.85)/.32)); col=mix(col,hi,step(.85,col));
    col=mix(col*12.92,1.055*pow(max(col,0.),vec3(1./2.4))-.055,step(.0031308,col));
    float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5; o=vec4(col+n/255.,1.);
  }`;

  /* ---------- 5. the renderer ---------- */
  async function create(o) {
    const cv = document.createElement('canvas'); let W = Math.round(o.cw * o.k), H = Math.round(o.ch * o.k); cv.width = W; cv.height = H;
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const pause = slicer(o.moving), many = gl.getExtension('KHR_parallel_shader_compile');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); const fs = sh(gl.FRAGMENT_SHADER, FS); gl.attachShader(pr, fs); gl.linkProgram(pr); await rest();
    while (many && !gl.getProgramParameter(pr, many.COMPLETION_STATUS_KHR)) await rest(30);
    await pause();
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('card light off:', gl.getShaderInfoLog(fs)); return null; }
    gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray()); const U = n => gl.getUniformLocation(pr, n), u = {};
    ['M', 'at', 'hub', 'zoom', 'eye', 'radius', 'plate', 'wordsH', 'hasArt', 'seed', 'face', 'size'].forEach(n => u[n] = U(n));
    ['mask', 'plateMask', 'art', 'grain', 'env'].forEach((n, i) => gl.uniform1i(U(n), i));
    const tex = (unit, wrap, min) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, unit === 4 ? gl.CLAMP_TO_EDGE : wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    const picture = (c, unit, fmt = gl.RGBA8) => { const t = tex(unit, gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, gl.RGBA, gl.UNSIGNED_BYTE, c); return t; };
    // half float needs no extension in WebGL 2, neither to upload nor to filter
    const e0 = o.small ? 256 : 512, maps = o.maps || await studio(e0, pause);
    tex(4, gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texStorage2D(gl.TEXTURE_2D, LEVELS, gl.RGBA16F, e0, e0 / 2);
    maps.forEach((m, i) => gl.texSubImage2D(gl.TEXTURE_2D, i, 0, 0, e0 >> i, e0 / 2 >> i, gl.RGBA, gl.FLOAT, m));
    tex(3, gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, await grain(pause)); gl.generateMipmap(gl.TEXTURE_2D);
    const masks = {}, add = async (name, draw, unit, fmt) => { await pause(); const c = draw(); await pause(); masks[name] = picture(c, unit, fmt); };
    await add('back', () => backMask(o, false), 0); await add('slot', () => backMask(o, true), 0); await add('ball', () => ballMask(o), 0); await add('soon', () => soonMask(o), 0);
    await add('plate', () => plateMask(o), 1); await add('art', () => artSheet(o), 2, gl.SRGB8_ALPHA8); await pause();
    if (gl.getError()) return null;
    gl.uniform2f(u.size, o.cw, o.ch); gl.uniform1f(u.wordsH, o.words); gl.viewport(0, 0, W, H);
    let dead = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; o.lost && o.lost(); });
    const m9 = new Float32Array(9);
    // kind: back, slot, ball, soon. Angles in degrees, exactly as CSS applies them. x, y: card centre from the middle of the stage.
    // unit: height of a card in the hand. mx, my: the pointer from the middle of the stage, -1 to 1
    function draw(to, kind, a) {
      if (dead || gl.isContextLost()) return false;
      if (to.width !== W || to.height !== H) { to.width = W; to.height = H; }
      const z = a.r * D2R, x = a.rx * D2R, y = a.ry * D2R, cz = Math.cos(z), sz = Math.sin(z), cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y);
      // rotateZ * rotateX * rotateY, columns
      m9.set([cz * cy - sz * sx * sy, sz * cy + cz * sx * sy, -cx * sy, -sz * cx, cz * cx, sx, cz * sy + sz * sx * cy, sz * sy - cz * sx * cy, cx * cy]);
      gl.uniformMatrix3fv(u.M, false, m9); gl.uniform3f(u.at, a.x, a.y, 0); gl.uniform1f(u.zoom, a.s);
      gl.uniform1f(u.eye, EYE * a.unit); gl.uniform1f(u.radius, ROOM * a.unit); gl.uniform3f(u.hub, -(a.mx || 0) * SHIFT[0] * a.unit, -(a.my || 0) * SHIFT[1] * a.unit, 0); gl.uniform1f(u.plate, a.plate || 0); gl.uniform1f(u.hasArt, kind === 'ball' ? 1 : 0); gl.uniform1f(u.seed, a.seed || 0); gl.uniform1f(u.face, a.face === undefined ? 1 : a.face);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, masks[kind]);
      const pen = to.pen || (to.pen = to.getContext('2d', { alpha: false }));
      if (a.band) { // one strip of the card, [from, to] as parts of its height: small pieces for slow machines
        const y0 = Math.round(a.band[0] * H), h = Math.round(a.band[1] * H) - y0;
        gl.enable(gl.SCISSOR_TEST); gl.scissor(0, H - y0 - h, W, h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
        pen.drawImage(cv, 0, y0, W, h, 0, y0, W, h); return true;
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3); pen.drawImage(cv, 0, 0); return true;
    }
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const size = q => { W = cv.width = Math.round(o.cw * o.k * q); H = cv.height = Math.round(o.ch * o.k * q); gl.viewport(0, 0, W, H); };
    return { draw, size, maps, renderer: () => gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER), free: () => { dead = true; const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); } };
  }
  // what a move or a shift of the room is worth as a lean of the card, in degrees: for the pictures drawn ahead
  const lean = { move: (1 / EYE + 1 / ROOM) / 2 / D2R, shift: SHIFT[0] / ROOM / 2 / D2R };
  return { create, studio, lean };
})();
