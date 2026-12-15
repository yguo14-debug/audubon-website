const rafed = f => { let q = 0; return () => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; f(); }); }; };   // scroll work once per frame (smoother on iPhone)
// Audubon Bird Guide — app prototype: intro (logo draw → onboarding with frame lock) → home (viewfinder lock loop, near-you strip, live counts)
const $ = s => document.querySelector(s);
const M = 'https://media.audubon.org/';
const img = (p, w = 900) => `${M}${p}?width=${w}&auto=webp&quality=80`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !location.search.includes('motion');
const wait = ms => new Promise(r => setTimeout(r, ms));

// birds the frame locks on — box = where the bird sits in the photo (fractions of the frame area)
const HERO = [
  { name: 'Yellow Warbler', id: 'AUD-412', pct: 84, src: img('2026-09/Aud_APA-NA-2026_yellow-warbler_A0_44635-0_Photo-Cody-Cianfrance.jpg'), credit: 'Cody Cianfrance', ar: 600/361, box: [.47, .19, .21, .29] },
  { name: 'Green Heron', id: 'AUD-118', pct: 91, src: img('2026-09/40_Aud_APA-NA-2026_Green-Heron_A0_46953-0_Photo-Joshua-Zhou.jpg'), credit: 'Joshua Zhou', ar: 600/375, box: [.34, .26, .26, .45] },
  { name: 'Black-legged Kittiwake', id: 'AUD-265', pct: 77, src: img('2026-09/50_Aud_APA-NA-2026_Black-Legged-Kittiwake_A1_44734-2_Photo-Joey-Johnson.jpg'), credit: 'Joey Johnson', ar: 600/471, box: [.575, .195, .085, .10] },
];
const STEPS = [   // playful, inviting — an ad for going outside and meeting birds
  { label: '01 · Photo ID', title: 'Spotted something feathery?', lede: 'Point your camera. We’ll tell you who it is, and what it’s up to.', mode: 'one' },
  { label: '02 · Sound ID', title: 'Who’s singing?', lede: 'Hold up your phone. We’ll name the singer before the chorus ends.', mode: 'none' },
  { label: '03 · Migration', title: 'Look up tonight.', lede: 'Billions of birds are on the move. A few are flying right over your roof.', mode: 'all' },
];
const NEAR = [
  { name: 'Common Tern', seen: 'Seen 2 days ago', pct: 92, src: 'https://media.audubon.org/2026-09/28_Aud_APA-NA-2026_Common-Tern_A1_47977-0_Photo-Daniel-Cherel.jpg?width=500&auto=webp&quality=80' },
  { name: 'Black-necked Stilt', seen: 'Seen this week', pct: 64, src: 'https://media.audubon.org/2025-04/Aud_APA-2021_Black-necked-Stilt_A1_16229-4_TS_Photo-Peter-Brannon-Web%20size.jpg?width=500&auto=webp&quality=80' },
  { name: 'Snowy Plover', seen: 'Seen 5 days ago', pct: 58, src: 'https://media.audubon.org/2026-09/06_Aud_APA-NA-2026_Western-Snowy-Plover_A0_48298-1_Photo-Nan-Li.jpg?width=500&auto=webp&quality=80' },
  { name: 'Western Meadowlark', seen: 'Seen last week', pct: 31, src: 'https://media.audubon.org/2026-12/Aud_APA-2020_Western-Meadowlark_A1-10874-4_TS_Photo-Matthew-Oconnor.jpg?width=500&auto=webp&quality=80' },
  { name: 'Purple Sandpiper', seen: 'Seen last week', pct: 27, src: 'https://media.audubon.org/2026-09/15_Aud_APA-NA-2026_Purple-Sandpiper_A1_45238-0_Photo-Rachel-Malone.jpg?width=500&auto=webp&quality=80' },
];

