// National Audubon Society — homepage behaviour
// loader · inline SVG assets · tracking-frame cursor · migration network · species list · clock · scroll reveal

const SVG = {};
async function loadSvgs() {
  const [logo, geese] = await Promise.all(['assets/logo.svg', 'assets/geese.svg'].map(u => window.__getSVG(u)));
  SVG.logo = logo; SVG.geese = geese.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
  document.querySelectorAll('[data-svg]').forEach(el => { el.innerHTML = SVG[el.dataset.svg] || ''; });
}

// ── loader: the logo draws, then the curtain lifts ──
function loader() {
  const el = document.getElementById('loader');
  if (sessionStorage.getItem('aud-intro')) { el.remove(); return; }   // the intro plays once per visit, not every time you come back home
  sessionStorage.setItem('aud-intro', '1');
  setTimeout(() => el.classList.add('done'), 2500);   // logo finishes drawing ~1.8 s, holds, then the curtain lifts
  setTimeout(() => el.remove(), 3500);
}

// ── hero: a tracking frame follows the cursor over the film; inside it the film is in colour.
//    click and the frame enlarges to fill the whole cell (click again to let go) ──
function trackingCursor() {
  const box = document.getElementById('reveal'), grey = document.getElementById('heroGrey');
  const frame = document.getElementById('cursorFrame'), id = document.getElementById('cursorId'), vid = document.getElementById('heroVid');
  const src = vid.dataset.hls;
  if (EXPORT) { /* captures use the poster still */ }
  else if (window.Hls && Hls.isSupported()) { const hls = new Hls({ capLevelToPlayerSize: true }); hls.loadSource(src); hls.attachMedia(vid); }
  else if (vid.canPlayType('application/vnd.apple.mpegurl')) vid.src = src;      // Safari plays HLS natively
  vid.play().catch(() => {});
  // keep only the sea + birds part of the film (0–10.6 s); loop before it fades into the piano scene
  const CUT = 10.6;
  const guard = () => { if (vid.currentTime >= CUT) vid.currentTime = 0; };
  vid.addEventListener('timeupdate', guard); setInterval(guard, 100); (function raf() { guard(); requestAnimationFrame(raf); })();
  const W0 = 300, H0 = 220;
  let big = false, tx = box.clientWidth / 2, ty = box.clientHeight / 2, x = tx, y = ty, w = W0, hgt = H0, n = 45;
  box.addEventListener('mousemove', e => { const r = box.getBoundingClientRect(), z = window.__zoom || 1; tx = (e.clientX - r.left) / z; ty = (e.clientY - r.top) / z; });
  box.addEventListener('mouseleave', () => { tx = box.clientWidth / 2; ty = box.clientHeight / 2; });
  box.addEventListener('click', () => { big = !big; box.classList.toggle('big', big); });
  (function tick() {
    const bw = box.clientWidth, bh = box.clientHeight;
    const gx = big ? bw / 2 : tx, gy = big ? bh / 2 : ty, gw = big ? bw - 48 : W0, gh = big ? bh - 48 : H0;
    x += (gx - x) * 0.12; y += (gy - y) * 0.12; w += (gw - w) * 0.12; hgt += (gh - hgt) * 0.12;   // lags a little, like a camera finding focus
    frame.style.setProperty('--x', x + 'px'); frame.style.setProperty('--y', y + 'px');
    frame.style.setProperty('--fw', w + 'px'); frame.style.setProperty('--fh', hgt + 'px');
    grey.style.setProperty('--mx', (x - w / 2) + 'px'); grey.style.setProperty('--my', (y - hgt / 2) + 'px');
    grey.style.setProperty('--mw', w + 'px'); grey.style.setProperty('--mh', hgt + 'px');
    const k = 11 + Math.round((x / bw) * 180 + (y / bh) * 40);
    if (k !== n) { n = k; id.textContent = 'AUD-' + String(k).padStart(3, '0'); }
    requestAnimationFrame(tick);
  })();
}

