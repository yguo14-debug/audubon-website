// Section pages — shared behaviour: logo, live count + clock, filters/search, rows → photo panel, mosaic frame + lines, flyway map

window.__getSVG('assets/logo.svg').then(svg => document.querySelectorAll('[data-svg="logo"]').forEach(el => { el.innerHTML = svg; }));

// header live count + New York clock (same as the homepage)
(() => {
  const clock = document.getElementById('clock'), liveEl = document.getElementById('live');
  let birds = 2431;
  const tick = () => {
    if (clock) clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false });
    birds += Math.floor(Math.random() * 5) - 1; if (liveEl) liveEl.textContent = `Tracking ${birds.toLocaleString('en-US')} birds`; const ln = document.getElementById('liveNum'); if (ln) ln.textContent = birds.toLocaleString('en-US');
  };
  tick(); setTimeout(() => { tick(); setInterval(tick, 2000); }, 2000 - Date.now() % 2000);   // one tick, on even seconds: clock + every count change together (minute flips land on a tick)
})();

// filter chips + optional search: items carry data-g (group) and data-name
document.querySelectorAll('[data-filter]').forEach(bar => {
  const target = document.getElementById(bar.dataset.filter), search = document.querySelector(`[data-search="${bar.dataset.filter}"]`);
  let group = 'all';
  const apply = () => { const q = (search ? search.value : '').trim().toLowerCase();
    let n = 0; target.querySelectorAll('[data-g]').forEach(it => { const ok = (group === 'all' || it.dataset.g === group) && (!q || (it.dataset.name || '').toLowerCase().includes(q)); it.classList.toggle('hide', !ok); n += ok; });
    const sec = target.closest('section'), lab = sec && sec.querySelector('.chip'); if (lab) { lab.dataset.base = lab.dataset.base || lab.textContent; const all = target.querySelectorAll('[data-g]').length; lab.textContent = n === all ? lab.dataset.base : `${lab.dataset.base} · ${n} of ${all}`; }
    const empty = target.querySelector('[data-empty]'); if (empty) { empty.hidden = n > 0; const w = empty.querySelector('[data-q]'); if (w) w.textContent = q ? `“${q}”` : 'this group'; } };
  target.addEventListener('click', e => { if (e.target.closest('[data-clear]')) { if (search) search.value = ''; bar.querySelector('[data-f="all"]').click(); } });
  window.__setFilter = window.__setFilter || {}; window.__setFilter[bar.dataset.filter] = f => { const b = bar.querySelector(`[data-f="${f}"]`); if (b) b.click(); };
  bar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    group = b.dataset.f; bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); apply(); }));
  if (search) search.addEventListener('input', apply);
});

// rows → photo panel (the homepage species list): hover a row, the panel shows its photo in colour
document.querySelectorAll('[data-panel]').forEach(list => {
  const p = document.getElementById(list.dataset.panel), img = p.querySelector('img'), cap = p.querySelector('[data-cap]'), sub = p.querySelector('[data-sub]');
  const rows = [...list.querySelectorAll('.row')];
  const set = r => { rows.forEach(x => x.classList.toggle('on', x === r)); img.src = r.dataset.img; cap.textContent = r.dataset.cap; if (sub) sub.textContent = r.dataset.sub || ''; };
  rows.forEach(r => { r.addEventListener('mouseenter', () => set(r)); r.addEventListener('focus', () => set(r)); });
  rows.forEach(r => { const i = new Image(); i.src = r.dataset.img; });   // preload
  set(rows[0]);
});