// preload the photos so the first lock never starts on an empty frame
HERO.forEach(b => { const i = new Image(); i.src = b.src; });
// ── logo (same file as the website) ──
fetch('../assets/logo.svg').then(r => r.text()).then(s => { document.querySelectorAll('[data-svg="logo"]').forEach(el => { el.innerHTML = s; drawLengths(el); }); buildA(s); });
// the gull "A" of the logotype, on its own, for the intro mark
function buildA(svgText) {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml'), g = doc.getElementById('A'), m = $('#aMark');
  if (!g) return;
  m.innerHTML = `<g>${[...g.querySelectorAll('path')].map(p => `<path d="${p.getAttribute('d')}"/>`).join('')}</g>`;
  const bb = m.querySelector('g').getBBox(), pad = 6, side = Math.max(bb.width, bb.height) + pad * 2;
  m.setAttribute('viewBox', `${bb.x + bb.width / 2 - side / 2} ${bb.y + bb.height / 2 - side / 2} ${side} ${side}`);
  m.querySelectorAll('path').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2) || (p.style.strokeDasharray = Math.ceil(p.getTotalLength()) + 2));
}
// each stroke draws over its own full length, so every letter finishes cleanly (no gaps, no dots)
function drawLengths(el) { el.querySelectorAll('path').forEach(p => { const L = Math.ceil(p.getTotalLength()) + 2; p.style.strokeDasharray = L; p.style.setProperty('--len', L); }); }

// ── frame mover: puts the frame (and the colour window) on a box given in fractions ──
function framer(root, frame, wrap) {
  const P = 12;  // frame sits a little outside the bird
  // box is in image fractions; ar = image width / height; the photo is object-fit: cover
  const fn = (box, ar) => {
    const W = root.clientWidth, H = root.clientHeight;
    let [x, y, w, h] = box;
    if (ar) { const s = Math.max(W / ar, H), iw = s * ar, ih = s, ox = (W - iw) / 2, oy = (H - ih) / 2;
      x = (ox + x * iw) / W; y = (oy + y * ih) / H; w = w * iw / W; h = h * ih / H; }
    frame.style.left = (x * W - P) + 'px'; frame.style.top = (y * H - P) + 'px';
    frame.style.width = (w * W + 2 * P) + 'px'; frame.style.height = (h * H + 2 * P) + 'px';
  };
  fn.wrap = wrap; return fn;
}
const rnd = () => [.1 + Math.random() * .35, .15 + Math.random() * .3, .3, .3];
function setPhoto(g, c, src) { g.src = src; c.src = src; }

// one seek → locking → locked pass
async function lockOn(move, frame, tag, bird, onPct) {
  frame.classList.remove('locked'); tag.textContent = 'Seeking'; move.wrap && move.wrap.classList.remove('on');
  move([.12, .18, .76, .6]); await wait(600);
  if (!reduce) { move(rnd()); await wait(700); move(rnd()); await wait(700); }
  tag.textContent = 'Locking…'; move(bird.box, bird.ar);
  const t0 = performance.now();
  await new Promise(res => (function f(t) { const k = Math.min(1, (t - t0) / 900); onPct && onPct(Math.round(bird.pct * k)); k < 1 ? requestAnimationFrame(f) : res(); })(t0));
  frame.classList.add('locked'); tag.textContent = `${bird.id} · Locked`; move.wrap && move.wrap.classList.add('on');
}