// ── migration network: live video; plain numbered frames track the birds in it, linked by thin lines ──
function network() {
  const cell = document.querySelector('.mig-net'); if (!cell) return;
  cell.innerHTML = '<video class="net-vid" src="assets/net-birds.mp4" muted loop playsinline autoplay preload="auto"></video><canvas class="net-cv"></canvas><span class="mono tag net-tag">Tracking <b>0</b> birds · live</span>';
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
    cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = .7; cx.beginPath();          // each frame linked to its 2 nearest
    pts.forEach((p, i) => pts.map((q, j) => ({ q, j, d: Math.hypot(p.X - q.X, p.Y - q.Y) })).filter(o => o.j > i).sort((a, b) => a.d - b.d).slice(0, 1).forEach(({ q }) => { cx.moveTo(p.X, p.Y); cx.lineTo(q.X, q.Y); }));
    cx.stroke();
    cx.font = '10px Akkurat-Mono, monospace';
    pts.forEach(({ X, Y, bw, bh, t }, i) => { cx.globalAlpha = t.a; const x = X - bw / 2, y = Y - bh / 2;
      cx.fillStyle = 'rgba(0,0,0,0)'; cx.strokeStyle = i === 0 ? '#BFFADE' : '#fff'; cx.lineWidth = i === 0 ? 2 : 1; cx.strokeRect(x, y, bw, bh);
      cx.fillStyle = i === 0 ? '#BFFADE' : '#fff'; cx.fillText(i === 0 ? t.id + ' · LOCKED' : t.id, x, y - 5); });
    cx.globalAlpha = 1; tagN.textContent = pts.length;
  }
  new IntersectionObserver(es => es.forEach(e => { run = e.isIntersecting; if (run) { v.play().catch(() => {}); draw(); } else v.pause(); }), { threshold: .1 }).observe(cell);
}

// ── species list: hovering a row locks the panel onto that bird (its photo, route and credit) ──
function speciesList() {
  const rows = document.querySelectorAll('#migList .row');
  const id = document.getElementById('mPanelId'), route = document.getElementById('mPanelRoute');
  const img = document.getElementById('mPanelImg'), credit = document.getElementById('mPanelCredit');
  rows.forEach(r => { r.tabIndex = 0; r.setAttribute('role', 'button'); r.addEventListener('focus', () => r.dispatchEvent(new Event('mouseenter'))); });   // keyboard reaches the species too
  rows.forEach(r => r.addEventListener('mouseenter', () => {
    rows.forEach(o => o.classList.remove('on')); r.classList.add('on');
    id.textContent = `${r.dataset.id} · ${r.dataset.name}`; route.textContent = r.dataset.route; credit.textContent = r.dataset.credit;
    img.style.opacity = 0; setTimeout(() => { img.src = r.dataset.img; img.style.opacity = 1; }, 150);
  }));
  rows[0].classList.add('on');
  const m = P && P.match(/^row(\d)$/); if (m) rows[+m[1]].dispatchEvent(new Event('mouseenter'));
}



