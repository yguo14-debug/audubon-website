// National Audubon Society — homepage behaviour
// loader · inline SVG assets · tracking-frame cursor · migration network · species list · clock · scroll reveal

const SVG = {};
async function loadSvgs() {
  const [logo, geese] = await Promise.all(['assets/logo.svg', 'assets/geese.svg'].map(u => fetch(u).then(r => r.text())));
  SVG.logo = logo; SVG.geese = geese.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
  document.querySelectorAll('[data-svg]').forEach(el => { el.innerHTML = SVG[el.dataset.svg] || ''; });
}

// ── loader: the logo draws, then the curtain lifts ──
function loader() {
  const el = document.getElementById('loader');
  setTimeout(() => el.classList.add('done'), 1700);
  setTimeout(() => el.remove(), 2700);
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

// ── migration network: numbered tracking boxes filled with halftone dots, linked by thin lines ──
function network() {
  const svg = document.getElementById('net'), NS = 'http://www.w3.org/2000/svg';
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cols = ['#F1FD9A', '#97E5E8', '#7BAE5C'];
  const nodes = [];
  for (let i = 0; i < 30; i++) {
    const w = [56, 76, 104, 140][Math.floor(rnd() * 4)], h = [38, 56, 76][Math.floor(rnd() * 3)];
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());            // spread over the whole cell, a little denser in the middle
    const cx = 400 + Math.cos(a) * d * 330, cy = 320 + Math.sin(a) * d * 270;
    nodes.push({ x: cx - w / 2, y: cy - h / 2, w, h, cx, cy, c: i % 3 === 0 ? cols[(i / 3) % 3 | 0] : '#3A2E29', id: String(Math.floor(rnd() * 900) + 11).padStart(3, '0') });
  }
  const el = (t, a, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const lines = el('g', {}), boxes = el('g', {});
  // each node links to its 3 nearest neighbours
  nodes.forEach((a, i) => {
    nodes.map((b, j) => ({ j, d: Math.hypot(a.cx - b.cx, a.cy - b.cy) })).filter(o => o.j !== i).sort((p, q) => p.d - q.d).slice(0, 3).forEach(({ j }) => {
      if (j < i) return;
      const b = nodes[j];
      const L = el('line', { x1: a.cx, y1: a.cy, x2: b.cx, y2: b.cy, stroke: '#3A2E29', 'stroke-width': .7, opacity: .45 }, lines);
      const len = Math.hypot(a.cx - b.cx, a.cy - b.cy); L.style.strokeDasharray = len; L.style.strokeDashoffset = len;
      L.style.transition = `stroke-dashoffset 1.6s ${0.3 + rnd() * 1.2}s cubic-bezier(.2,.8,.2,1)`;
    });
  });
  nodes.forEach((n, i) => {
    const g = el('g', { class: 'node' }, boxes);
    g.style.opacity = 0; g.style.transition = `opacity .5s ${i * 0.05}s`;
    el('rect', { x: n.x, y: n.y, width: n.w, height: n.h, fill: '#fff', stroke: '#3A2E29', 'stroke-width': 1 }, g);
    const p = 5, dir = rnd() > .5 ? 1 : -1;                         // halftone fill: dots grow across the box
    for (let yy = n.y + p / 2; yy < n.y + n.h; yy += p) for (let xx = n.x + p / 2; xx < n.x + n.w; xx += p) {
      const t = dir > 0 ? (xx - n.x) / n.w : 1 - (xx - n.x) / n.w;
      const r = Math.max(0, t * t * p * 0.62);
      if (r > 0.35) el('circle', { cx: xx, cy: yy, r: r.toFixed(2), fill: n.c }, g);
    }
    el('text', { x: n.x, y: n.y - 4, fill: '#3A2E29', 'font-size': 8, 'font-family': 'Akkurat-Mono, monospace' }, g).textContent = n.id;
  });
  if (typeof EXPORT !== 'undefined' && EXPORT) {                    // full-page capture: show the finished network at once
    svg.querySelectorAll('line').forEach(l => { l.style.transition = 'none'; l.style.strokeDashoffset = 0; });
    svg.querySelectorAll('.node').forEach(g => { g.style.transition = 'none'; g.style.opacity = 1; });
    return;
  }
  new IntersectionObserver((es, ob) => es.forEach(e => {
    if (!e.isIntersecting) return;
    svg.querySelectorAll('line').forEach(l => l.style.strokeDashoffset = 0);
    svg.querySelectorAll('.node').forEach(g => g.style.opacity = 1);
    ob.disconnect();
  }), { threshold: .3 }).observe(svg);
}

// ── species list: hovering a row locks the panel onto that bird (its photo, route and credit) ──
function speciesList() {
  const rows = document.querySelectorAll('#migList .row');
  const id = document.getElementById('mPanelId'), route = document.getElementById('mPanelRoute');
  const img = document.getElementById('mPanelImg'), credit = document.getElementById('mPanelCredit');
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
  const ORN = ['Murmur', 'Spine / Flight', 'Helix', 'Skein', 'Feather', 'Trails', 'Take-off', 'Vertebra · flock', 'Combine'];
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
    birds += Math.round(Math.random() * 3); liveEl.textContent = `Tracking ${birds.toLocaleString('en-US')} birds`;
  };
  tick(); setInterval(tick, 4000);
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

// numbers row: click a box to keep its colour; click again (or another box) to move it
document.querySelectorAll('.numbers .stat').forEach(c => c.addEventListener('click', e => {
  if (e.target.closest('a')) return;
  const was = c.classList.contains('on');
  document.querySelectorAll('.numbers .stat.on').forEach(x => x.classList.remove('on'));
  if (!was) c.classList.add('on');
}));
