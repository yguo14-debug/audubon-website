const Q_INTRO = new URLSearchParams(location.search);
const CYCLE = (Q_INTRO.get('cycle') || '').split(',').filter(Boolean).map(decodeURIComponent), CYCLE_T = +(Q_INTRO.get('ct') || 0.9);
// ORNITOGRAPHY · the Audubon typeface in motion
// Every letter is the Skeleton centre line (one continuous line, round turns), read as a bird's flight.
// Along that line the bird is drawn frame by frame, like Xavi Bou's stacked photographs.
//   MODES     Combine (Cruise & Turn · Flap & Glide · Take-off & Landing · Forming Up) · Murmur · Spine / Flight · Helix · Vertebra · Vertebra · grid · Vertebra · flock · Skein · Feather · Trails · Take-off · Line
//   DENSITY   dense flock → scattered birds (gaps, drift off the path, dropped frames)
//   FLIGHT    spine → ripple: identical vertebra-like frames → a wingbeat that ripples along the path
// Paste this whole file into the p5.js editor's sketch.js (replace what is there). Works with p5.js 1.x and 2.x.
// Keys: S = save PNG

// ---------- glyphs (cap height 200, y down) ----------
const R = 20;
const GLYPHS = {
  A: [[[5,199], [[44,141,R,1],[113,180,R,-1],[71,22,R,-1]], [32,88]]],
  B: [[[0,200], [[R,R,R,1],[72,47,47,1],[30,100,6,-1],[76,153,47,1]], [25,200]]],
  C: [[{c: [72,72,70,-1], a: -42}, [], {c: [72,128,70,-1], a: 42}]],
  D: [[[0,200], [[R,R,R,1],[70,60,60,1],[70,140,60,1]], [25,200]]],
  E: [[[120,0], [[R,R,R,-1],[R,200-R,R,-1]], [120,200]], [[25,100], [], [95,100]]],
  F: [[[120,0], [[R,R,R,-1]], [0,200]], [[25,100], [], [95,100]]],
  G: [[{c: [72,72,70,-1], a: -42}, [[72,128,70,-1],[126,112,16,-1]], [86,96]]],
  H: [[[0,0], [], [0,200]], [[120,0], [], [120,200]], [[0,120], [[60,100,R,1]], [120,120]]],
  I: [[[0,0], [], [0,200]]],
  J: [[[110,0], [[70,160,40,1]], [30,150]]],
  K: [[[0,0], [], [0,200]], [[115,0], [[35,100,15,-1]], [120,200]]],
  L: [[[0,0], [[R,200-R,R,-1]], [115,200]]],
  M: [[[0,200], [[R,R,R,1],[75,200-R,R,-1],[130,R,R,1]], [150,200]]],
  N: [[[0,200], [[R,R,R,1],[100,200-R,R,-1]], [120,0]]],
  O: [[{c: [72,72,70,-1], a: -58}, [[72,128,70,-1]], {c: [72,72,70,-1], a: -38}]],
  P: [[[0,200], [[R,R,R,1],[70,55,55,1]], [20,110]]],
  Q: [[{c: [72,72,70,-1], a: -58}, [[72,128,70,-1]], {c: [72,72,70,-1], a: -38}], [[88,150], [], [150,214]]],
  R: [[[0,200], [[R,R,R,1],[70,55,55,1]], [20,110]], [[50,110], [], [120,200]]],
  S: [[{c: [64,46,44,-1], a: -22}, [], {c: [74,154,46,1], a: 158}]],
  T: [[[0,0], [], [130,0]], [[65,0], [], [65,200]]],
  U: [[[0,0], [[60,140,60,-1]], [120,0]]],
  V: [[[0,0], [[60,200-R,R,-1]], [120,0]]],
  W: [[[0,0], [[40,200-R,R,-1],[80,40,R,1],[120,200-R,R,-1]], [160,0]]],
  X: [[[0,0], [], [120,200]], [[120,0], [], [0,200]]],
  Y: [[[0,0], [[60,90,R,-1]], [120,0]], [[60,110], [], [60,200]]],
  Z: [[[0,0], [[110,R,R,1],[10,200-R,R,-1]], [120,200]]],
};

// ---------- state ----------
let built = {}, ui = {}, ink = null, clock = 0, gridMask = null, gridSc = 1;

function setup() {
  const Q0 = new URLSearchParams(location.search);   // ?cw=1000&ch=1000 → fixed canvas (for frame export)
  createCanvas(+(Q0.get('cw') || windowWidth), +(Q0.get('ch') || (Q0.get('ui') === '0' ? windowHeight : windowHeight - 70)));
  pixelDensity(2);
  built = buildAll();
  ui.text = control('Text', createInput('AUDUBON'));
  ui.mode = control('Mode', createSelect());
  ['Combine', 'Murmur', 'Spine / Flight', 'Helix', 'Vertebra', 'Vertebra · grid', 'Vertebra · flock', 'Skein', 'Feather', 'Trails', 'Take-off', 'Line'].forEach(o => ui.mode.option(o));
  // COMBINE: several flights inside one letter — each combination is a real flight behaviour, with a fixed pair of modes
  ui.rule = control('Combine', createSelect());
  COMBOS.forEach(o => ui.rule.option(o));
  // BASE: the letters' centre lines — from the new OTF (Ornitography Skeleton Logo) or the older hand-built skeleton
  ui.base = control('Base', createSelect());
  if (typeof OTF_GLYPHS !== 'undefined') { ui.base.option('OTF · Skeleton Logo'); }
  ui.base.option('Skeleton (old)');
  ui.base.changed(() => { built = buildAll(); });
  built = buildAll();
  ui.view = control('View', createSelect());
  ['Word', 'A–Z'].forEach(o => ui.view.option(o));
  ui.density = control('Density · dense → scattered', createSlider(0, 1, 0.35, 0.01));
  ui.flight = control('Flight · spine → ripple', createSlider(0, 1, 0.5, 0.01));
  ui.wing = control('Wing', createSlider(4, 30, 13, 0.5));
  ui.animate = control('', createCheckbox('Fly', true));
  ui.invert = control('', createCheckbox('White on black', false));
  const q = new URLSearchParams(location.search);   // e.g. ?mode=Spine%20/%20Flight&view=A–Z&text=HAWK
  if (q.get('mode')) { ui.mode.selected(q.get('mode')); }
  if (q.get('view')) { ui.view.selected(q.get('view')); }
  if (q.get('rule')) { ui.rule.selected(q.get('rule')); }
  if (q.get('text')) { ui.text.value(q.get('text')); }
  ['density', 'flight', 'wing'].forEach(k => { if (q.get(k)) { ui[k].value(+q.get(k)); } });
  if (q.get('fly') === '0') { ui.animate.checked(false); }
  if (q.get('t')) { clock = +q.get('t'); }
  window.__renderAt = async (t) => { noLoop(); ui.animate.checked(false); clock = t; await redraw(); return document.querySelector('canvas').toDataURL('image/png'); };
  makeInk();
}