// ── hero logo: the wordmark first, then AUDUBON evolves on its own through the user's Ornitography modes
//    (the p5 frame drives the evolution; the arrows or a click jump to the next mode) ──
function typeModes() {
  const ORN = ['Murmur', 'Spine / Flight', 'Helix', 'Skein', 'Feather', 'Trails', 'Take-off', 'Vertebra · flock'];
  const stage = document.getElementById('typeStage'), label = document.getElementById('tsLabel'), orn = document.getElementById('ornFrame');
  const logo = stage.querySelector('.ts-logo');
  const total = ORN.length + 1;
  let cur = -1;                                                     // -1 = wordmark
  const setLabel = () => { label.textContent = cur < 0 ? `01 / ${total} · Wordmark` : `${String(cur + 2).padStart(2, '0')} / ${total} · ${ORN[cur]}`; };
  const post = m => orn.contentWindow && orn.contentWindow.postMessage(m, '*');
  function go(k) {                                                  // k: index in ORN, or -1 for the wordmark
    cur = k; const word = k < 0;
    logo.classList.toggle('on', word); orn.classList.toggle('on', !word);
    post({ run: !word }); if (!word) post({ mode: ORN[k] });
    setLabel();
  }
  window.addEventListener('message', e => { if (e.data && e.data.evolving && cur >= 0) { cur = ORN.indexOf(e.data.evolving); setLabel(); } });
  const step = d => go(cur + d < -1 ? ORN.length - 1 : cur + d >= ORN.length ? -1 : cur + d);
  stage.addEventListener('click', () => step(1));
  document.getElementById('tsNext').addEventListener('click', () => step(1));
  document.getElementById('tsPrev').addEventListener('click', () => step(-1));
  const start = ORN.indexOf(new URLSearchParams(location.search).get('mode'));
  orn.addEventListener('load', () => { if (cur >= 0) post({ run: true }), post({ mode: ORN[cur] }); else post({ run: false }); });
  go(start);
  if (start < 0 && !EXPORT) setTimeout(() => { if (cur < 0) go(0); }, 3500);   // after the wordmark, the flight modes take over
}

// ── explore: the frame moves to the tile you point at; six lines fan out from the right corners of (00) to that tile.
//    (01) sits right against (00), so for a touching tile the fan leaves from the top corners of (00) instead ──
function explore() {
  const sec = document.getElementById('explore'), intro = document.getElementById('exIntro'), frame = document.getElementById('exFrame');
  const svg = document.getElementById('exLines'), NS = 'http://www.w3.org/2000/svg';
  const tiles = [...sec.querySelectorAll('.ex-tile')];
  const lines = Array.from({ length: 6 }, () => { const l = document.createElementNS(NS, 'line'); svg.appendChild(l); return l; });
  let cur = null, target = null, side = 'right';                   // which side of (00) the fan leaves from
  const rel = el => { const a = el.getBoundingClientRect(), b = sec.getBoundingClientRect(), z = window.__zoom || 1; return { x: (a.left - b.left) / z, y: (a.top - b.top) / z, w: a.width / z, h: a.height / z }; };   // page zoom → design px
  const ends = r => {
    const TL = [r.x, r.y], TR = [r.x + r.w, r.y], BL = [r.x, r.y + r.h], BR = [r.x + r.w, r.y + r.h];
    if (side === 'top') return [TL, TR, BL, TL, TR, BR];               // tile flush against (00)'s right edge, rising above it — e.g. (01)
    if (side === 'bottom') return [TL, BL, BR, BL, BR, TR];            // tile flush against (00)'s bottom edge — e.g. (03)
    return [TL, BL, TR, TL, BL, BR];
  };
  function lock(t) {
    tiles.forEach(o => o.classList.toggle('on', o === t));
    frame.classList.toggle('on-photo', t.classList.contains('ex-photo'));   // white corners over a photo
    const r = rel(t), i = rel(intro);
    side = Math.abs(r.x - (i.x + i.w)) < 6 && r.y < i.y ? 'top' : Math.abs(r.y - (i.y + i.h)) < 6 && r.x < i.x + i.w ? 'bottom' : 'right';
    Object.assign(frame.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    target = ends(r); if (!cur) cur = target.map(p => p.slice());
  }
  tiles.forEach(t => t.addEventListener('mouseenter', () => lock(t)));
  const pick = new URLSearchParams(location.search).get('tile');
  lock(tiles.find(t => pick && t.querySelector('h3').textContent === pick) || tiles.find(t => t.hasAttribute('data-default')) || tiles[0]);
  window.addEventListener('resize', () => lock(tiles.find(t => t.classList.contains('on'))));
  (function tick() {
    const i = rel(intro), R = i.x + i.w, T = i.y, B = i.y + i.h, L = i.x;
    const starts = side === 'top' ? [[L, T], [L, T], [L, T], [R, T], [R, T], [R, T]]
      : side === 'bottom' ? [[L, B], [L, B], [L, B], [R, B], [R, B], [R, B]]
      : [[R, T], [R, T], [R, T], [R, B], [R, B], [R, B]];
    cur.forEach((p, k) => { p[0] += (target[k][0] - p[0]) * .14; p[1] += (target[k][1] - p[1]) * .14; });
    lines.forEach((l, k) => { l.setAttribute('x1', starts[k][0]); l.setAttribute('y1', starts[k][1]); l.setAttribute('x2', cur[k][0]); l.setAttribute('y2', cur[k][1]); });
    requestAnimationFrame(tick);
  })();
}

// ── header: live count + New York clock ──
function live() {
  const clock = document.getElementById('clock'), liveEl = document.getElementById('live');
  let birds = 2431;
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false });
    birds += Math.floor(Math.random() * 5) - 1; /* live feed drifts */ liveEl.textContent = `Tracking ${birds.toLocaleString('en-US')} birds`;
  };
  tick(); setTimeout(() => { tick(); setInterval(tick, 2000); }, 2000 - Date.now() % 2000);   // one tick, on even seconds: clock + every count change together (minute flips land on a tick)
}