// mosaic: the homepage "six ways in" — the frame locks onto the tile you point at, lines run from the intro box
document.querySelectorAll('.mz').forEach(sec => {
  const intro = sec.querySelector('.ex-intro'), frame = sec.querySelector('.ex-frame'), svg = sec.querySelector('.ex-lines'), NS = 'http://www.w3.org/2000/svg';
  const tiles = [...sec.querySelectorAll('.ex-tile')];
  const lines = Array.from({ length: 6 }, () => { const l = document.createElementNS(NS, 'line'); svg.appendChild(l); return l; });
  let cur = null, target = null, side = 'right';
  const rel = el => { const a = el.getBoundingClientRect(), b = sec.getBoundingClientRect(), z = window.__zoom || 1; return { x: (a.left - b.left) / z, y: (a.top - b.top) / z, w: a.width / z, h: a.height / z }; };
  const ends = r => { const TL = [r.x, r.y], TR = [r.x + r.w, r.y], BL = [r.x, r.y + r.h], BR = [r.x + r.w, r.y + r.h];
    if (side === 'top') return [TL, TR, BL, TL, TR, BR];
    if (side === 'bottom') return [TL, BL, BR, BL, BR, TR];
    if (side === 'left') return [TR, BR, TL, TR, BR, BL];
    return [TL, BL, TR, TL, BL, BR]; };
  function lock(t) {
    tiles.forEach(o => o.classList.toggle('on', o === t));
    frame.classList.toggle('on-photo', t.classList.contains('ex-photo'));
    const r = rel(t), i = rel(intro);
    side = r.x + r.w <= i.x + 4 ? 'left' : Math.abs(r.y - (i.y + i.h)) < 6 && r.x < i.x + i.w ? 'bottom' : Math.abs(r.x - (i.x + i.w)) < 6 && r.y < i.y ? 'top' : 'right';
    Object.assign(frame.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    target = ends(r); if (!cur) cur = target.map(p => p.slice());
  }
  tiles.forEach(t => { t.addEventListener('mouseenter', () => lock(t)); t.addEventListener('focus', () => lock(t)); });
  lock(tiles.find(t => t.hasAttribute('data-default')) || tiles[0]);
  addEventListener('resize', () => lock(tiles.find(t => t.classList.contains('on'))));
  (function tick() {
    const i = rel(intro), R = i.x + i.w, T = i.y, B = i.y + i.h, L = i.x;
    const starts = side === 'top' ? [[L, T], [L, T], [L, T], [R, T], [R, T], [R, T]]
      : side === 'bottom' ? [[L, B], [L, B], [L, B], [R, B], [R, B], [R, B]]
      : side === 'left' ? [[L, T], [L, T], [L, T], [L, B], [L, B], [L, B]]
      : [[R, T], [R, T], [R, T], [R, B], [R, B], [R, B]];
    cur.forEach((p, k) => { p[0] += (target[k][0] - p[0]) * .14; p[1] += (target[k][1] - p[1]) * .14; });
    lines.forEach((l, k) => { l.setAttribute('x1', starts[k][0]); l.setAttribute('y1', starts[k][1]); l.setAttribute('x2', cur[k][0]); l.setAttribute('y2', cur[k][1]); });
    requestAnimationFrame(tick);
  })();
});

// flyway map: four routes north → south, numbered stopover boxes; hover a flyway row to light its route
(() => {
  const svg = document.getElementById('flyMap'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', el = (t, a, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const R = [   // Pacific · Central · Mississippi · Atlantic (abstract, top = Arctic, bottom = South America)
    'M120 30 C 90 160, 150 260, 170 360 S 300 520, 390 610',
    'M300 30 C 280 150, 330 250, 340 360 S 380 520, 405 610',
    'M470 30 C 470 150, 450 250, 430 360 S 420 520, 415 610',
    'M690 30 C 700 160, 620 260, 560 360 S 460 520, 425 610' ];
  const ids = [['011', '047', '093', '137'], ['023', '127', '208', '214'], ['045', '088', '152', '301'], ['052', '117', '166', '412']];
  const routes = R.map(d => el('path', { d, class: 'route' }));
  const stops = routes.map((p, k) => { const L = p.getTotalLength();
    return [0.12, 0.38, 0.62, 0.86].map((f, j) => { const pt = p.getPointAtLength(L * f), g = el('g', { class: 'stop' });
      el('rect', { x: pt.x - 26, y: pt.y - 12, width: 52, height: 24 }, g); el('text', { x: pt.x - 20, y: pt.y + 4 }, g).textContent = 'AUD-' + ids[k][j]; return g; }); });
  const rows = [...document.querySelectorAll('#flyRows .row')];
  const on = k => { routes.forEach((p, j) => p.classList.toggle('on', j === k)); stops.forEach((s, j) => s.forEach(g => g.classList.toggle('on', j === k))); rows.forEach((r, j) => r.classList.toggle('on', j === k)); };
  rows.forEach((r, k) => { r.tabIndex = 0; r.addEventListener('mouseenter', () => on(k)); r.addEventListener('focus', () => on(k)); r.addEventListener('click', () => on(k)); });
  routes.forEach((p, k) => p.addEventListener('mouseenter', () => on(k)));
  on(0);
})();

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

// photo reel: the strip scrolls on its own; the bird passing the focus point grows into the big slot.
// hover = pause + that bird in colour
document.querySelectorAll('[data-reel]').forEach(strip => {
  const items = [...strip.children];
  items.forEach(f => strip.appendChild(f.cloneNode(true)));           // two loops so it never runs out
  let figs = [...strip.children], off = 0, paused = false;
  figs.forEach((f, k) => f.dataset.k = k);
  const GAP = 12, S = 150, BW = 110, BH = 175;                         // small 150 square → big 260 × 325 (as the old tall one)
  strip.addEventListener('mouseenter', () => paused = true); strip.addEventListener('mouseleave', () => paused = false);
  (function tick() {
    const W = strip.clientWidth, focus = W * 0.58;
    if (!paused && !REDUCE) off -= 0.45;
    let x = off;
    figs.forEach(f => {
      const k = +f.dataset.k, bw = S * [1, .82, 1.12, .9, 1.04, .86][k % 6], bh = S * [1, 1.38, .78, 1.2, .92, 1.55][k % 6];   // tall and short, a mixed rhythm
      const c = x + bw / 2, t = Math.max(0, 1 - Math.abs(c - focus) / 260), e = t * t * (3 - 2 * t);
      const w = bw + (S + BW - bw) * e; f.classList.toggle('focus', e > .6); f.style.left = x + 'px'; f.style.width = w + 'px'; f.style.height = (bh + (S + BH - bh) * e) + 'px';
      x += w + GAP;
    });
    const first = figs[0], fw = first.offsetWidth;
    if (off + fw + GAP < 0) { off += fw + GAP; strip.appendChild(first); figs = [...strip.children]; }
    requestAnimationFrame(tick);
  })();
});

// block highlight: sweep in once the sentence is on screen
(() => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .6 });
  document.querySelectorAll('mark.hl').forEach(m => io.observe(m)); })();

// mosaic tiles with data-go pick a filter on this page and scroll to the results
document.querySelectorAll('[data-go]').forEach(t => t.addEventListener('click', e => {
  const [list, f] = t.dataset.go.split(':'); if (!window.__setFilter || !window.__setFilter[list]) return;
  e.preventDefault(); window.__setFilter[list](f); const sec = document.getElementById(list).closest('section') || document.getElementById(list), z = window.__zoom || 1, bar = document.querySelector('header.bar');
  scrollTo({ top: scrollY + sec.getBoundingClientRect().top - (bar ? bar.getBoundingClientRect().height : 0) / 1 * 1, behavior: 'smooth' }); }));