function makeInk() {
  ink = createGraphics(width, height);
  ink.pixelDensity(2);
}

function draw() {
  if (width < 2 || height < 2 || !ink || ink.width < 2) { return; }
  if (ui.animate.checked()) { clock += deltaTime / 1000; }
  let paper = ui.invert.checked() ? 10 : 255, tone = ui.invert.checked() ? 245 : 15;
  if (Q_INTRO.get('bg')) { paper = color('#' + Q_INTRO.get('bg')); } if (Q_INTRO.get('ink')) { tone = color('#' + Q_INTRO.get('ink')); }
  if (CYCLE.length) { const k = Math.floor(clock / CYCLE_T) % CYCLE.length; if (ui.mode.value() !== CYCLE[k]) { ui.mode.selected(CYCLE[k]); } }
  background(paper);
  ink.clear();
  const grid = ui.mode.value() === 'Vertebra · grid', flock = ui.mode.value() === 'Vertebra · flock';
  if (grid || flock) { startGrid(flock); }
  ink.push();
  if (ui.view.value() === 'A–Z') { alphabet(tone); } else { word(ui.text.value().toUpperCase(), tone); }
  ink.pop();
  if (grid) { gridDots(tone); }
  if (flock) { flockBirds(tone); }
  image(ink, 0, 0, width, height);
}

// ---------- layout ----------
function useOTF() { return typeof OTF_GLYPHS !== 'undefined' && (!ui.base || ui.base.value().startsWith('OTF')); }
function track() { return useOTF() ? 0 : 46; }   // OTF: advance widths already carry the logo spacing
function wordWidth(w) {
  let x = 0;
  for (const ch of w) { x += (built[ch] ? built[ch].x1 - built[ch].x0 : 80) + track(); }
  return x - track();
}
function word(txt, tone) {
  const lines = txt.split('|').map(s => s.trim()).filter(s => s.length > 0);
  if (!lines.length) { return; }
  const lh = 320, ws = lines.map(wordWidth);
  const sc = Math.min(width * 0.82 / Math.max(...ws), height * 0.62 / (lines.length * lh - 120));
  lines.forEach((l, i) => {
    let x = -ws[i] / 2;
    for (const ch of l) {
      const g = built[ch];
      if (!g) { x += 80 + track(); continue; }
      const ox = width / 2 + (x - g.x0) * sc;
      const oy = height / 2 + (i * lh - (lines.length * lh - 120) / 2) * sc;
      glyph(g, ox, oy, sc, tone, ch.charCodeAt(0));
      x += g.x1 - g.x0 + track();
    }
  });
}
function alphabet(tone) {
  const chars = Object.keys(built), cols = width > 900 ? 7 : 4, rows = Math.ceil(chars.length / cols);
  const cw = width / cols, chh = height / rows, sc = Math.min(cw * 0.55 / 160, chh * 0.55 / 200);
  chars.forEach((c, i) => {
    const g = built[c], x = (i % cols) * cw, y = Math.floor(i / cols) * chh;
    glyph(g, x + cw / 2 - (g.x0 + g.x1) / 2 * sc, y + chh / 2 - 100 * sc, sc, tone, c.charCodeAt(0));
  });
}

// ---------- one letter: every stroke is a flight path ----------
function glyph(g, ox, oy, sc, tone, seed) {
  const mode = ui.mode.value();
  if (mode === 'Vertebra · grid') { gridGlyph(g, ox, oy, sc); return; }
  if (mode === 'Vertebra · flock') { flockGlyph(g, ox, oy, sc); return; }
  ink.push();
  ink.translate(ox, oy);
  ink.scale(sc);
  const ctx = ink.drawingContext;
  if (mode === 'Combine') {
    g.paths.forEach((p, k) => {
      combineParts(p, k).forEach((part, j) => { drawOne(part.mode, part.p, sc, tone, seed * 7 + k * 5 + j, ctx); });
    });
    ink.pop();
    return;
  }
  if (mode === 'Vertebra') { ctx.globalCompositeOperation = 'xor'; }
  g.paths.forEach((p, k) => {
    if (mode === 'Line') { drawLine(p, sc, tone); }
    else if (mode === 'Helix') { drawHelix(p, sc, tone, seed * 7 + k); }
    else if (mode === 'Vertebra') { drawVertebra(p, tone, seed * 7 + k); }
    else if (mode === 'Murmur') { drawMurmur(p, sc, tone, seed * 7 + k); }
    else if (mode === 'Skein') { drawSkein(p, sc, tone, seed * 7 + k); }
    else if (mode === 'Feather') { drawFeather(p, sc, tone, seed * 7 + k); }
    else if (mode === 'Trails') { drawTrails(p, sc, tone, seed * 7 + k); }
    else if (mode === 'Take-off') { drawTakeoff(p, sc, tone, seed * 7 + k); }
    else { drawSpine(p, sc, tone, seed * 7 + k); }
  });
  ctx.globalCompositeOperation = 'source-over';
  ink.pop();
}