// ── scroll reveal for cells below the fold ──
function reveal() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('main section:not(.hero) .cell, .foot .cell').forEach((c, i) => { c.classList.add('in'); c.style.transitionDelay = (i % 4) * 0.06 + 's'; io.observe(c); });
}

const EXPORT = location.search.includes('export');
const P = new URLSearchParams(location.search).get('p');           // prototype capture mode
if (EXPORT) document.documentElement.classList.add('export');
if (P) document.documentElement.classList.add('p-' + P.replace(/\d+$/, ''));
const V = new URLSearchParams(location.search).get('v'); if (V) document.documentElement.classList.add('v' + V);   // style trials
function measure() {                                                // ?measure: write layout boxes into the DOM for the Figma build
  const R = el => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
  const q = s => R(document.querySelector(s));
  const all = s => [...document.querySelectorAll(s)].map(R);
  document.body.setAttribute('data-rects', JSON.stringify({ doc: document.documentElement.scrollHeight,
    sections: [...document.querySelectorAll('header.bar, main > section, footer')].map(s => [s.className || s.tagName, ...R(s)]),
    hero: q('.hero-flock'), heroLogo: q('.hero-logo'), heroTitle: q('.hero-title'), heroText: q('.hero-text'), stage: q('#typeStage'),
    explore: q('#explore'), intro: q('#exIntro'), fills: all('.ex-fill'),
    tiles: [...document.querySelectorAll('.ex-tile')].map(t => [t.querySelector('h3').textContent, ...R(t)]),
    about: all('.about .cell'), numbers: all('.numbers .cell'), work: all('.work > .cell'), workItems: all('.work-item'),
    migTitle: q('.mig-title'), migNet: q('.mig-net'), panel: q('.mig-panel'), tfPanel: q('.tf-panel'), inner: q('.tf-inner'),
    list: q('#migList'), rows: all('#migList .row'), storiesHead: q('.stories-head'), stories: all('.story'), storyImgs: all('.story-img'),
    actMain: q('.act-main'), actSide: q('.act-side'), actBtns: all('.act-side .btn'), foot: all('.foot .cell'),
    btn: q('.n-big .btn'), btnLabel: q('.n-big .btn-label'), btnArrow: q('.n-big .btn-arrow') }));
}
loadSvgs().then(() => { if (location.search.includes('measure')) setTimeout(measure, 300); if (EXPORT) document.getElementById('loader').remove(); else loader(); trackingCursor(); typeModes(); explore(); network(); speciesList(); live(); if (!EXPORT) reveal(); });