// ── INTRO ──
let step = 0, introRun = 0;
let auto = null, introDemos = false;
async function showStep(i) {
  const run = ++introRun, s = STEPS[i];
  step = i; clearTimeout(auto);
  $('#obLabel').textContent = s.label; $('#obTitle').textContent = s.title; $('#obLede').textContent = s.lede;
  document.querySelectorAll('#obSteps i').forEach((d, k) => d.classList.toggle('on', k === i));
  $('#obNext .btn-label').textContent = i === STEPS.length - 1 ? 'Let’s go' : 'Next';
  $('#obNet').dataset.mode = s.mode; if (s.mode === 'one') $('#obNet')._f = null; $('#obPhoto').classList.toggle('all', s.mode === 'all'); $('#obPhoto').classList.toggle('one', s.mode === 'one');
  $('#scSound').classList.toggle('on', i === 1);
  const nv = $('#obNet video');
  if (nv) nv.play().catch(() => {});
  await wait(3600);
  if (run !== introRun || i === STEPS.length - 1 || reduce) return;
  auto = setTimeout(() => { if (run === introRun) showStep(i + 1); }, 1200);   // moves on by itself; Next / dots still work
}
async function playIntro() {
  const intro = $('#intro'), cur = $('#curtain'), fr = $('#aFrame'), v = $('#aVid');
  introRun++; clearTimeout(auto);
  intro.classList.remove('gone'); cur.classList.remove('up', 'white', 'draw', 'warm'); fr.className = 'tf a-frame';
  $('#status').classList.add('light');
  if (!introDemos) { introDemos = true; sound($('#obWave'), $('#obWaveLock')); network('obNet', null); }
  void cur.offsetWidth; cur.classList.add('draw');            // 1 · colours drift, the A draws in white
  v.currentTime = 0; v.play().catch(() => {});
  step = 0; await wait(reduce ? 100 : 1800);
  fr.classList.add('lock');                                  // 2 · the frame locks on the A
  await wait(reduce ? 0 : 700);
  fr.classList.add('play'); cur.classList.add('warm');   // the gradient turns as the flock plays: mint and cream move in                                  // 3 · the flock plays inside the frame
  await wait(reduce ? 0 : 2800);
  cur.classList.add('white'); fr.classList.add('open');      // 4 · colours clear to white, the frame opens into the first screen
  await wait(reduce ? 0 : 950);
  const nv = $('#obNet video'); if (nv) { nv.currentTime = v.currentTime; nv.play().catch(() => {}); }
  showStep(0); cur.classList.add('up');                      // 5 · onboarding takes over under it
}
function toHome() { clearTimeout(auto); const nv = $('#obNet video'); nv && nv.play().catch(() => {}); $('#intro').classList.add('gone'); $('#status').classList.remove('light'); introRun++; startHome(); }
$('#obNext').onclick = () => { if (step < STEPS.length - 1) showStep(step + 1); else toHome(); };
document.querySelectorAll('#obSteps i').forEach((d, k) => d.onclick = () => showStep(k));
$('#obSkip').onclick = toHome;
$('#replay').onclick = playIntro;

// ── HOME ──
let homeStarted = false;
function reveal() {   // scroll motion, as on the website: things rise in once; frames lock and the photo turns to colour; bars fill
  const sc = $('#scroll');
  const sel = '.lib-sec, .lib-tile, .lk-rule, .lk-title, .lk-fig, .lk-name2, .lk-route2, .lk-likely, .lk-btn, .lk-list li, .words, .g2 > .cell';
  const els = [...document.querySelectorAll(sel)];
  els.forEach(el => { el.classList.add('rv'); const sib = [...el.parentElement.children].filter(x => x.matches(sel)); el.style.setProperty('--d', (sib.indexOf(el) % 4) * 90 + 'ms'); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); }), { root: sc, threshold: 0, rootMargin: '0px 0px -10% 0px' });
  els.forEach(el => io.observe(el));
}

function picks() {   // one picked (yellow) cell at a time
  const cells = [...document.querySelectorAll('.g2 > .cell:not(.ph):not(.net-cell):not(.feat-cell):not(.plain)')];
  cells.forEach(c => c.addEventListener('pointerdown', () => cells.forEach(x => x.classList.toggle('picked', x === c))));
}

function startHome() {
  if (homeStarted) return; homeStarted = true;
  libRow(); reveal(); picks(); typeof viewsInit === 'function' && viewsInit(); gridFocus(); tonight(); sound(); counters(); network();
}

function libRow() {   // square tiles; the second is the ID action — a white tile with our tracking frame around the arrow box
  const r = $('#libRow'), tile = b => `<a class="lib-tile"><img src="${b.src}" alt="${b.name}"><span class="lib-cap"><b>${b.name}</b><span class="label">${b.seen}</span></span></a>`;
  r.innerHTML = tile(NEAR[0]) + `<a class="lib-tile lib-id"><span class="tf lib-frame"><span class="btn-arrow">↗︎</span></span><span class="lib-cap"><b>Identify</b><span class="label">Photo or sound</span></span></a>` + NEAR.slice(1).map(tile).join('');
  let k = 0, hold = false; r.onpointerenter = () => hold = true; r.onpointerleave = () => hold = false;
  setInterval(() => { if (hold || reduce) return; const t = r.children; k = (k + 1) % t.length; r.scrollTo({ left: t[k].offsetLeft - t[0].offsetLeft, behavior: 'smooth' }); }, 3200);
}