// ---------- COMBINE: several flights in one letter ----------
function drawOne(mode, p, sc, tone, seed, ctx) {
  if (mode === 'Vertebra') { ctx.globalCompositeOperation = 'xor'; drawVertebra(p, tone, seed); ctx.globalCompositeOperation = 'source-over'; }
  else if (mode === 'Line') { drawLine(p, sc, tone); }
  else if (mode === 'Helix') { drawHelix(p, sc, tone, seed); }
  else if (mode === 'Murmur') { drawMurmur(p, sc, tone, seed); }
  else if (mode === 'Skein') { drawSkein(p, sc, tone, seed); }
  else if (mode === 'Feather') { drawFeather(p, sc, tone, seed); }
  else if (mode === 'Trails') { drawTrails(p, sc, tone, seed); }
  else if (mode === 'Take-off') { drawTakeoff(p, sc, tone, seed); }
  else { drawSpine(p, sc, tone, seed); }
}
// a piece of a path, from point a to point b, shaped like a whole path so every mode can draw it
function subPath(p, a, b) { return { pts: p.pts.slice(a, b + 1), len: b - a }; }
// The four combinations — each one a flight behaviour, each with a fixed pair of modes:
//   Cruise & Turn       straight runs = Skein (geese cruise in formation) · turns = Murmur (the flock bunches up to turn)
//   Flap & Glide        alternating parts = Spine (flapping) · Line (gliding, wings still) — intermittent flight
//   Take-off & Landing  the two ends of every stroke = Take-off (birds lift off / settle) · the middle = Spine (in flight)
//   Forming Up          the first half = Murmur (a loose flock) · the second half = Skein (the flock has formed its V)
const COMBOS = ['Cruise & Turn', 'Flap & Glide', 'Take-off & Landing', 'Forming Up'];
function combineParts(p, k) {
  const rule = ui.rule ? ui.rule.value() : COMBOS[0];
  const n = p.pts.length - 1, out = [];
  if (n < 2) { return [{ mode: 'Spine / Flight', p: p }]; }
  const cut = (marks, modes) => marks.slice(0, -1).map((m, i) => ({ mode: modes[i], p: subPath(p, Math.round(m * n), Math.round(marks[i + 1] * n)) }));
  if (rule === 'Flap & Glide') {
    const step = 55, parts = Math.max(1, Math.round(n / step)), len = n / parts;
    for (let i = 0; i < parts; i++) {
      out.push({ mode: i % 2 ? 'Line' : 'Spine / Flight', p: subPath(p, Math.round(i * len), Math.round((i + 1) * len)) });
    }
    return out;
  }
  if (rule === 'Take-off & Landing') { return cut([0, 0.22, 0.78, 1], ['Take-off', 'Spine / Flight', 'Take-off']); }
  if (rule === 'Forming Up') { return cut([0, 0.5, 1], ['Murmur', 'Skein']); }
  const A = 'Skein', B = 'Murmur';
  // Cruise & Turn: measure how much the direction changes around each point
  const turn = [], w = 5;
  for (let i = 0; i <= n; i++) {
    const a = p.pts[Math.max(0, i - w)], b = p.pts[Math.min(n, i + w)];
    turn.push(Math.acos(Math.max(-1, Math.min(1, a.tx * b.tx + a.ty * b.ty))) > 0.12);
  }
  // runs of the same kind; very short runs are folded into the run before them
  const runs = [];
  let start = 0;
  for (let i = 1; i <= n + 1; i++) {
    if (i === n + 1 || turn[i] !== turn[start]) {
      const end = Math.min(n, i);
      if (runs.length && end - start < 6) { runs[runs.length - 1].b = end; }
      else { runs.push({ a: start, b: end, turn: turn[start] }); }
      start = i;
    }
  }
  return runs.map(r => ({ mode: r.turn ? B : A, p: subPath(p, r.a, r.b) }));
}

// where the frames fall along a path; dense = tight even spacing, scattered = wide, irregular, some missing
function frames(p, seed, k) {
  const d = ui.density.value(), out = [];
  const gapStep = (2.2 + 15 * d * d) * (k || 1);
  let s = hash(seed) * gapStep, i = 0;
  while (s < p.len) {
    const r1 = hash(seed * 31 + i), r2 = hash(seed * 57 + i * 3);
    if (r1 > 0.85 * d * d) {
      const q = at(p, s);
      const drift = (r2 - 0.5) * 2 * 22 * d * d;     // scattered birds leave the line a little
      out.push({ x: q.x - q.ty * drift, y: q.y + q.tx * drift, tx: q.tx, ty: q.ty, s: s, i: i });
    }
    s += gapStep * (1 + (hash(seed * 13 + i) - 0.5) * 1.2 * d);
    i++;
  }
  return out;
}

function drawLine(p, sc, tone) {
  ink.noFill(); ink.stroke(tone); ink.strokeWeight(10); ink.strokeCap(ROUND); ink.strokeJoin(ROUND);
  ink.beginShape();
  for (const q of p.pts) { ink.vertex(q.x, q.y); }
  ink.endShape();
}