// numbers row: only ONE box is coloured at a time — which one follows the scroll through the section (left → right)
(() => {
  const sec = document.querySelector('.numbers'), stats = [...document.querySelectorAll('.numbers .stat')];
  if (!sec || !stats.length) return;
  const update = () => {
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const top = r.top, h = r.height;
    const p = (vh * 0.85 - top) / (vh * 0.7 + h);             // 0 when the row enters, 1 when it leaves
    const i = p < 0 || p > 1 ? -1 : Math.min(stats.length - 1, Math.floor(p * stats.length));
    stats.forEach((s, k) => s.classList.toggle('on', k === i));
  };
  document.addEventListener('scroll', update, { passive: true, capture: true }); addEventListener('resize', update); update();
})();

// Our Work: left column is one screen tall — feature photo + thumbnail strip, both follow the list
(() => {
  const wp = document.getElementById('wp'); if (!wp) return;
  const col = document.querySelector('.work-sticky'), sec = document.querySelector('.work');
  const imgs = [...wp.querySelectorAll('.wp-main .ph')], thumbs = [...wp.querySelectorAll('.wp-t')], strip = wp.querySelector('.wp-thumbs');
  const items = [...document.querySelectorAll('.work-item')];
  const cap = document.getElementById('wpCap'), place = document.getElementById('wpPlace'), num = document.getElementById('wpN');
  const LEAD = [0, 3, 5, 7];                                    // feature bird per habitat
  let hab = -2, hoverItem = -1, pinned = -1;
  const feature = k => { const t = thumbs[k];
    imgs.forEach((im, j) => { im.classList.toggle('on', j === k); im.classList.toggle('col', j === k && j === pinned); }); thumbs.forEach((x, j) => x.classList.toggle('cur', j === k));
    cap.textContent = t.dataset.cap; place.textContent = t.dataset.place; num.textContent = String(+t.dataset.h + 1).padStart(2, '0'); };
  const setHab = h => { if (h === hab) return; hab = h; pinned = -1;
    strip.classList.toggle('has-on', h >= 0); thumbs.forEach(t => t.classList.toggle('on', +t.dataset.h === h));
    if (h >= 0) feature(LEAD[h]); };
  const size = () => { const z = window.__zoom || 1; col.style.setProperty('--stickyH', Math.max(640, innerHeight / z - 56 - 48) + 'px'); };
  const update = () => { if (hoverItem >= 0) return setHab(hoverItem);
    const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const mid = innerHeight / 2; let best = 0, d = 1e9;
    items.forEach((it, k) => { const b = it.getBoundingClientRect(); const c = b.top <= mid && b.bottom >= mid ? 0 : Math.min(Math.abs(b.top - mid), Math.abs(b.bottom - mid)); if (c < d) { d = c; best = k; } });
    setHab(best); };
  items.forEach((it, k) => { it.addEventListener('click', () => { hab = -2; setHab(k); }); it.addEventListener('mouseenter', () => { hoverItem = k; setHab(k); }); it.addEventListener('mouseleave', () => { hoverItem = -1; update(); }); });
  thumbs.forEach((t, k) => {
    t.addEventListener('mouseenter', () => feature(k));
    t.addEventListener('mouseleave', () => feature(pinned >= 0 ? pinned : LEAD[Math.max(0, hab)]));
    t.addEventListener('click', () => { pinned = pinned === k ? -1 : k; feature(k); });   // click = colour; click again = back to B/W
  });
  wp.querySelector('.wp-main').addEventListener('click', () => { const k = imgs.findIndex(im => im.classList.contains('on')); pinned = pinned === k ? -1 : k; feature(k); });
  document.addEventListener('scroll', update, { passive: true, capture: true }); addEventListener('resize', () => { size(); update(); });
  size(); setHab(0); update();
})();