async function heroLoop() {
  const root = $('#vf'), frame = $('#vfFrame'), wrap = $('#vfColourWrap'), tag = $('#vfTag'), move = framer(root, frame, wrap);
  let i = 0;
  for (;;) {
    const b = HERO[i % HERO.length];
    setPhoto($('#vfGrey'), $('#vfColour'), b.src); $('#vfBird').textContent = '—';
    await lockOn(move, frame, tag, b, p => $('#vfPct').textContent = p + '%');
    $('#vfBird').textContent = b.name;
    await wait(3200); i++;
  }
}

function strip() {
  const s = $('#strip');
  s.innerHTML = NEAR.map((b, k) => `<article class="card${k ? '' : ' on'}"><div class="card-img tf"><img src="${b.src}" alt="${b.name}"></div>
    <div class="card-meta"><div><b>${b.name}</b><span class="label">${b.seen}</span></div><span class="pct">${b.pct}<small>%</small></span></div></article>`).join('');
  const cards = [...s.children]; let i = 0, hold = false;
  const go = k => { i = (k + cards.length) % cards.length; cards.forEach((c, n) => c.classList.toggle('on', n === i));
    s.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' }); $('#stripNo').textContent = `0${i + 1} / 0${cards.length}`; };
  $('#prev').onclick = () => go(i - 1); $('#next').onclick = () => go(i + 1);
  s.addEventListener('pointerenter', () => hold = true); s.addEventListener('pointerleave', () => hold = false);
  if (!reduce) setInterval(() => { if (!hold) go(i + 1); }, 3600);
}

// the frame steps from one photo cell to the next every 3.6 s; the one in focus is in colour, with its name and likelihood
function gridFocus() {
  const cells = [...document.querySelectorAll('.ph')];
  cells.forEach(c => c.insertAdjacentHTML('beforeend', `<div class="tf"></div><div class="ph-tag"><b>${c.dataset.name}</b><span class="pct">${c.dataset.pct}<small>%</small></span></div>`));
  let i = 0, hold = false; const go = k => { i = k % cells.length; cells.forEach((c, n) => c.classList.toggle('on', n === i)); };
  cells.forEach((c, n) => { c.addEventListener('pointerenter', () => { hold = true; go(n); }); c.addEventListener('pointerleave', () => hold = false); });
  go(0); if (!reduce) setInterval(() => { if (!hold) go(i + 1); }, 3600);
}
// big mode words: tap one to bring it in
function words() {
  const w = $('#words'), b = [...w.children];
  b.forEach(x => x.onclick = () => { b.forEach(y => y.classList.toggle('on', y === x)); w.scrollTo({ left: x.offsetLeft - b[0].offsetLeft, behavior: 'smooth' }); });
}

function tonight() {
  const vals = [.22, .30, .18, .41, .36, .27, .52, .44, .31, .25, .48, .39, .57, .72].slice(-10);
  if ($('#bars')) $('#bars').innerHTML = vals.map((v, k) => `<i class="${k === vals.length - 1 ? 'now' : ''}"></i>`).join('');
  const bars = [...document.querySelectorAll('#bars i')];
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.disconnect();
    bars.forEach((b, k) => setTimeout(() => b.style.height = vals[k] * 100 + '%', k * 40));
    count($('#count'), 184300, 1400, () => {
      let n = 184300; setInterval(() => { n += Math.round(Math.random() * 40); $('#count').textContent = n.toLocaleString('en-US'); }, 2000); // live tick
    });
  }), { root: $('#scroll'), threshold: .4 });
  io.observe($('#count'));
}