// SPINE → RIPPLE: each frame is one bird seen from above, wings spread across the path.
// flight 0: every frame identical, a straight rib (a spine); flight 1: the wings beat, bend and swing from frame to frame (a ripple)
function drawSpine(p, sc, tone, seed) {
  const f = ui.flight.value(), W = ui.wing.value(), per = 60;
  ink.noFill(); ink.stroke(tone); ink.strokeWeight(Math.max(0.6, 1.3 / sc * 2)); ink.strokeCap(ROUND);
  for (const fr of frames(p, seed)) {
    const ph = fr.s / per * TWO_PI - clock * 4;
    const beat = Math.sin(ph);
    const nx = -fr.ty, ny = fr.tx;
    const sway = f * W * 0.55 * Math.sin(ph * 0.5);                   // the whole bird drifts side to side: ripple
    const span = W * (1 - f * 0.35 * (1 - beat) * 0.5);               // wings fold a little on the downstroke
    ink.beginShape();
    for (let k = -6; k <= 6; k++) {
      const u = k / 6;
      const along = f * W * 0.7 * beat * (1 - u * u) - f * W * 0.25 * Math.abs(u); // bend into a wing curve
      ink.vertex(fr.x + nx * (u * span + sway) + fr.tx * along, fr.y + ny * (u * span + sway) + fr.ty * along);
    }
    ink.endShape();
  }
}

// HELIX: side view of the wingbeat — a striped fan above the path (near wing) and a smaller one below (far wing),
// pinched into a knot each time the wing turns edge-on. Later frames cover earlier ones.
function drawHelix(p, sc, tone, seed) {
  const W = ui.wing.value() * 1.6, per = 26 + 60 * ui.flight.value();
  const fr = frames(p, seed);
  for (const q of fr) {
    const ph = q.s / per * TWO_PI - clock * 3 + seed;
    helixFrame(q, ph, W, tone, sc);
  }
}
function helixFrame(q, ph, W, tone, sc) {
  const u = (((ph % TWO_PI) + TWO_PI) % TWO_PI) / PI;
  const near = u < 1, v = near ? u : u - 1;
  const open = Math.pow(Math.sin(PI * v), 0.55), len = W * open * (near ? 1 : 0.72);
  const a = near ? lerp(-PI + 0.11, -PI * 0.3 - 0.09, v) : lerp(PI * 0.3 + 0.09, PI - 0.11, v);
  ink.push();
  ink.translate(q.x, q.y);
  ink.rotate(Math.atan2(q.ty, q.tx));
  if (len > 0.5) { wingBlade(len, a, near ? 1 : -1, tone, sc); }
  ink.noStroke(); ink.fill(tone);
  ink.ellipse(0, 0, W * 0.42, W * (0.035 + 0.06 * (1 - open)));
  ink.pop();
}
function wingBlade(len, a, side, tone, sc) {
  const paper = ui.invert.checked() ? 10 : 255;
  ink.push();
  ink.rotate(a);
  const c = len * 0.2, b = 0.28;
  const trail = t => [len * t * 0.97, side * c * (0.35 + 0.65 * Math.sin(PI * Math.min(1, 0.15 + t)))];
  ink.fill(paper); ink.stroke(tone); ink.strokeWeight(0.8 / sc * 1.5);
  ink.beginShape();
  for (let i = 0; i <= 10; i++) { ink.vertex(len * i / 10, 0); }
  for (let i = 10; i >= 0; i--) { const t = trail(i / 10); ink.vertex(t[0], t[1]); }
  ink.endShape(CLOSE);
  ink.noStroke(); ink.fill(tone);
  ink.beginShape();
  for (let i = 0; i <= 10; i++) { const t = trail(0.12 + 0.88 * i / 10); ink.vertex(t[0], t[1] * (1 - b)); }
  for (let i = 10; i >= 0; i--) { const t = trail(0.12 + 0.88 * i / 10); ink.vertex(t[0], t[1] * (1 - 2 * b)); }
  ink.endShape(CLOSE);
  ink.pop();
}

// MURMUR: many birds share the same route, drifting apart and coming back together (the ice-lagoon photograph).
// density spreads the flock wider and thins it out; flight makes the wings beat harder and the flock sway more
function drawMurmur(p, sc, tone, seed) {
  const d = ui.density.value(), f = ui.flight.value(), size = ui.wing.value() * 1.5;
  const birds = 6, spread = size * (1.6 + 3.4 * d);
  ink.noFill(); ink.stroke(tone); ink.strokeWeight(Math.max(0.7, size * 0.07)); ink.strokeCap(ROUND);
  for (let b = 0; b < birds; b++) {
    for (const q of frames(p, seed * 11 + b * 97, 4.5)) {
      const drift = (noise(b * 13.1 + seed * 0.37, q.s * 0.012, clock * 0.25 * (0.4 + f)) - 0.5) * 2 * spread;
      const x = q.x - q.ty * drift, y = q.y + q.tx * drift;
      const ph = q.s * 0.06 * TWO_PI - clock * (3 + 5 * f) + b;
      const wspan = size * 0.5 * (0.55 + 0.45 * f * Math.cos(ph) + 0.45 * (1 - f));
      ink.push();
      ink.translate(x, y);
      ink.rotate(Math.atan2(q.ty, q.tx));
      ink.line(0, 0, -size * 0.22, wspan);
      ink.line(0, 0, -size * 0.22, -wspan);
      ink.line(-size * 0.18, 0, size * 0.14, 0);
      ink.pop();
    }
  }
}

// a small bird seen from below, drawn as two wing strokes and a body; open 0 = wings folded … 1 = spread
function smallBird(x, y, a, size, open) {
  const w = size * (0.3 + 0.7 * open), back = size * (0.45 - 0.25 * open);
  ink.push();
  ink.translate(x, y);
  ink.rotate(a);
  ink.line(0, 0, -back, w);
  ink.line(0, 0, -back, -w);
  ink.line(-size * 0.3, 0, size * 0.2, 0);
  ink.pop();
}