// 1 · small screens: the nav opens as a full panel under the bar
(() => { const b = document.querySelector('.bar-menu'), nav = document.querySelector('.bar-nav'); if (!b || !nav) return;
  b.addEventListener('click', () => { const o = nav.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Close' : 'Menu'; document.body.classList.toggle('menu-open', o); }); })();

// ── motion: everything "finds focus, then locks", like the tracking frame ──
(() => {
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('motion');
  // 2 · cells rise in as they reach the screen (staggered along the row); photos open like a shutter
  const cells = [...document.querySelectorAll('main > section:not(.pg-hero):not(.d-hero) .cell, main > section:not(.pg-hero):not(.d-hero) .pg-ways > *, main > .grid .cell, .pg-ways > .cell')];
  const shots = [...document.querySelectorAll('.story-img, .w-img, .pg-photo, .tf-panel .tf-inner')];
  cells.forEach(c => { c.classList.add('rise'); const sib = [...c.parentElement.children].indexOf(c); c.style.setProperty('--d', (sib % 5) * 0.07 + 's'); });
  shots.forEach(s => s.classList.add('shut'));
  // 3 · numbers count up once
  const nums = [...document.querySelectorAll('.pg-stats .mid-num:not(#liveNum):not(.wk-v), [data-count]')];
  const count = el => { const m = el.textContent.match(/^([\d.,]+)(.*)$/); if (!m) return; const end = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length, t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3); el.textContent = (end * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[2]; if (k < 1) requestAnimationFrame(f); })(t0);
    setTimeout(() => { el.textContent = m[1] + m[2]; }, 1500); };   // always land on the real number
  if (R) { cells.concat(shots).forEach(c => c.classList.add('seen')); document.querySelectorAll('.chip').forEach(c => c.classList.add('seen')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; t.classList.add('seen'); if (t.__shot) t.__shot.classList.add('seen'); if (nums.includes(t)) count(t); io.unobserve(t); }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  shots.forEach(s => { s.parentElement.__shot = s; });
  new Set(cells.concat(nums, [...document.querySelectorAll('.chip')], shots.map(s => s.parentElement))).forEach(el => io.observe(el));   // a closed shutter has no visible area, so watch its holder
})();

// Birds index: point at a name — its photo locks on in a tracking frame that follows the cursor
(() => { const list = document.getElementById('guide'), f = document.querySelector('.idx-float'); if (!list || !f) return;
  const im = f.querySelector('img'), id = f.querySelector('.tf-id');
  list.querySelectorAll('.idx-row').forEach(r => { const pre = new Image(); pre.src = r.dataset.img;
    const show = () => { im.src = r.dataset.img; id.textContent = r.querySelector('.mono:last-child').textContent.replace(' ↗', '') + ' · ' + r.dataset.name; f.classList.add('on'); };
    r.addEventListener('mouseenter', show); r.addEventListener('focus', () => { show(); const b = r.getBoundingClientRect(), z = window.__zoom || 1; f.style.left = (b.right / z - 300) + 'px'; f.style.top = (b.top / z - 60) + 'px'; }); r.addEventListener('blur', () => f.classList.remove('on')); });
  list.addEventListener('mousemove', e => { const z = window.__zoom || 1; f.style.left = (e.clientX / z + 28) + 'px'; f.style.top = (e.clientY / z - 110) + 'px'; });
  list.addEventListener('mouseleave', () => f.classList.remove('on'));
  addEventListener('scroll', () => { if (!list.matches(':hover')) f.classList.remove('on'); }, { passive: true }); })();

// Our Work Flight Plan: the strip you point at opens
(() => { const fp = document.getElementById('fp'); if (!fp) return; const it = [...fp.children];
  it.forEach(a => { const on = () => it.forEach(b => b.classList.toggle('on', b === a)); a.addEventListener('mouseenter', on); a.addEventListener('focus', on); }); })();

// Act · booking calendar: pick a day → that day's programs → reserve one
(() => { const bk = document.getElementById('book'); if (!bk) return;
  const P = [   // recurring programs (prototype data, in the spirit of real Audubon center programs)
    { d: 6, t: '8 am', n: 'Morning bird walk', at: 'Audubon Center at Debs Park · Los\u00a0Angeles', cap: 16 },
    { d: 6, t: '10:30 am', n: 'Native plant volunteer day', at: 'Audubon Greenwich · Connecticut', cap: 20 },
    { d: 0, t: '9:30 am', n: 'Beginner birding', at: 'Constitution Marsh · New York', cap: 12 },
    { d: 0, t: '7:30 am', n: 'Shorebird count', at: 'Bolsa Chica Wetlands · California', cap: 15 },
    { d: 3, t: '6 pm', n: 'Bird ID night (online)', at: 'Zoom · all levels', cap: 200 }];
  const SPAN = [   // seasonal counts
    { a: '2026-12-14', b: '2027-01-05', t: '7 am', n: 'Christmas Bird Count circle', at: 'Join a count circle near you', cap: 25, sat: 1 },
    { a: '2027-02-12', b: '2027-02-15', t: 'All day', n: 'Great Backyard Bird Count', at: 'From your backyard · online checklist', cap: 999 }];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const key = d => d.toISOString().slice(0, 10), sameDay = (a, b) => key(a) === key(b);
  const hr = t => { const m = t.match(/([\d.:]+)\s*(am|pm)/); if (!m) return -1; let h = parseFloat(m[1].replace(':30', '.5')); if (m[2] === 'pm' && h < 12) h += 12; return h; };
  const seed = (d, i) => (d.getDate() * 7 + i * 13 + d.getMonth() * 3) % 11;
  const progs = d => { if (d < today) return []; const out = [];
    P.forEach((p, i) => { if (d.getDay() === p.d) out.push({ ...p, left: Math.max(2, Math.round(p.cap * (1 - seed(d, i) / 14))) }); });
    SPAN.forEach((p, i) => { const k = key(d); if (k >= p.a && k <= p.b && (!p.sat || d.getDay() % 6 === 0 || k === p.a)) out.push({ ...p, left: p.cap > 500 ? null : Math.max(3, p.cap - seed(d, i + 5)) }); });
    return out.sort((x, y) => hr(x.t) - hr(y.t)); };
  let view = new Date(today.getFullYear(), today.getMonth(), 1), sel = null, pick = null;
  // start on the first day from today that has programs
  for (let d = new Date(today); d - today < 60 * 864e5; d.setDate(d.getDate() + 1)) if (progs(d).length) { sel = new Date(d); break; }
  const M = bk.querySelector('.bk-month'), days = bk.querySelector('.bk-days'), list = bk.querySelector('.bk-list'), date = bk.querySelector('.bk-date'), go = document.getElementById('bk-go'), lab = go.querySelector('.btn-label');
  const fmt = (d, o) => d.toLocaleDateString('en-US', o);
  let setGo = () => { const on = !!pick; go.classList.toggle('off', !on); go.setAttribute('aria-disabled', !on);
    lab.textContent = on ? `Reserve a spot · ${fmt(sel, { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '')} · ${pick.t}` : 'Pick a program'; };
  let drawList = () => { pick = null; const ps = sel ? progs(sel) : [];
    date.textContent = sel ? `${fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' })} · ${ps.length} program${ps.length === 1 ? '' : 's'}` : 'Pick a day';
    list.innerHTML = ps.length ? ps.map((p, i) => `<button type="button" role="radio" aria-checked="false" class="bk-p" data-i="${i}"><span class="mono bk-t">${p.t}</span><span class="bk-n">${p.n}<small>${p.at}</small></span><span class="tf bk-f" aria-hidden="true"></span></button>`).join('')
      : '<p class="bk-none">Pick a date in dark type to see its programs.</p>';
    list.querySelectorAll('.bk-p').forEach(b => b.addEventListener('click', () => { list.querySelectorAll('.bk-p').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); pick = ps[+b.dataset.i]; setGo(); }));
    setGo(); };
  const WAVE = [0, 0, 0, 0, 0, 0, 0];   // column offsets: a wing beat, low in the middle
  let draw = () => { M.textContent = fmt(view, { month: 'long', year: 'numeric' });
    const pv = new Date(view.getFullYear(), view.getMonth() - 1, 1), nx = new Date(view.getFullYear(), view.getMonth() + 1, 1);
    bk.querySelector('.bk-prev').innerHTML = '← ' + fmt(pv, { month: 'short' }); bk.querySelector('.bk-next').innerHTML = fmt(nx, { month: 'short' }) + ' →'; bk.querySelector('.bk-prev').setAttribute('aria-label', 'Previous month, ' + fmt(pv, { month: 'long' })); bk.querySelector('.bk-next').setAttribute('aria-label', 'Next month, ' + fmt(nx, { month: 'long' }));
    const first = (view.getDay() + 6) % 7, n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    const cols = Array.from({ length: 7 }, (_, c) => [`<div class="bk-col" style="--o:${WAVE[c]}px"><span class="bk-w" aria-hidden="true">${'MTWTFSS'[c]}</span>`]);
    for (let i = 1; i <= n; i++) { const d = new Date(view.getFullYear(), view.getMonth(), i), c = progs(d).length, past = d < today, k = first + i - 1;
      cols[k % 7].push(`<button type="button" style="grid-row:${Math.floor(k / 7) + 2}" class="bk-d${past ? ' past' : ''}${c ? ' has' : ' none'}${sameDay(d, today) ? ' today' : ''}${sel && sameDay(d, sel) ? ' on' : ''}" data-k="${key(d)}" ${past || !c ? 'disabled' : ''} aria-label="${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}${c ? ', ' + c + (c === 1 ? ' program' : ' programs') : ', no programs'}"><span>${i}</span><span class="tf bk-f" aria-hidden="true"></span></button>`); }
    days.innerHTML = cols.map(c => c.join('') + '</div>').join('');
    days.querySelectorAll('.bk-d').forEach(b => b.addEventListener('click', () => { sel = new Date(b.dataset.k + 'T00:00'); draw(); drawList(); }));
    bk.querySelector('.bk-prev').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1); };
  bk.querySelectorAll('.bk-nav').forEach(b => b.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.step, 1); draw(); }));
  go.addEventListener('click', e => { if (!pick) { e.preventDefault(); list.querySelector('.bk-p')?.focus(); } });
  // the line: from the chosen day down to the box of its programs
  const line = bk.querySelector('.bk-line'), side = bk.querySelector('.bk-side');
  const link = () => { if (!line) return; const d = days.querySelector('.bk-d.on'), z = window.__zoom || 1, B = bk.getBoundingClientRect();
    if (!d) { line.style.opacity = 0; return; } const col = d.closest('.bk-col'), last = col ? [...col.querySelectorAll('.bk-d')].pop() : d, r = d.getBoundingClientRect(), lr = last.getBoundingClientRect(), S = side.getBoundingClientRect();
    line.style.opacity = 1; line.style.left = ((r.left + r.width / 2 - B.left) / z) + 'px'; const y0 = (last === d ? r.bottom : lr.bottom + 10 * z); line.style.top = ((y0 - B.top) / z) + 'px'; line.style.height = Math.max(0, (S.top - y0) / z) + 'px'; };
  const _dl = drawList; drawList = () => { _dl(); if (bk.classList.contains('bk-wave')) { const ps = sel ? progs(sel) : [], li = typeof lock !== 'undefined' && lock ? Math.max(0, ps.findIndex(p => p.n === lock)) : 0; list.querySelectorAll('.bk-p')[li]?.click(); } requestAnimationFrame(link); };
  addEventListener('resize', () => setTimeout(link, 80));
  // program cards ⇄ calendar: point = preview, click = lock (the tracking idea: find, then lock)
  const cards = [...document.querySelectorAll('.ev[data-ev]')]; let lock = null;
  const has = (k, n) => progs(new Date(k + 'T00:00')).some(p => p.n === n);
  const mark = n => { bk.classList.toggle('filtering', !!n);
    days.querySelectorAll('.bk-d[data-k]').forEach(b => b.classList.toggle('hl', !!n && !b.classList.contains('past') && has(b.dataset.k, n))); };
  const count = () => cards.forEach(c => { const m = c.querySelector('.ev-n'); if (!m) return;
    const n = days.querySelectorAll('.bk-d[data-k]:not(.past)').length ? [...days.querySelectorAll('.bk-d[data-k]:not(.past)')].filter(b => has(b.dataset.k, c.dataset.ev)).length : 0;
    m.textContent = n ? `${n} date${n === 1 ? '' : 's'} in ${fmt(view, { month: 'long' })}` : `None in ${fmt(view, { month: 'long' })}`; });
  const _draw = draw; draw = () => { _draw(); mark(lock); count();
    days.querySelectorAll('.bk-d.has').forEach(b => b.addEventListener('click', () => { if (lock && !has(b.dataset.k, lock)) { lock = null; cards.forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); mark(null); say(); } }));
    days.querySelectorAll('.bk-d.has').forEach(b => { b.addEventListener('mouseenter', () => { const ns = progs(new Date(b.dataset.k + 'T00:00')).map(p => p.n); cards.forEach(c => c.classList.toggle('lit', ns.includes(c.dataset.ev))); });
      b.addEventListener('mouseleave', () => cards.forEach(c => c.classList.remove('lit'))); }); };
  cards.forEach(c => {
    c.addEventListener('mouseenter', () => mark(c.dataset.ev)); c.addEventListener('focus', () => mark(c.dataset.ev));
    c.addEventListener('mouseleave', () => mark(lock)); c.addEventListener('blur', () => mark(lock));
    c.addEventListener('click', () => {
      if (lock === c.dataset.ev) { lock = null; cards.forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); mark(null); return; }
      lock = c.dataset.ev; cards.forEach(x => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
      for (let d = new Date(today); d - today < 120 * 864e5; d.setDate(d.getDate() + 1)) { const ps = progs(d), i = ps.findIndex(p => p.n === lock);
        if (i > -1) { sel = new Date(d); view = new Date(d.getFullYear(), d.getMonth(), 1); draw(); drawList(); list.querySelectorAll('.bk-p')[i]?.click(); return; } } }); });
  // state line: says what the calendar is showing; ✕ clears the lock
  const st = document.querySelector('.act-state');
  const say = () => { if (!st) return; st.innerHTML = lock ? `Showing: ${cards.find(c => c.dataset.ev === lock).querySelector('h3').textContent} · <button type="button" class="act-clear">✕ Clear</button>` : 'All programs · point at one to see its dates';
    st.querySelector('.act-clear')?.addEventListener('click', () => { lock = null; cards.forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); mark(null); say(); }); };
  cards.forEach(c => c.addEventListener('click', () => setTimeout(say, 0)));
  // add to calendar: a real .ics for the chosen program
  const ics = document.getElementById('bk-ics');
  const _sg = setGo; setGo = () => { _sg(); if (!ics) return; ics.hidden = !pick; if (!pick) return;
    const hh = hr(pick.t), d = new Date(sel); if (hh >= 0) d.setHours(Math.floor(hh), (hh % 1) * 60); const e = new Date(d.getTime() + 2 * 36e5), f = x => x.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Audubon//Programs//EN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@audubon', 'DTSTAMP:' + f(new Date()), hh >= 0 ? 'DTSTART:' + f(d) : 'DTSTART;VALUE=DATE:' + key(sel).replace(/-/g, ''), hh >= 0 ? 'DTEND:' + f(e) : '', 'SUMMARY:' + pick.n, 'LOCATION:' + pick.at.replace(/\u00a0/g, ' '), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    ics.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body); ics.download = pick.n.toLowerCase().replace(/[^a-z]+/g, '-') + '.ics'; };
  // keys: ← → move between dates that have programs, ↑ ↓ by a week
  days.addEventListener('keydown', e => { const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!m || !sel) return; e.preventDefault();
    for (let d = new Date(sel), i = 0; i < 60; i++) { d.setDate(d.getDate() + m); if (d < today) return; if (progs(d).length) { sel = new Date(d); view = new Date(d.getFullYear(), d.getMonth(), 1); draw(); drawList(); days.querySelector('.bk-d.on')?.focus(); return; } } });
  // whichever side you use grows
  const top = bk.closest('.act-top');
  if (top) { top.querySelector('.act-ev')?.addEventListener('pointerdown', () => { top.classList.add('use-ev'); top.classList.remove('use-cal'); });
    top.querySelector('.act-cal')?.addEventListener('pointerdown', () => { top.classList.add('use-cal'); top.classList.remove('use-ev'); }); }
  draw(); drawList(); })();