function count(el, to, ms, done) {
  const t0 = performance.now();
  (function f(t) { const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e).toLocaleString('en-US'); k < 1 ? requestAnimationFrame(f) : done && done(); })(t0);
}

function counters() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); count(e.target, +e.target.dataset.to, 1500); }), { root: $('#scroll'), threshold: .5 });   // as on the website: 1.5 s ease-out, once
  document.querySelectorAll('.num').forEach(n => { if (!n.closest('.cell')) io.observe(n); });   // cell numbers count when they light (below)
  // as on the website's numbers row: the number cell lights mint while it passes the middle of the screen
  const sc = $('#scroll'), cells = [...document.querySelectorAll('.num')].map(n => n.closest('.cell')).filter(Boolean);
  const lit = () => { const m = sc.getBoundingClientRect().top + sc.clientHeight / 2;
    cells.forEach(c => { const r = c.getBoundingClientRect(), on = r.top < m + 80 && r.bottom > m - 80;
      if (on && !c.classList.contains('lit')) { const n = c.querySelector('.num'); count(n, +n.dataset.to, 1500); }   // counts up again every time it lights
      c.classList.toggle('lit', on); }); };
  sc.addEventListener('scroll', rafed(lit), { passive: true }); lit();
}

function sound(w = $('#wave'), lock = $('#waveLock')) {
  const N = w.clientWidth < 200 ? 30 : 48;
  for (let k = 0; k < N; k++) w.insertBefore(document.createElement('i'), w.lastElementChild);
  const bars = [...w.querySelectorAll('i')];
  let t = 0;
  setInterval(() => {
    t += .35;
    const centre = (Math.sin(t / 6) * .3 + .5) * N;   // the song phrase drifts; the frame follows it
    bars.forEach((b, k) => { const d = Math.abs(k - centre), song = Math.max(0, 1 - d / 7); b.style.height = (8 + song * 80 * (0.6 + 0.4 * Math.abs(Math.sin(t + k))) + Math.random() * 6) + '%'; });
    const LW = lock.offsetWidth; lock.style.left = `calc(${centre / N * 100}% - ${LW / 2}px)`;
    // keep a clear gap where the frame's side edges cross the wave, so the squares are never covered
    const W = w.clientWidth, L = centre / N * W - LW / 2, R = L + LW;
    bars.forEach(b => { const x = b.offsetLeft + b.offsetWidth / 2; b.style.visibility = (Math.abs(x - L) < 8 || Math.abs(x - R) < 8) ? 'hidden' : ''; });
  }, reduce ? 1000 : 160);
}