// SKEIN — geese migrating: along the stroke, one V formation after another, each V a leader and its wingmen.
// density spaces the formations out; flight makes the wingbeat ripple back through each V
function drawSkein(p, sc, tone, seed) {
  const f = ui.flight.value(), W = ui.wing.value(), size = W * 0.5, gapBird = W * 0.75;
  ink.noFill(); ink.stroke(tone); ink.strokeWeight(Math.max(0.7, size * 0.16)); ink.strokeCap(ROUND);
  for (const fr of frames(p, seed, 7)) {
    const a = Math.atan2(fr.ty, fr.tx), nx = -fr.ty, ny = fr.tx;
    for (let i = 0; i <= 2; i++) {
      for (const side of (i === 0 ? [0] : [-1, 1])) {
        const bx = fr.x - fr.tx * gapBird * i + nx * side * gapBird * i * 0.5;
        const by = fr.y - fr.ty * gapBird * i + ny * side * gapBird * i * 0.5;
        const ph = fr.s * 0.05 - clock * 4 + i * 0.9;
        smallBird(bx, by, a, size, 0.55 * (1 - f) + f * (0.5 + 0.5 * Math.sin(ph)));
      }
    }
  }
}

// FEATHER — the stroke is plumage: overlapping feathers (a shaft and two vanes), laid along the line, each covering
// the one before like scales. flight ruffles them in a wave
function drawFeather(p, sc, tone, seed) {
  const f = ui.flight.value(), W = ui.wing.value(), paper = ui.invert.checked() ? 10 : 255;
  const L = W * 1.7, B = W * 0.42;
  ink.strokeWeight(Math.max(0.6, 1.1 / sc * 1.4)); ink.strokeJoin(ROUND);
  let side = 1;
  for (const fr of frames(p, seed, 1.9)) {
    side = -side;
    const ruffle = f * 0.45 * Math.sin(fr.s * 0.06 - clock * 3);
    const a = Math.atan2(fr.ty, fr.tx) + Math.PI + side * (0.45 + ruffle);   // feathers lie back along the flight, splayed to each side
    ink.push();
    ink.translate(fr.x, fr.y);
    ink.rotate(a);
    ink.fill(paper); ink.stroke(tone);
    ink.beginShape();
    for (let i = 0; i <= 12; i++) { const t = i / 12; ink.vertex(t * L, -B * Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - 0.25 * t)); }
    for (let i = 12; i >= 0; i--) { const t = i / 12; ink.vertex(t * L, B * 0.8 * Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - 0.25 * t)); }
    ink.endShape(CLOSE);
    ink.line(0, 0, L * 0.98, 0);                                                 // the shaft
    ink.noFill();
    for (let k = 1; k <= 4; k++) {                                               // a few barbs
      const t = k / 5;
      ink.line(t * L, 0, t * L + B * 0.6, -B * 0.8 * Math.sin(Math.PI * t));
    }
    ink.pop();
  }
}

// TRAILS — the pelican photograph: each stroke is several dotted flight paths braided round the letter's line,
// every dot one frame of one bird, and now and then the bird itself. density = how widely the paths swing apart
function drawTrails(p, sc, tone, seed) {
  const d = ui.density.value(), f = ui.flight.value(), W = ui.wing.value();
  const Q = new URLSearchParams(location.search);   // optional: ?tn= strands · ?tl= wavelength scale · ?td= dot size · ?tg= dot gap
  const trails = +(Q.get('tn') || 5), amp = W * (0.35 + 1.4 * d), dotGap = +(Q.get('tg') || (2.6 + 1.2 * d)), lamK = +(Q.get('tl') || 1), dotK = +(Q.get('td') || 0.21);
  ink.stroke(tone); ink.strokeCap(ROUND);
  for (let k = 0; k < trails; k++) {
    const ph0 = hash(seed * 17 + k) * TWO_PI, lam = (90 + 60 * hash(seed * 5 + k)) * lamK;
    let n = 0;
    for (let s = hash(seed + k) * dotGap; s < p.len; s += dotGap, n++) {
      const q = at(p, s);
      const off = amp * Math.sin(s / lam * TWO_PI + ph0 + clock * (0.6 + f));
      const x = q.x - q.ty * off, y = q.y + q.tx * off;
      if (n % 14 === 7) {
        ink.noFill(); ink.strokeWeight(Math.max(0.7, W * 0.07));
        smallBird(x, y, Math.atan2(q.ty, q.tx), W * 0.45, 0.5 + 0.5 * Math.sin(s * 0.08 - clock * 4));
      } else {
        ink.strokeWeight(Math.max(1.6, W * dotK));
        ink.point(x, y);
      }
    }
  }
}

// TAKE-OFF — the letter is a row of perched birds; one by one they take off, swing out and come back to their place.
// density = how many are in the air at once · flight = how far they fly
function drawTakeoff(p, sc, tone, seed) {
  const pack = +(new URLSearchParams(location.search).get('pack') || 1);   // ?pack=2 → twice as many birds on the line
  const d = ui.density.value(), f = ui.flight.value(), W = ui.wing.value(), size = W * 0.5;
  const air = 0.08 + 0.75 * d, far = W * (2 + 6 * f);
  ink.noFill(); ink.stroke(tone); ink.strokeWeight(Math.max(0.7, size * 0.15)); ink.strokeCap(ROUND);
  let i = 0;
  for (let s = W * 0.3; s < p.len; s += W * 0.7 / pack, i++) {
    const q = at(p, s), h = hash(seed * 23 + i);
    const prog = ((clock * 0.11 + h) % 1);
    let x = q.x, y = q.y, a = Math.atan2(q.ty, q.tx), open = 0.3;
    if (prog < air) {
      const u = prog / air, lift = Math.sin(Math.PI * u);
      const dir = h * TWO_PI;
      x += (Math.cos(dir) * 0.6 - q.ty * 0.4) * far * lift;
      y += (Math.sin(dir) * 0.6 + q.tx * 0.4) * far * lift - far * 0.5 * lift;
      a = dir + Math.PI / 2 * (u < 0.5 ? 1 : -1) * 0.4;
      open = 0.5 + 0.5 * Math.sin(u * 40);
    }
    smallBird(x, y, a, size * (prog < air ? 1.2 : 1), open);
  }
}