// keep --z (page zoom) in CSS so "full screen" heights stay one screen under the 1440 zoom
(() => { const set = () => document.documentElement.style.setProperty('--z', window.__zoom || 1); set(); addEventListener('resize', () => setTimeout(set, 50)); })();

// program cards take turns: every few seconds the next card changes to its next photo and is the one in colour; the rest stay black and white
(() => {
  const cards = [...document.querySelectorAll('.act-top .ev')];
  if (!cards.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = cards.map(c => ({ ims: [...c.querySelectorAll('.ev-ph .ph')], ticks: [...c.querySelectorAll('.ev-tick i')], i: 0 }));
  state.forEach(st => st.ims.forEach(m => m.loading = 'eager'));
  let turn = -1;
  const step = () => {
    const vis = cards.map((c, n) => n).filter(n => cards[n].offsetParent);
    if (!vis.length) return;
    turn = vis[(vis.indexOf(turn) + 1) % vis.length];
    cards.forEach((c, n) => c.classList.toggle('turn', n === turn));
    const st = state[turn];
    if (!still && st.ims.length > 1) { st.i = (st.i + 1) % st.ims.length; st.ims.forEach((m, j) => m.classList.toggle('cur', j === st.i)); st.ticks.forEach((m, j) => m.classList.toggle('cur', j === st.i)); }
  };
  // open on every card's cover photo; the first turn comes after a pause
  setTimeout(() => { step(); setInterval(step, 2600); }, 2600);
})();

// Act opens ready to use: programs side open, Morning bird walk chosen and its next date framed
(() => {
  const card = document.querySelector('.act-top .ev[data-ev="Morning bird walk"]');
  if (card && !document.querySelector('.act-top .ev.on')) requestAnimationFrame(() => card.click());
})();

// Our Work · Areas of focus: same cursor-following tracking photo as the Birds index
(() => { const list = document.getElementById('areas'), f = document.querySelector('.idx-float'); if (!list || !f) return;
  const im = f.querySelector('img'), id = f.querySelector('.tf-id');
  list.querySelectorAll('.ed-area').forEach(r => { const pre = new Image(); pre.src = r.dataset.img;
    r.addEventListener('mouseenter', () => { im.src = r.dataset.img; id.textContent = r.dataset.cap; f.classList.add('on'); }); });
  list.addEventListener('mousemove', e => { const z = window.__zoom || 1; f.style.left = (e.clientX / z + 28) + 'px'; f.style.top = (e.clientY / z - 110) + 'px'; });
  list.addEventListener('mouseleave', () => f.classList.remove('on'));
  addEventListener('scroll', () => { if (!list.matches(':hover')) f.classList.remove('on'); }, { passive: true }); })();
// Areas of focus: keyboard focus shows the same photo, placed beside the row
(() => { const list = document.getElementById('areas'), f = document.querySelector('.idx-float'); if (!list || !f) return;
  const im = f.querySelector('img'), id = f.querySelector('.tf-id');
  list.querySelectorAll('.ed-area').forEach(r => { r.addEventListener('focus', () => { im.src = r.dataset.img; id.textContent = r.dataset.cap; const b = r.getBoundingClientRect(), z = window.__zoom || 1; f.style.left = (b.left / z + b.width / z * .45) + 'px'; f.style.top = (b.top / z - 60) + 'px'; f.classList.add('on'); }); r.addEventListener('blur', () => f.classList.remove('on')); }); })();

// Our Work · science pair: one tracking frame locks on each subject in turn; pointing at a photo holds it there
(() => { const pair = document.querySelector('.ed-two'); if (!pair) return; const it = [...pair.querySelectorAll('.story-img')]; if (it.length < 2) return;
  let i = 1, hold = false; const set = k => it.forEach((e, j) => e.classList.toggle('lock', j === k));
  set(i); setInterval(() => { if (hold) return; i = (i + 1) % it.length; set(i); }, 3400);
  it.forEach((e, j) => { e.addEventListener('mouseenter', () => { hold = true; i = j; set(j); }); e.addEventListener('mouseleave', () => { hold = false; }); }); })();

// Last screen: the section above the footer grows so section + footer fill the view exactly — its top line meets the top bar's line (no sliver of the previous section)
(() => { const foot = document.querySelector('footer'), bar = document.querySelector('header.bar'); if (!foot || !bar) return;
  let last = foot.previousElementSibling; while (last && (last.tagName === 'MAIN' || last.tagName === 'SCRIPT')) last = last.tagName === 'MAIN' ? last.lastElementChild : last.previousElementSibling; if (!last) return;
  const fit = () => { if (innerWidth < 1000) return; const z = window.__zoom || 1;
    const grids = last.matches('.grid') ? [last] : [...last.querySelectorAll(':scope > .grid')], g = grids[grids.length - 1]; if (!g) return; g.style.minHeight = '';
    const need = innerHeight / z - bar.getBoundingClientRect().height / z - foot.getBoundingClientRect().height / z, have = last.getBoundingClientRect().height / z;
    if (have < need && need - have < 140) g.style.minHeight = Math.ceil(g.getBoundingClientRect().height / z + need - have) + 'px'; };
  addEventListener('load', fit); addEventListener('resize', fit); setTimeout(fit, 600); })();

// Birds · Where it lives: the strip glides slowly one card at a time (1.8s glide, every 4.8s) and loops. ← → buttons (and arrow keys) move it by hand;
// a hand move pauses the auto-step for a while. The card at the centre lights up (colour + frame); pointing at a card lights that one.
(() => { const strip = document.querySelector('.hab'); if (!strip) return; const orig = [...strip.querySelectorAll('.hab-i')]; const n = orig.length; if (!n) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = document.createElement('div'); track.className = 'hab-track'; orig.forEach(e => track.appendChild(e));
  orig.forEach(e => { const c = e.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; c.addEventListener('click', ev => { ev.preventDefault(); e.click(); }); track.appendChild(c); });
  strip.appendChild(track);
  const size = () => strip.style.setProperty('--cw', ((strip.clientWidth - 4) / 4.5) + 'px'); size(); addEventListener('resize', size);
  const all = [...track.children]; let idx = 0, hover = null, seen = false, pauseTill = 0;
  const step = () => all[1].offsetLeft - all[0].offsetLeft;
  let slow = true; const ease = () => slow ? 'transform 1.8s cubic-bezier(.45,0,.25,1)' : 'transform .9s cubic-bezier(.3,.7,.2,1)';
  const place = (anim) => { track.style.transition = anim && !still ? ease() : 'none'; track.style.transform = `translate3d(${-idx * step()}px,0,0)`; };
  // lit card = the one in the 3rd slot (the middle of the 4½ on screen), or the one under the pointer
  const light = () => { const k = hover ? all.indexOf(hover) % n : (idx + 2) % n; all.forEach((c, j) => c.classList.toggle('on', j % n === k && (hover ? c === hover : j === idx + 2))); };
  const go = d => { if (d < 0 && idx === 0) { idx = n; place(false); void track.offsetWidth; }
    if (d > 0 && idx >= n) { idx -= n; place(false); void track.offsetWidth; }   // fast clicks never run past the copies
    idx += d; place(true); light(); };
  track.addEventListener('transitionend', e => { if (e.target !== track) return; if (idx >= n) { idx -= n; place(false); light(); } });
  addEventListener('resize', () => place(false));
  document.querySelectorAll('.hab-btn').forEach(b => b.addEventListener('click', () => { slow = false; go(+b.dataset.d); pauseTill = Date.now() + 9000; }));
  strip.tabIndex = 0; strip.setAttribute('aria-label', 'Habitats — use the arrow keys to move');
  strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slow = false; go(e.key === 'ArrowRight' ? 1 : -1); pauseTill = Date.now() + 9000; } });
  new IntersectionObserver(es => es.forEach(en => { seen = en.isIntersecting; }), { threshold: .3 }).observe(strip);
  if (!still) setInterval(() => { if (seen && !hover && !document.hidden && Date.now() > pauseTill) { slow = true; go(1); } }, 4800);
  place(false); light();
  all.forEach(c => { c.addEventListener('mouseenter', () => { hover = c; light(); }); c.addEventListener('focus', () => { hover = c; light(); }); });
  strip.addEventListener('mouseleave', () => { hover = null; light(); }); strip.addEventListener('focusout', () => { hover = null; light(); }); })();