// small screens: the nav opens as a full panel under the bar (same as the section pages)
(() => { const b = document.querySelector('.bar-menu'), nav = document.querySelector('.bar-nav'); if (!b || !nav) return;
  b.addEventListener('click', () => { const o = nav.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Close' : 'Menu'; document.body.classList.toggle('menu-open', o); }); })();

// numbers row: each figure counts up once when the row scrolls into view (3.5 billion · 800+ · 450+ · 1M)
(() => { const els = [...document.querySelectorAll('.numbers .big-num, .numbers .mid-num')]; if (!els.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const run = el => { const m = el.textContent.match(/^([\d.,]+)(.*)$/s); if (!m) return; const end = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length, t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 3); el.textContent = (end * e).toFixed(dec) + m[2]; if (k < 1) requestAnimationFrame(f); })(t0);
    setTimeout(() => { el.textContent = m[1] + m[2]; }, 1600); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .5 });
  els.forEach(el => io.observe(el)); })();

// Last screen: the section above the footer grows so section + footer fill the view exactly — its top line meets the top bar's line (no sliver of the previous section)
(() => { const foot = document.querySelector('footer'), bar = document.querySelector('header.bar'); if (!foot || !bar) return;
  let last = foot.previousElementSibling; while (last && (last.tagName === 'MAIN' || last.tagName === 'SCRIPT')) last = last.tagName === 'MAIN' ? last.lastElementChild : last.previousElementSibling; if (!last) return;
  const fit = () => { if (innerWidth < 1000) return; const z = window.__zoom || 1;
    const grids = last.matches('.grid') ? [last] : [...last.querySelectorAll(':scope > .grid')], g = grids[grids.length - 1]; if (!g) return; g.style.minHeight = '';
    const need = innerHeight / z - bar.getBoundingClientRect().height / z - foot.getBoundingClientRect().height / z, have = last.getBoundingClientRect().height / z;
    if (have < need && need - have < 140) g.style.minHeight = Math.ceil(g.getBoundingClientRect().height / z + need - have) + 'px'; };
  addEventListener('load', fit); addEventListener('resize', fit); setTimeout(fit, 600); })();

// Hairlines: the page is scaled (zoom = width / 1440), so a 1px grid gap lands on fractional screen pixels and
// some vertical lines render 2 pixels thick. Snap every equal-column grid's column edges to whole device pixels
// and make the gap exactly one device pixel, so all lines are the same thin weight.
(() => { const snap = () => {
    const z = window.__zoom || 1, dpr = devicePixelRatio || 1, d = z * dpr, hair = Math.max(1, Math.round(d)) / d;
    document.querySelectorAll('.grid, .ex-grid, .mh').forEach(g => {
      g.style.gridTemplateColumns = ''; g.style.columnGap = '';
      const cs = getComputedStyle(g), gap0 = parseFloat(cs.columnGap) || 0, h = gap0 > 0 ? hair : 0;   // grids designed with no gap (photos touching) stay gapless
      const cols = cs.gridTemplateColumns.split(' ').map(parseFloat).filter(n => !isNaN(n));
      if (cols.length < 2 || !cols.every(c => Math.abs(c - cols[0]) < 1)) return;
      const n = cols.length, r = g.getBoundingClientRect(), W = r.width / z, left = r.left * dpr, inner = W - (n - 1) * h;
      const ws = []; let start = 0;
      for (let k = 0; k < n; k++) {
        let end = k === n - 1 ? W : (Math.round(left + ((k + 1) * inner / n + k * h) * d) - left) / d;
        ws.push(Math.max(0, end - start)); start = end + h;
      }
      g.style.gridTemplateColumns = ws.map(w => w.toFixed(4) + 'px').join(' '); g.style.columnGap = h + 'px';
    });
  };
  snap(); addEventListener('load', snap); addEventListener('resize', () => requestAnimationFrame(snap));
  if (document.fonts) document.fonts.ready.then(snap); })();