// ── live tracking video (ported from the website's migration cell) ──
function network(id = 'net', rootId = 'scroll') {
  const cell = document.getElementById(id); if (!cell) return;
  cell.innerHTML = '<video class="net-vid" src="../assets/net-birds-phone.mp4" muted loop playsinline autoplay preload="auto"></video><canvas class="net-cv"></canvas><span class="label net-tag">Tracking <b>0</b> birds · live</span>';
  const v = cell.querySelector('video'), cv = cell.querySelector('canvas'), cx = cv.getContext('2d'), tagN = cell.querySelector('.net-tag b');
  const AW = 320, AH = 180, ana = document.createElement('canvas'), tiny = document.createElement('canvas'), bgc = document.createElement('canvas');
  ana.width = bgc.width = AW; ana.height = bgc.height = AH; tiny.width = 16; tiny.height = 9;
  const ga = ana.getContext('2d', { willReadFrequently: true }), gb = bgc.getContext('2d', { willReadFrequently: true }), gt = tiny.getContext('2d');
  let tracks = [], nextId = 1, frame = 0, W = 0, H = 0, run = false;
  const size = () => { const d = devicePixelRatio || 1; W = cell.offsetWidth; H = cell.offsetHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  // opened as a file, the browser won't let a page read video pixels: use the detections recorded from this clip
  const A64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_', dec = c => A64.indexOf(c[0]) * 64 + A64.indexOf(c[1]);
  const REC = (window.__NETTRK || '').split('.').map(f => { const o = []; for (let i = 0; i + 8 <= f.length; i += 8) o.push({ x: dec(f.substr(i, 2)) / 2, y: dec(f.substr(i + 2, 2)) / 2, w: dec(f.substr(i + 4, 2)), h: dec(f.substr(i + 6, 2)) }); return o; });
  let live = location.protocol !== 'file:' && location.hash !== '#rec';
  function boxes() {
    if (live) { try { return scan(); } catch (e) { live = false; } }
    return REC.length > 1 ? REC[Math.floor(v.currentTime * 10) % REC.length] : [];
  }
  function detect() {
    const top = boxes(), used = new Set();
    for (const o of top) { let best = null, bd = 10; for (const t of tracks) { if (used.has(t)) continue; const dd = Math.hypot(t.tx - o.x, t.ty - o.y); if (dd < bd) { bd = dd; best = t; } }
      if (best) { used.add(best); Object.assign(best, { tx: o.x, ty: o.y, tw: o.w, th: o.h, miss: 0, seen: best.seen + 1 }); }
      else { const t = { id: String((nextId++ * 137) % 900 + 11).padStart(3, '0'), x: o.x, y: o.y, w: o.w, h: o.h, tx: o.x, ty: o.y, tw: o.w, th: o.h, miss: 0, a: 0, seen: 0 }; tracks.push(t); used.add(t); } }
    tracks.forEach(t => { if (!used.has(t)) t.miss++; }); tracks = tracks.filter(t => t.miss < 10 && (t.miss === 0 || t.seen > 4));
  }
  function scan() {
    ga.drawImage(v, 0, 0, AW, AH); gt.drawImage(v, 0, 0, 16, 9); gb.imageSmoothingQuality = 'high'; gb.drawImage(tiny, 0, 0, AW, AH);
    const d = ga.getImageData(0, 0, AW, AH).data, b = gb.getImageData(0, 0, AW, AH).data, N = AW * AH, m = new Uint8Array(N);
    for (let p = 0; p < N; p++) { const k = p * 4; const L = d[k] + d[k+1] + d[k+2], Lb = b[k] + b[k+1] + b[k+2]; if (L > 560 && L - Lb > 120) m[p] = 1; /* gulls: brighter than the sky and water behind them */ }
    const out = [], st = new Int32Array(N);
    for (let p = 0; p < N; p++) { if (m[p] !== 1) continue; let sp = 0, n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; st[sp++] = p; m[p] = 2;
      while (sp) { const q = st[--sp], x = q % AW, y = (q / AW) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (const o of [q - 1, q + 1, q - AW, q + AW, q - AW - 1, q - AW + 1, q + AW - 1, q + AW + 1]) if (o >= 0 && o < N && m[o] === 1 && Math.abs((o % AW) - x) <= 1) { m[o] = 2; st[sp++] = o; } }
      if (n >= 6 && n < 2500 && (x1 - x0) < AW * .14 && (y1 - y0) < AH * .2) out.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0 + 1, h: y1 - y0 + 1, n }); }
    out.sort((p, q) => q.n - p.n); return out.slice(0, 8);
  }
  function draw() {
    if (!run) return; requestAnimationFrame(draw);
    if (v.readyState < 2) return;
    detect();
    const k = Math.max(W / v.videoWidth, H / v.videoHeight), ox = (W - v.videoWidth * k) / 2, oy = (H - v.videoHeight * k) / 2, s = v.videoWidth / AW * k;
    cx.clearRect(0, 0, W, H);
    const pts = [];
    for (const t of tracks.filter(t => t.seen > 3)) { t.x += (t.tx - t.x) * .7; t.y += (t.ty - t.y) * .7; t.w += (t.tw - t.w) * .2; t.h += (t.th - t.h) * .2; t.a = Math.min(1, t.a + .08) * (t.miss ? .9 : 1);
      const bw = Math.max(34, t.w * s + 18), bh = Math.max(26, t.h * s + 14), X = ox + t.x * s, Y = oy + t.y * s; pts.push({ X, Y, bw, bh, t }); }
    const mode = cell.dataset.mode || 'all';
    if (mode === 'none') { tagN.textContent = pts.length; return; }
    if (mode === 'one') {   // one bird — the biggest in view — in OUR tracking frame (the same .tf element as the intro), never missing
      const lock = cell._lockEl || document.getElementById('obLock');
      const big = pts.filter(p => p.X > 70 && p.X < W - 70 && p.Y > 140 && p.Y < H - 70).sort((a, b) => b.bw * b.bh - a.bw * a.bh)[0];
      const cur = pts.find(q => q.t === cell._lock);
      if (big && (!cur || (performance.now() - (cell._since || 0) > 2500 && big.t !== cell._lock && big.bw * big.bh > cur.bw * cur.bh * 2))) { cell._lock = big.t; cell._since = performance.now(); }
      const p = pts.find(q => q.t === cell._lock) || cur;
      if (!p && !cell._f) return;
      const f = cell._f || (cell._f = { x: p.X, y: p.Y, w: Math.max(90, p.bw * 1.7), h: Math.max(72, p.bh * 1.7) });   // appears on the bird, then follows it
      const tx = p ? p.X : W / 2, ty = p ? p.Y : H * .45, tw = p ? Math.max(90, p.bw * 1.7) : 170, th = p ? Math.max(72, p.bh * 1.7) : 140;
      f.x += (tx - f.x) * .12; f.y += (ty - f.y) * .12; f.w += (tw - f.w) * .1; f.h += (th - f.h) * .1;
      if (lock) {
        const lx = Math.min(Math.max(f.x - f.w / 2, 16), W - 16 - f.w), ly = Math.min(Math.max(f.y - f.h / 2, 96), H - 24 - f.h);   // stay inside the picture, below the status bar, tag included
        lock.style.left = lx + 'px'; lock.style.top = ly + 'px'; lock.style.width = f.w + 'px'; lock.style.height = f.h + 'px';
        if (p) cell._id = p.t.id;
        lock.classList.add('locked');
        lock.firstElementChild.textContent = `AUD-${cell._id} · Track`; cell._got = true;
      }
      return;
    }
    cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = .7; cx.beginPath();          // each frame linked to its 2 nearest
    pts.forEach((p, i) => pts.map((q, j) => ({ q, j, d: Math.hypot(p.X - q.X, p.Y - q.Y) })).filter(o => o.j > i).sort((a, b) => a.d - b.d).slice(0, 1).forEach(({ q }) => { cx.moveTo(p.X, p.Y); cx.lineTo(q.X, q.Y); }));
    cx.stroke();
    cx.font = '12px Akkurat-Mono, "Akkurat Mono", monospace';
    pts.forEach(({ X, Y, bw, bh, t }, i) => { cx.globalAlpha = t.a; const x = X - bw / 2, y = Y - bh / 2;
      cx.fillStyle = 'rgba(0,0,0,0)'; cx.strokeStyle = i === 0 ? '#BFFADE' : '#fff'; cx.lineWidth = i === 0 ? 2 : 1; cx.strokeRect(x, y, bw, bh);
      cx.fillStyle = i === 0 ? '#BFFADE' : '#fff'; cx.fillText(i === 0 ? t.id + ' · LOCKED' : t.id, x, y - 5); });
    cx.globalAlpha = 1; tagN.textContent = pts.length;
  }
  if (!rootId) { run = true; v.play().catch(() => {}); draw(); return; }   // intro: always running behind its scene
  new IntersectionObserver(es => es.forEach(e => { run = e.isIntersecting; if (run) { v.play().catch(() => {}); draw(); } else v.pause(); }), { root: document.getElementById(rootId), threshold: .1 }).observe(cell);
}


playIntro();

// iPhone: Low Power Mode or a slow network can stop a muted video. Restart any visible, paused video on the next touch or when the app comes back.
(() => {
  const wake = () => document.querySelectorAll('video').forEach(v => {
    const r = v.getBoundingClientRect();
    if (v.paused && r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) v.play().catch(() => {});
  });
  addEventListener('touchstart', wake, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  document.addEventListener('stalled', e => { const v = e.target; if (v.tagName === 'VIDEO') setTimeout(() => v.paused || v.play().catch(() => {}), 800); }, true);
})();