// Migration · Explorer: search 451 species (or tap a pick) → the live map loads that bird's year
(() => { const f = document.getElementById('mxFrame'); if (!f) return; const q = document.getElementById('mxQ'), dl = document.getElementById('mxList'), picks = [...document.querySelectorAll('.mx-pick')];
  const URL0 = 'https://explorer.audubon.org/explore/species/', load = k => { f.src = URL0 + k + '/migration?sidebar=collapse&selectedHex='; picks.forEach(p => p.setAttribute('aria-pressed', p.dataset.k === k)); };
  const run = () => { const S = window.MX_SPECIES || []; if (dl && !dl.children.length) dl.innerHTML = S.map(x => `<option value="${x[0]}">`).join('');
    const v = (q.value || '').trim().toLowerCase(); if (!v) return; const hit = S.find(x => x[0].toLowerCase() === v) || S.find(x => x[0].toLowerCase().startsWith(v)) || S.find(x => x[0].toLowerCase().includes(v));
    q.closest('label').classList.toggle('miss', !hit); if (hit) { q.value = hit[0]; load(hit[1]); q.blur(); } };
  if (q) { q.addEventListener('focus', run, { once: true }); q.addEventListener('change', run); q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } }); }
  picks.forEach(p => p.addEventListener('click', () => { if (q) q.value = ''; load(p.dataset.k); })); })();