// VERTEBRA: one disc per frame; where discs overlap the ink flips (XOR), leaving leaf-shaped vertebrae.
// flight swells and shrinks the discs along the path like a wingbeat
function drawVertebra(p, tone, seed) {
  const W = ui.wing.value() * 1.4, f = ui.flight.value();
  ink.noStroke(); ink.fill(tone);
  for (const q of frames(p, seed)) {
    const ph = q.s / 70 * TWO_PI - clock * 3;
    ink.circle(q.x, q.y, W * (1 + f * 0.45 * Math.sin(ph)));
  }
}

// VERTEBRA · GRID: the letter read through a dot grid (after the halftone 'a'). Along each flight path the dots grow
// from fine points into big discs; where discs overlap the ink flips (XOR) into petals, the same vertebrae as Vertebra.
// flight sends a wingbeat along the stroke · density = grid size (dense, fine grid → scattered, coarse grid) · wing = stroke width
const DRAMA = +(new URLSearchParams(location.search).get('drama') || 0);   // ?drama=1 → bigger swings for motion
const GRID_RES = 2;                                        // the size map is drawn at half resolution
function startGrid(flock) {
  const w = Math.ceil(width / GRID_RES), h = Math.ceil(height / GRID_RES);
  if (!gridMask || gridMask.width !== w || gridMask.height !== h) { gridMask = createGraphics(w, h); gridMask.pixelDensity(1); }
  gridMask.blendMode(BLEND);
  gridMask.background(0);
  if (!flock) { gridMask.blendMode(LIGHTEST); }
}
// draw each stroke thick into the size map: brightness = how big the dots are there
function gridGlyph(g, ox, oy, sc) {
  const f = ui.flight.value(), thick = ui.wing.value() * 2.2;
  gridSc = sc;
  gridMask.push();
  gridMask.translate(ox / GRID_RES, oy / GRID_RES);
  gridMask.scale(sc / GRID_RES);
  gridMask.strokeCap(ROUND); gridMask.noFill(); gridMask.strokeWeight(thick);
  for (const p of g.paths) {
    for (let i = 0; i + 3 < p.pts.length; i += 3) {
      const a = p.pts[i], b = p.pts[i + 3], t = i / Math.max(1, p.len);
      let v = 0.08 + 0.92 * Math.pow(t, 1.2);                                   // fine dots where the bird sets off, big at the end
      v *= 1 + f * (0.5 + 0.9 * DRAMA) * Math.sin(i / (70 - 25 * DRAMA) * TWO_PI - clock * (3 + 1.5 * DRAMA));   // wingbeat travelling along the path
      if (DRAMA) { v *= 0.35 + 1.3 * Math.pow(0.5 + 0.5 * Math.sin(clock * 1.6 - t * 5), 2); }   // a big surge sweeping through the letter
      gridMask.stroke(40 + 215 * Math.max(0, Math.min(1, v)));
      gridMask.line(a.x, a.y, b.x, b.y);
    }
  }
  gridMask.pop();
}
function gridDots(tone) {
  gridMask.blendMode(BLEND);
  gridMask.loadPixels();
  const pd = gridMask.pixelDensity(), pw = gridMask.width * pd;
  const cell = Math.max(5, (7 + 14 * ui.density.value()) * gridSc);
  const ctx = ink.drawingContext;
  ctx.globalCompositeOperation = 'xor';
  ink.noStroke(); ink.fill(tone);
  for (let y = cell / 2; y < height; y += cell) {
    for (let x = cell / 2; x < width; x += cell) {
      const v = gridMask.pixels[4 * (Math.floor(y / GRID_RES) * pd * pw + Math.floor(x / GRID_RES) * pd)];
      if (v < 30) { continue; }
      const k = (v - 40) / 215;
      ink.circle(x, y, cell * (0.2 + 1.45 * Math.pow(Math.max(0, k), 1.3)));
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

// VERTEBRA · FLOCK: the grid becomes a flock in formation. Every grid point is one small bird facing along the stroke;
// its wings open and close with the wingbeat travelling down the path (open = big, overlapping wings that flip into
// petals, closed = a slim mark). DENSITY loosens the formation: a strict grid (a camera's frames) → a drifting flock.
// FLIGHT: 0 = every bird holds its wings still (spine) · 1 = the full wingbeat ripples through the letter.
// the size map stores, per pixel: red = how open the wings are, green = the flight direction, blue = inside the letter
function flockGlyph(g, ox, oy, sc) {
  const f = ui.flight.value(), thick = ui.wing.value() * 2.2;
  gridSc = sc;
  gridMask.push();
  gridMask.translate(ox / GRID_RES, oy / GRID_RES);
  gridMask.scale(sc / GRID_RES);
  gridMask.strokeCap(ROUND); gridMask.noFill(); gridMask.strokeWeight(thick);
  for (const p of g.paths) {
    for (let i = 0; i + 3 < p.pts.length; i += 3) {
      const a = p.pts[i], b = p.pts[i + 3];
      const beat = 0.5 + 0.5 * Math.sin(i / 46 * TWO_PI - clock * (3.2 + 3 * DRAMA));       // the wingbeat moving along the path
      const open = 0.62 * (1 - f) + beat * f;
      const ang = ((Math.atan2(a.ty, a.tx) % TWO_PI) + TWO_PI) % TWO_PI;
      gridMask.stroke(255 * open, 255 * ang / TWO_PI, 255);
      gridMask.line(a.x, a.y, b.x, b.y);
    }
  }
  gridMask.pop();
}
// one bird seen from below: head forward, wings out to the sides; open = full span, closed = swept back and narrow
const BIRD_SIDE = [[0.08, 0.08], [0.03, 0.5], [-0.24, 1], [-0.15, 0.42], [-0.12, 0.13]];
function flockBirds(tone) {
  gridMask.loadPixels();
  const pd = gridMask.pixelDensity(), pw = gridMask.width * pd;
  const d = ui.density.value();
  const cell = Math.max(8, (12 + 9 * d) * gridSc);
  const loose = Math.pow(d, 1.5);
  const ctx = ink.drawingContext;
  ctx.globalCompositeOperation = 'xor';
  ink.noStroke(); ink.fill(tone);
  for (let y = cell / 2; y < height; y += cell) {
    for (let x = cell / 2; x < width; x += cell) {
      const idx = 4 * (Math.floor(y / GRID_RES) * pd * pw + Math.floor(x / GRID_RES) * pd);
      if (gridMask.pixels[idx + 2] < 200) { continue; }
      const open = gridMask.pixels[idx] / 255, ang = gridMask.pixels[idx + 1] / 255 * TWO_PI;
      // order → disorder: each bird leaves its grid point and wanders, a little out of line
      const nx = noise(x * 0.013, y * 0.013, clock * 0.18) - 0.5, ny = noise(x * 0.013 + 40, y * 0.013, clock * 0.18) - 0.5;
      const burst = DRAMA * Math.pow(Math.max(0, Math.sin(clock * 1.3 - (x + y) * 0.006)), 4);   // a wave scatters the formation, then it re-forms
      const L2 = loose + burst * 1.4;
      const bx = x + nx * cell * 4.5 * L2, by = y + ny * cell * 4.5 * L2 - burst * cell * 1.2;
      const turn = (noise(x * 0.02 + 90, y * 0.02, clock * 0.2) - 0.5) * 1.6 * (loose + burst * 1.6);
      const span = cell * (0.5 + 1.75 * open), len = cell * 1.15, sweep = 0.25 * (1 - open);
      const ca = Math.cos(ang + turn), sa = Math.sin(ang + turn);
      ink.beginShape();
      ink.vertex(bx + ca * len * 0.32, by + sa * len * 0.32);                    // head
      for (const [u, v] of BIRD_SIDE) { birdVertex(bx, by, ca, sa, (u - sweep * v) * len, v * span / 2); }
      ink.vertex(bx - ca * len * 0.45, by - sa * len * 0.45);                    // tail
      for (let k = BIRD_SIDE.length - 1; k >= 0; k--) {
        const u = BIRD_SIDE[k][0], v = BIRD_SIDE[k][1];
        birdVertex(bx, by, ca, sa, (u - sweep * v) * len, -v * span / 2);
      }
      ink.endShape(CLOSE);
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}
function birdVertex(bx, by, ca, sa, u, v) { ink.vertex(bx + ca * u - sa * v, by + sa * u + ca * v); }

// ---------- UI ----------
function control(label, el) {
  const holder = createDiv().style('display', 'inline-flex').style('gap', '6px').style('align-items', 'center')
    .style('margin', '6px 14px 0 10px').style('font', '12px monospace');
  if (label) { createSpan(label).parent(holder); }
  el.parent(holder);
  return el;
}
function keyPressed() {
  if (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type === 'text') { return; }
  if (key === 's' || key === 'S') { saveCanvas('ornitography', 'png'); }
}
function windowResized() {
  if (windowWidth < 2 || windowHeight < 80) { return; }
  resizeCanvas(windowWidth, windowHeight - 70);
  makeInk();
}

// ---------- helpers ----------
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function at(p, s) {
  const i = Math.max(0, Math.min(p.pts.length - 1, Math.round(s)));
  return p.pts[i];
}

// ---------- geometry (plain JavaScript) ----------
function buildAll() {
  const out = {};
  if (useOTF()) {
    for (const ch in OTF_GLYPHS) {
      const g = OTF_GLYPHS[ch];
      out[ch] = { paths: g.s.map(evenSteps), x0: 0, x1: g.adv };
    }
    return out;
  }
  for (const ch in GLYPHS) {
    const strokes = GLYPHS[ch].map(([s, cs, e]) => belt(s, cs, e));
    let x0 = Infinity, x1 = -Infinity;
    for (const st of strokes) { for (const q of st) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); } }
    out[ch] = { paths: strokes.map(evenSteps), x0: x0, x1: x1 };
  }
  return out;
}
// resample a stroke at 1 unit, with a smoothed unit tangent at every point
function evenSteps(st) {
  const pts = [];
  let carry = 0;
  for (let i = 0; i < st.length - 1; i++) {
    const ax = st[i][0], ay = st[i][1], bx = st[i + 1][0], by = st[i + 1][1], L = Math.hypot(bx - ax, by - ay);
    if (L < 1e-6) { continue; }
    const tx = (bx - ax) / L, ty = (by - ay) / L;
    for (let s = carry; s < L; s += 1) { pts.push({ x: ax + tx * s, y: ay + ty * s, tx: tx, ty: ty }); }
    carry = (carry - L) % 1;
    if (carry < 0) { carry += 1; }
  }
  const last = st[st.length - 1], lt = pts.length ? pts[pts.length - 1] : { tx: 1, ty: 0 };
  pts.push({ x: last[0], y: last[1], tx: lt.tx, ty: lt.ty });
  for (let k = 0; k < 3; k++) {
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], c = pts[i + 1];
      const tx = a.tx + 2 * pts[i].tx + c.tx, ty = a.ty + 2 * pts[i].ty + c.ty, n = Math.hypot(tx, ty) || 1;
      pts[i].tx = tx / n; pts[i].ty = ty / n;
    }
  }
  return { pts: pts, len: pts.length - 1 };
}
// lines exactly tangent to the round turns, then eased so curvature never jumps
function belt(start, circles, end) {
  const sOn = !Array.isArray(start), eOn = !Array.isArray(end);
  const cs = [];
  if (sOn) { cs.push(start.c); }
  for (const c of circles) { cs.push(c); }
  if (eOn) { cs.push(end.c); }
  const nodes = [];
  if (!sOn) { nodes.push([start[0], start[1], 0, 1]); }
  for (const c of cs) { nodes.push(c); }
  if (!eOn) { nodes.push([end[0], end[1], 0, 1]); }
  const tps = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    tps.push(tangentLine(nodes[i], nodes[i + 1]) || [[nodes[i][0], nodes[i][1]], [nodes[i + 1][0], nodes[i + 1][1]]]);
  }
  const ang = (c, q) => Math.atan2(q[1] - c[1], q[0] - c[0]);
  const out = [];
  if (sOn) {
    const c = start.c, a0 = start.a * Math.PI / 180;
    out.push([c[0] + c[2] * Math.cos(a0), c[1] + c[2] * Math.sin(a0)]);
    turnArc(c, a0, ang(c, tps[0][0]), out);
  } else {
    out.push(tps[0][0]);
  }
  for (let i = 0; i < tps.length; i++) {
    const p2 = tps[i][1];
    out.push(p2);
    if (i + 1 < tps.length) {
      const c = cs[sOn ? i + 1 : i];
      turnArc(c, ang(c, p2), ang(c, tps[i + 1][0]), out);
    } else if (eOn) {
      turnArc(end.c, ang(end.c, p2), end.a * Math.PI / 180, out);
    }
  }
  return silk(out, 6);
}
function turnArc(c, a0, a1, out) {
  const s = c[3];
  const da = s > 0 ? (a1 - a0 + 4 * Math.PI) % (2 * Math.PI) : -((a0 - a1 + 4 * Math.PI) % (2 * Math.PI));
  const n = Math.max(6, Math.ceil(Math.abs(da) / 0.05));
  for (let k = 1; k <= n; k++) {
    const a = a0 + da * k / n;
    out.push([c[0] + c[2] * Math.cos(a), c[1] + c[2] * Math.sin(a)]);
  }
}
function tangentLine(A, B) {
  const x1 = A[0], y1 = A[1], r1 = A[2], s1 = A[3], x2 = B[0], y2 = B[1], r2 = B[2], s2 = B[3];
  let best = null;
  for (const g1 of [r1, -r1]) {
    for (const g2 of [r2, -r2]) {
      const vx = x2 - x1, vy = y2 - y1, L = Math.hypot(vx, vy);
      if (L < 1e-9 || Math.abs(g2 - g1) > L) { continue; }
      const base = Math.atan2(vy, vx), a = Math.acos((g2 - g1) / L);
      for (const sg of [1, -1]) {
        const nx = Math.cos(base + sg * a), ny = Math.sin(base + sg * a);
        const p1 = [x1 - g1 * nx, y1 - g1 * ny], p2 = [x2 - g2 * nx, y2 - g2 * ny];
        let tx = p2[0] - p1[0], ty = p2[1] - p1[1];
        const tl = Math.hypot(tx, ty);
        if (tl < 1e-9) { continue; }
        tx /= tl; ty /= tl;
        let ok = true;
        for (const [cx, cy, rr, s, q] of [[x1, y1, r1, s1, p1], [x2, y2, r2, s2, p2]]) {
          if (rr > 0) {
            const ux = (q[0] - cx) / rr, uy = (q[1] - cy) / rr;
            if (s * (-uy * tx + ux * ty) < 0.999) { ok = false; }
          }
        }
        if (ok) { best = [p1, p2]; }
      }
    }
  }
  return best;
}
// ease the curvature in and out of every turn; both ends stay put, straight parts keep their angle
function silk(pts, sigma) {
  const p = [];
  for (let i = 0; i < pts.length; i++) {
    if (!i || Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) > 1e-6) { p.push(pts[i]); }
  }
  if (p.length < 3) { return p; }
  const cum = [0];
  for (let i = 1; i < p.length; i++) { cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
  const L = cum[cum.length - 1], h = 0.5, n = Math.max(2, Math.floor(L / h)), q = [];
  let j = 1;
  for (let k = 0; k <= n; k++) {
    const s = L * k / n;
    while (j < cum.length - 1 && cum[j] < s) { j++; }
    const u = (s - cum[j - 1]) / Math.max(cum[j] - cum[j - 1], 1e-9);
    q.push([p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u]);
  }
  const th = [], st = [];
  for (let k = 0; k < q.length - 1; k++) {
    th.push(Math.atan2(q[k + 1][1] - q[k][1], q[k + 1][0] - q[k][0]));
    st.push(Math.hypot(q[k + 1][0] - q[k][0], q[k + 1][1] - q[k][1]));
  }
  for (let k = 1; k < th.length; k++) {
    while (th[k] - th[k - 1] > Math.PI) { th[k] -= 2 * Math.PI; }
    while (th[k] - th[k - 1] < -Math.PI) { th[k] += 2 * Math.PI; }
  }
  const W = Math.ceil(3 * sigma / h), w = [];
  for (let k = -W; k <= W; k++) { w.push(Math.exp(-0.5 * (k * h / sigma) * (k * h / sigma))); }
  const th2 = [];
  for (let k = 0; k < th.length; k++) {
    let a = 0, ws = 0;
    for (let m = -W; m <= W; m++) {
      const i = Math.min(th.length - 1, Math.max(0, k + m));
      a += th[i] * w[m + W]; ws += w[m + W];
    }
    th2.push(a / ws);
  }
  const r = [q[0]];
  for (let k = 0; k < th2.length; k++) { r.push([r[k][0] + Math.cos(th2[k]) * st[k], r[k][1] + Math.sin(th2[k]) * st[k]]); }
  const cw = [0];
  for (let k = 1; k < th2.length; k++) { cw.push(cw[k - 1] + Math.abs(th2[k] - th2[k - 1])); }
  cw.push(cw[cw.length - 1]);
  const tot = cw[cw.length - 1], ex = q[q.length - 1][0] - r[r.length - 1][0], ey = q[q.length - 1][1] - r[r.length - 1][1];
  const res = [];
  for (let k = 0; k < r.length; k++) {
    const f = tot > 1e-9 ? cw[k] / tot : k / (r.length - 1);
    res.push([r[k][0] + ex * f, r[k][1] + ey * f]);
  }
  return res;
}