// Migration · 03 mosaic: one frame sits on the tile you point at (starts on 01); that photo turns colour;
// tracking lines run from the right corners of the intro cell to the frame's corners — same as the home "six ways in"
(() => { const g = document.querySelector('.mh'); if (!g) return; const fr = g.querySelector('.mh-frame'), svg = g.querySelector('.mh-lines'), intro = g.querySelector('.mh-intro'), tiles = [...g.querySelectorAll('.mh-tile')];
  const NS = 'http://www.w3.org/2000/svg', lines = Array.from({ length: 6 }, () => { const l = document.createElementNS(NS, 'line'); svg.appendChild(l); return l; });
  const I = 10; let cur = null, target = null, on = tiles[0];
  const put = t => { on = t; tiles.forEach(x => x.classList.toggle('on', x === t));
    const r = { x: t.offsetLeft + I, y: t.offsetTop + I, w: t.offsetWidth - 2 * I, h: t.offsetHeight - 2 * I };
    Object.assign(fr.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); fr.classList.toggle('dark', !t.classList.contains('ex-photo'));
    const TL = [r.x, r.y], TR = [r.x + r.w, r.y], BL = [r.x, r.y + r.h], BR = [r.x + r.w, r.y + r.h];
    target = [TL, BL, TR, TL, BL, BR]; if (!cur) cur = target.map(p => p.slice()); };
  tiles.forEach(t => { t.addEventListener('mouseenter', () => put(t)); t.addEventListener('focus', () => put(t)); });
  addEventListener('resize', () => put(on)); put(on);
  (function tick() { const R = intro.offsetLeft + intro.offsetWidth, T = intro.offsetTop, B = T + intro.offsetHeight;
    const st = [[R, T], [R, T], [R, T], [R, B], [R, B], [R, B]];
    cur.forEach((p, k) => { p[0] += (target[k][0] - p[0]) * .14; p[1] += (target[k][1] - p[1]) * .14; });
    lines.forEach((l, k) => { l.setAttribute('x1', st[k][0]); l.setAttribute('y1', st[k][1]); l.setAttribute('x2', cur[k][0]); l.setAttribute('y2', cur[k][1]); });
    requestAnimationFrame(tick); })(); })();

// Migration · 03: the home "six ways in" mosaic, copied as-is (same frame + tracking lines), with Migration content
function exploreMosaic() {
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
if (document.getElementById('explore') && document.getElementById('exLines')) exploreMosaic();

// Migration · the embedded Explorer scrolls our page when it loads (it focuses its map). Hold the page where the
// visitor left it: any scroll that doesn't follow their own wheel / key / touch / drag within the guard window is undone.
(() => { const f = document.getElementById('mxFrame'); if (!f) return;
  let lastInput = 0, keepY = scrollY, guardTill = Date.now() + 15000;
  ['wheel', 'touchstart', 'touchmove', 'keydown', 'mousedown'].forEach(ev => addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
  addEventListener('scroll', () => { const own = Date.now() - lastInput < 1200;
    if (own || Date.now() > guardTill) { keepY = scrollY; return; }
    if (Math.abs(scrollY - keepY) > 2) scrollTo({ top: keepY, behavior: 'instant' }); }, { passive: true });
  f.addEventListener('load', () => { guardTill = Math.max(guardTill, Date.now() + 6000); });
  document.querySelectorAll('.mx-pick').forEach(p => p.addEventListener('click', () => { keepY = scrollY; guardTill = Date.now() + 10000; }));
  const q = document.getElementById('mxQ'); if (q) q.addEventListener('change', () => { keepY = scrollY; guardTill = Date.now() + 10000; }); })();

// Stories · 01 Story of the week: one tracking frame moves across the collage (on its own, or to the photo you point at);
// that photo turns colour and the text column tells how that bird holds the cold. Week number is the real one.
(() => { const box = document.querySelector('.sw-open'); if (!box) return;
  const fr = box.querySelector('.sw-frame'), ps = [...box.querySelectorAll('.sw-ph[data-n]')], nm = document.getElementById('swName'), ft = document.getElementById('swFact'), by = document.getElementById('swBy'), wk = document.getElementById('swWeek');
  if (wk) { const d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); wk.textContent = 'Week ' + Math.ceil(((t - y0) / 864e5 + 1) / 7); }
  const I = 8; let on = ps.findIndex(p => p.dataset.n === 'Common Merganser'); if (on < 0) on = 0; let hold = 0;
  const put = k => { on = k; const p = ps[k];
    ps.forEach((x, j) => x.classList.toggle('on', j === k));
    Object.assign(fr.style, { left: (p.offsetLeft - I) + 'px', top: (p.offsetTop - I) + 'px', width: (p.offsetWidth + 2 * I) + 'px', height: (p.offsetHeight + 2 * I) + 'px' });
    if (nm.textContent !== p.dataset.n) { ft.parentElement.classList.add('swap'); setTimeout(() => { nm.textContent = p.dataset.n; ft.textContent = p.dataset.f; if (by) by.textContent = p.dataset.c || ''; ft.parentElement.classList.remove('swap'); }, 200); } };
  // pointer or keyboard picks a bird; anywhere inside the opener (reading the text too) pauses the cycle;
  // it only runs while the opener is on screen, and never with reduced motion
  let inside = false, seen = true; const still = matchMedia('(prefers-reduced-motion: reduce)');
  ps.forEach((p, k) => { p.tabIndex = 0; p.setAttribute('role', 'button'); p.setAttribute('aria-label', 'Track the ' + p.dataset.n);
    p.addEventListener('mouseenter', () => put(k)); p.addEventListener('focus', () => put(k)); p.addEventListener('click', () => { hold = Date.now() + 15000; put(k); }); });
  box.addEventListener('mouseenter', () => { inside = true; }); box.addEventListener('mouseleave', () => { inside = false; hold = Date.now() + 2500; });
  box.addEventListener('focusin', () => { inside = true; }); box.addEventListener('focusout', () => { inside = false; });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }, { threshold: .3 }).observe(box);
  setInterval(() => { const f = box.contains(document.activeElement); if (f) { const k = ps.indexOf(document.activeElement); if (k > -1 && k !== on) put(k); } if (!inside && !f && seen && !still.matches && Date.now() > hold && !document.hidden) put((on + 1) % ps.length); }, 4800);
  addEventListener('resize', () => put(on));
  fr.style.transition = 'none'; put(on); fr.offsetWidth; fr.style.transition = '';   // first frame lands on the lit bird at once, no slide-in
  if (document.fonts) document.fonts.ready.then(() => put(on)); })();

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
