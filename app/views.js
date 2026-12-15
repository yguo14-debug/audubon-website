// Audubon Bird Guide — full app experience: tabs (Home · Explore · ID · Guide · Me), camera ID flow, species page.
// Same system as home: white ground, brown hairlines, colour used sparingly and always against white.
const P = (p, w = 700) => `https://media.audubon.org/${p}?width=${w}&auto=webp&quality=80`;
const SPECIES = [
  { id: 'yewa', n: 'Yellow Warbler', l: 'Setophaga petechia', fam: 'Wood-warblers', p: P('2026-09/Aud_APA-NA-2026_yellow-warbler_A0_44635-0_Photo-Cody-Cianfrance.jpg'), cr: 'Cody Cianfrance', len: '12–13 cm', wing: '16–20 cm', song: 'sweet-sweet-sweet, I’m so sweet', from: 'Alaska & Canada', to: 'Central America', km: '5,000', season: 'May – Sep', near: 64, shape: 'Songbird', col: 'Yellow', ar: 600 / 361, box: [.47, .19, .21, .29], tag: 412 },
  { id: 'grhe', n: 'Green Heron', l: 'Butorides virescens', fam: 'Herons', p: P('2026-09/40_Aud_APA-NA-2026_Green-Heron_A0_46953-0_Photo-Joshua-Zhou.jpg'), cr: 'Joshua Zhou', len: '41–46 cm', wing: '64–68 cm', song: 'a sharp skeow', from: 'Eastern US', to: 'Mexico & Caribbean', km: '3,000', season: 'Apr – Oct', near: 41, shape: 'Wader', col: 'Green', ar: 600 / 375, box: [.34, .26, .26, .45], tag: 118 },
  { id: 'bobo', n: 'Bobolink', l: 'Dolichonyx oryzivorus', fam: 'Blackbirds', p: P('2024-01/Web_Aud_APA-2022_Bobolink_A1_18800-0_Photo-Garold-W-Sneegas.jpg'), cr: 'Garold W. Sneegas', len: '16–18 cm', wing: '27 cm', song: 'a bubbly, tumbling jumble', from: 'Northern prairies', to: 'Argentina', km: '10,000', season: 'May – Aug', near: 82, shape: 'Songbird', col: 'Black', tag: 41 },
  { id: 'cote', n: 'Common Tern', l: 'Sterna hirundo', fam: 'Gulls & terns', p: P('2026-09/28_Aud_APA-NA-2026_Common-Tern_A1_47977-0_Photo-Daniel-Cherel.jpg'), cr: 'Daniel Cherel', len: '31–35 cm', wing: '75–80 cm', song: 'a harsh kee-arr', from: 'Atlantic coast', to: 'South America', km: '8,000', season: 'May – Sep', near: 92, shape: 'Seabird', col: 'White', tag: 207 },
  { id: 'bnst', n: 'Black-necked Stilt', l: 'Himantopus mexicanus', fam: 'Stilts', p: P('2025-04/Aud_APA-2021_Black-necked-Stilt_A1_16229-4_TS_Photo-Peter-Brannon-Web%20size.jpg'), cr: 'Peter Brannon', len: '35–39 cm', wing: '71 cm', song: 'a yapping kek-kek', from: 'Western wetlands', to: 'Mexico', km: '2,500', season: 'Apr – Sep', near: 64, shape: 'Wader', col: 'Black', tag: 330 },
  { id: 'greg', n: 'Great Egret', l: 'Ardea alba', fam: 'Herons', p: P('2026-09/11_Aud_APA-NA-2026_Great-Egret_A1_43088-0_Photo-Briar-Richard.jpg'), cr: 'Briar Richard', len: '94–104 cm', wing: '131–145 cm', song: 'a low croak', from: 'Eastern US', to: 'Gulf coast', km: '1,500', season: 'All year', near: 51, shape: 'Wader', col: 'White', tag: 96 },
  { id: 'amke', n: 'American Kestrel', l: 'Falco sparverius', fam: 'Falcons', p: P('2026-11/Aud_APA-2023_American-Kestrel_A1_22640-6_Photo-Binh-Nguyen.jpg'), cr: 'Binh Nguyen', len: '22–31 cm', wing: '51–61 cm', song: 'a quick killy-killy-killy', from: 'Northern US', to: 'Southern US', km: '1,200', season: 'All year', near: 38, shape: 'Raptor', col: 'Brown', tag: 522 },
  { id: 'labu', n: 'Lazuli Bunting', l: 'Passerina amoena', fam: 'Cardinals', p: P('2026-09/60_Aud_APA-NA-2026_Lazuli-bunting-%28Passerina-amoena%29_A1_45875-2_Photo-Steven-McKerrall.jpg'), cr: 'Steven McKerrall', len: '13–15 cm', wing: '22 cm', song: 'a bright, scratchy warble', from: 'Western US', to: 'Mexico', km: '2,000', season: 'May – Aug', near: 12, shape: 'Songbird', col: 'Blue', tag: 618 },
  { id: 'tusw', n: 'Tundra Swan', l: 'Cygnus columbianus', fam: 'Swans', p: P('nas_birdapi_hero/h_apa_2016-a1_2888_1_tundra-swan_mark_boyd_kk_adult.jpg'), cr: 'Mark Boyd', len: '120–150 cm', wing: '190–210 cm', song: 'a mellow, bugling hoo-ho-hoo', from: 'Arctic tundra', to: 'Chesapeake Bay', km: '6,000', season: 'Nov – Mar', near: 22, shape: 'Seabird', col: 'White', tag: 233 },
  { id: 'wegu', n: 'Western Gull', l: 'Larus occidentalis', fam: 'Gulls & terns', p: P('2026-09/71_Aud_APA-NA-2026_Western-Gull_A0_48159-0_Photo-Nathan-McCall.jpg'), cr: 'Nathan McCall', len: '55–68 cm', wing: '130–144 cm', song: 'a long laughing call', from: 'Pacific coast', to: 'Pacific coast', km: '—', season: 'All year', near: 8, shape: 'Seabird', col: 'White', tag: 704 },
  { id: 'pusa', n: 'Purple Sandpiper', l: 'Calidris maritima', fam: 'Sandpipers', p: P('2026-09/15_Aud_APA-NA-2026_Purple-Sandpiper_A1_45238-0_Photo-Rachel-Malone.jpg'), cr: 'Rachel Malone', len: '20–22 cm', wing: '42–46 cm', song: 'a soft kweet', from: 'High Arctic', to: 'Atlantic rocks', km: '4,000', season: 'Nov – Apr', near: 27, shape: 'Wader', col: 'Grey', tag: 451 },
  { id: 'wesp', n: 'Western Snowy Plover', l: 'Charadrius nivosus', fam: 'Plovers', p: P('2026-09/06_Aud_APA-NA-2026_Western-Snowy-Plover_A0_48298-1_Photo-Nan-Li.jpg'), cr: 'Nan Li', len: '15–17 cm', wing: '34–43 cm', song: 'a soft tu-wheet', from: 'Pacific beaches', to: 'Pacific beaches', km: '—', season: 'All year', near: 58, shape: 'Wader', col: 'Grey', tag: 286 },
  { id: 'weme', n: 'Western Meadowlark', l: 'Sturnella neglecta', fam: 'Blackbirds', p: P('2026-12/Aud_APA-2020_Western-Meadowlark_A1-10874-4_TS_Photo-Matthew-Oconnor.jpg'), cr: 'Matthew O’Connor', len: '16–26 cm', wing: '41 cm', song: 'a fluting, gurgling song', from: 'Great Plains', to: 'Southern US', km: '1,500', season: 'All year', near: 31, shape: 'Songbird', col: 'Yellow', tag: 377 },
  { id: 'libe', n: 'Little Bee-eater', l: 'Merops pusillus', fam: 'Bee-eaters', p: '', len: '15–17 cm', wing: '24 cm', song: 'a soft, tinkling tsip', from: 'Savanna edges', to: 'Stays put', km: '—', season: 'All year', near: 84, shape: 'Songbird', col: 'Green', tag: 512 },
];
const byId = id => SPECIES.find(s => s.id === id);
const byName = n => SPECIES.find(s => s.n === n || s.n.endsWith(n));
const mine = new Set(['tusw', 'grhe', 'labu', 'wegu', 'greg', 'amke', 'cote', 'bnst', 'wesp', 'weme', 'pusa']);   // "your birds"
const SEEN = { tusw: 'Seen last winter', grhe: 'Seen in October', labu: 'Seen in September', wegu: 'Seen in August', greg: 'Seen in July', amke: 'Seen in June', cote: 'Seen 2 days ago', bnst: 'Seen this week', wesp: 'Seen 5 days ago', weme: 'Seen last week', pusa: 'Seen last week' };

// iPhone-style back: swipe in from the left edge closes the page on top
function swipeBack(el) { let x0 = null;
  el.addEventListener('pointerdown', e => { const r = el.getBoundingClientRect(); x0 = e.clientX - r.left < 28 ? e.clientX : null; });
  el.addEventListener('pointermove', e => { if (x0 === null) return; el.style.transition = 'none'; el.style.transform = `translateX(${Math.max(0, e.clientX - x0)}px)`; });
  const end = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; el.style.transition = ''; el.style.transform = ''; if (dx > 90) pop(el); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); }

// ── page stack: profile, your birds, field guide open on top of each other; back pops one; a tab clears all ──
const STACK = [];
function push(el) { const i = STACK.indexOf(el); if (i > -1) STACK.splice(i, 1); STACK.push(el); el.style.zIndex = 20 + STACK.length; el.classList.add('on'); }
function pop(el) { el = el || STACK[STACK.length - 1]; if (!el) return; const i = STACK.indexOf(el); if (i > -1) STACK.splice(i, 1); el.classList.remove('on');
  if (el.dataset.clone) setTimeout(() => el.remove(), 550); }   // each profile is its own page; gone once you leave it
function popAll() { while (STACK.length) pop(); }

// ── tabs: See · Move · ID · Share · Me (Guide opens from See) ──
const VIEWS = { See: 'scroll', Move: 'vExplore', Share: 'vShare', Me: 'vMe' };
function go(name) {
  popAll();   // a tab always takes you out
  Object.entries(VIEWS).forEach(([k, id]) => document.getElementById(id).classList.toggle('off', k !== name));
  document.querySelectorAll('.tabs .tab').forEach(t => t.classList.toggle('on', t.dataset.v === name));
  const v = document.getElementById(VIEWS[name]); v.scrollTop = 0;
  v.querySelectorAll('.rv:not(.in)').forEach(e => e.classList.add('in'));
  if (name === 'Move') moveOn(); if (name === 'Me') meDraw(); if (name === 'Share') logDraw();
}

// ── your log (what the shutter saves) ──
const LOG = [{ id: 'cote', t: '6:52 am', where: 'The Lake', how: 'Photo' }, { id: 'weme', t: '7:30 am', where: 'Long Meadow', how: 'Sound' }];
function logDraw() {
  document.getElementById('log').innerHTML = LOG.map(e => { const s = byId(e.id);
    return `<li data-sp="${s.id}"><img src="${s.p.replace('width=700', 'width=200')}" alt=""><div class="log-txt"><span class="log-how">${e.how}</span><b>${s.n}</b><span class="label">${e.t} · ${e.where}</span></div><span class="log-go" aria-hidden="true">→</span></li>`; }).join('');
  const N = document.getElementById('shN'); if (!N) return;
  N.textContent = LOG.length; document.getElementById('shP').textContent = new Set(LOG.map(e => e.where)).size;
  const times = LOG.map(e => e.t).filter(t => /\d:\d\d/.test(t)).sort((a, b) => { const m = t => { const [h, r] = t.split(':'); return (+h % 12 + (/PM/i.test(t) ? 12 : 0)) * 60 + parseInt(r); }; return m(a) - m(b); });
  document.getElementById('shF').textContent = (times[0] || 'Now').replace(/\s?[AP]M/i, '');
}

// ── Explore: tonight's migration + hotspots ──
let exStarted = false;
function exploreOn() {
  if (exStarted) return; exStarted = true;
  network('exNet', 'vExplore');
  const n = document.getElementById('exCount'); count(n, 2436110, 1500);
  setInterval(() => { n.textContent = (+n.textContent.replace(/,/g, '') + Math.round(Math.random() * 40)).toLocaleString('en-US'); }, 2000);
}


// ── Take action (Me): three pledges, each a page with its story, how to help, and a short sign form ──
const ACTS = [
  { id: 'lights', tag: 'Lights Out', t: 'Lights out, birds through.', one: 'Most birds migrate at night. City lights pull them off course.', img: SPECIES.find(s => s.id === 'grhe').p,
    lede: 'Every spring and fall, billions of birds cross the country by night, steering by the stars. Bright buildings confuse them, and hundreds of millions die hitting glass in the US each year. Darker nights are an easy fix.',
    help: ['Switch off decorative and spot lights after 11 pm.', 'Close the blinds when you leave a lit room at night.', 'Point outdoor lights down, with shields and timers.'],
    pledge: 'I’ll keep my lights low during migration and ask my building to do the same.' },
  { id: 'plants', tag: 'Plants for Birds', t: 'Plant a stopover.', one: 'Native plants feed the insects that feed birds.', img: SPECIES.find(s => s.id === 'yewa').p,
    lede: 'A tired warbler needs food fast. Native plants host the caterpillars that baby birds live on, and most lawns host almost none. Even one pot on a balcony counts.',
    help: ['Swap a patch of lawn for native plants.', 'Skip pesticides so insects can thrive.', 'Leave seed heads standing through winter.'],
    pledge: 'I’ll grow at least one native plant for birds this year.' },
  { id: 'climate', tag: 'Climate', t: 'Speak up for a cooler sky.', one: 'Warming is moving the places birds need to live.', img: '../assets/climate-ice-river.webp',
    lede: 'From the Common Loon’s lakes to the Wood Thrush’s forests, a warming climate is shifting where birds can live. Cutting carbon now keeps more of those places safe.',
    help: ['Ask your elected leaders for clean energy.', 'Cut energy use at home.', 'Support healthy forests, farms and wetlands.'],
    pledge: 'I’ll stand with Audubon and ask my leaders to act on climate.' },
];
const signed = new Set(); let signer = {};
function actDraw() {
  const row = document.getElementById('actRow'); if (!row) return;
  row.innerHTML = ACTS.map((a, i) => `<a class="act-card${signed.has(a.id) ? ' done' : ''}" data-act="${a.id}"><figure class="arch-fig"><img src="${a.img}" alt=""><span class="tf act-frame"></span></figure>
    <span class="label act-tag">${String(i + 1).padStart(2, '0')} · ${a.tag}</span><h3>${a.t}</h3><p>${a.one}</p>
    <span class="act-go">${signed.has(a.id) ? 'Signed ✓' : 'Sign the pledge →'}</span></a>`).join('');
  document.getElementById('actN').textContent = `${signed.size} of ${ACTS.length} signed`;
  // the card you've scrolled to lights up in colour (no frame)
  const cards = [...row.children], lit = () => { const m = row.getBoundingClientRect().left + 24; let b = null, bd = 1e9;
    cards.forEach(c => { const d = Math.abs(c.getBoundingClientRect().left - m); if (d < bd) { bd = d; b = c; } }); cards.forEach(c => c.classList.toggle('lit', c === b)); };
  row.addEventListener('scroll', rafed(lit), { passive: true }); lit();
}
function openAct(id) {
  const a = ACTS.find(x => x.id === id), i = ACTS.indexOf(a), el = document.getElementById('act'), done = signed.has(id);
  document.getElementById('actBody').innerHTML = `
    <figure class="act-hero"><img src="${a.img}" alt=""><span class="tf act-hero-f"></span></figure>
    <div class="act-in"><span class="label sec-label">Take action · ${String(i + 1).padStart(2, '0')}</span><h1 class="act-t">${a.t}</h1><p class="act-lede">${a.lede}</p>
      <h2 class="act-h">How you can help.</h2>
      <ol class="act-help">${a.help.map((x, k) => `<li><span class="label">${String(k + 1).padStart(2, '0')}</span><p>${x}</p></li>`).join('')}</ol>
      <h2 class="act-h">Add your name.</h2><p class="act-pledge">“${a.pledge}”</p>
      <form class="act-form" novalidate>
        <label><span class="label">First name</span><input name="first" autocomplete="given-name" required value="${signer.first || ''}"></label>
        <label><span class="label">Last name</span><input name="last" autocomplete="family-name" value="${signer.last || ''}"></label>
        <label><span class="label">Email</span><input name="email" type="email" autocomplete="email" required value="${signer.email || ''}"></label>
        <label><span class="label">ZIP code</span><input name="zip" inputmode="numeric" autocomplete="postal-code" value="${signer.zip || ''}"></label>
        <label class="act-check"><input type="checkbox" name="news"><span>Send me news about birds near me.</span></label>
        <p class="act-err" aria-live="polite"></p>
        <button class="sh-btn${done ? ' done' : ''}" type="submit"><span>${done ? 'Signed. Thank you!' : 'Sign the pledge'}</span><span aria-hidden="true">${done ? '✓' : '→'}</span></button>
      </form></div>`;
  const f = el.querySelector('form'); if (done) f.querySelectorAll('input').forEach(x => x.disabled = true);
  f.onsubmit = e => { e.preventDefault(); if (signed.has(id)) return;
    const d = Object.fromEntries(new FormData(f)), err = f.querySelector('.act-err');
    if (!d.first.trim()) { err.textContent = 'Add your first name.'; f.first.focus(); return; }
    if (!/^\S+@\S+\.\S+$/.test(d.email)) { err.textContent = 'Check your email address.'; f.email.focus(); return; }
    err.textContent = ''; signer = d; signed.add(id); actDraw();
    const b = f.querySelector('button'); b.classList.add('done'); b.firstElementChild.textContent = `Signed. Thank you, ${d.first.trim()}!`; b.lastElementChild.textContent = '✓';
    f.querySelectorAll('input').forEach(x => x.disabled = true); el.querySelector('.act-hero-f').classList.add('lock'); };
  el.scrollTop = 0; push(el);
}

// ── Guide: search + filters — a page on top, with its own back ──
function openGuide() { const g = document.getElementById('vGuide'); g.classList.remove('off'); push(g); g.scrollTop = 0; guideDraw(); }
function guideDraw() {
  const q = document.getElementById('gQ').value.trim().toLowerCase(), f = document.querySelector('#gF .on')?.dataset.f || 'All';
  const list = SPECIES.filter(s => (f === 'All' || s.shape === f) && (!q || (s.n + ' ' + s.l + ' ' + s.fam).toLowerCase().includes(q)));
  document.getElementById('gN').textContent = list.length + (list.length === 1 ? ' species' : ' species');
  document.getElementById('gList').innerHTML = list.map(s => `<li data-sp="${s.id}"><img src="${s.p.replace('width=700', 'width=200')}" alt=""><div><b>${s.n}</b><span class="label">${s.l}</span></div><span class="g-fam">${s.fam}</span></li>`).join('')
    || `<li class="g-none">No bird by that name yet. Try “warbler” or “heron”.</li>`;
}

// ── Me ──
let meCounted = false;
function meDraw() {
  const n = document.getElementById('meN'); n.dataset.to = mine.size;
  if (!meCounted) { meCounted = true; count(n, mine.size, 1200); } else n.textContent = mine.size;
  const M = ['J','F','M','A','M','J','J','A','S','O','N','D'], V = [4, 6, 9, 14, 22, 12, 8, 7, 15, 18, 9, 2], now = 11, top = Math.max(...V);
  // Your year: bars rise one by one when the chart scrolls into view; touch a month to read it
  const Y = document.getElementById('meYear'), FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  Y.innerHTML = `<div class="me-read"><b id="meYn">0</b><span class="label" id="meYl"></span></div>` + V.map((x, i) => `<button class="${i === now ? 'now on' : ''}" data-m="${i}" style="--h:${x / top};--i:${i}" aria-label="${FULL[i]}: ${x} sightings"><i></i><span>${M[i]}</span></button>`).join('');
  const read = i => { Y.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.m === i));
    const nb = document.getElementById('meYn'); count(nb, V[i], 500); document.getElementById('meYl').textContent = `${FULL[i]}${i === now ? ' · so far' : i === V.indexOf(top) ? ' · your best month' : ''}`; };
  let touched = false, down = false;
  const at = e => { const b = document.elementFromPoint(e.clientX, Y.querySelector('button').getBoundingClientRect().bottom - 20)?.closest('#meYear button'); if (b) { touched = true; if (!b.classList.contains('on')) read(+b.dataset.m); } };
  Y.onclick = e => { const b = e.target.closest('button'); if (b) { touched = true; read(+b.dataset.m); } };
  // drag across the bars to scrub through the months
  Y.onpointerdown = e => { down = true; at(e); }; Y.onpointermove = e => { if (down || e.pointerType === 'mouse') at(e); };
  addEventListener('pointerup', () => down = false);
  Y.classList.remove('grown');
  new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { Y.classList.add('grown'); setTimeout(() => touched || read(V.indexOf(top)), 700); setTimeout(() => touched || read(now), 2200); o.disconnect(); } }),
    { root: document.getElementById('vMe'), threshold: .5 }).observe(Y);
  const ids = [...mine].reverse();
  document.getElementById('meLife').innerHTML = ids.map(id => { const s = byId(id);
    return `<a class="arch-card" data-sp="${s.id}"><figure class="arch-fig"><img src="${s.p.replace('width=700', 'width=400')}" alt=""><span class="tf arch-frame"></span></figure><div class="arch-meta"><span class="arch-tag">${s.fam}</span></div><h2 class="arch-name">${s.n}</h2></a>`; }).join('') + (ids.length % 2 ? NEXT_TILE : '');
  const sc = document.getElementById('vMe'), cards = [...document.querySelectorAll('#meLife .arch-card[data-sp], .me-next')];
  const meLit = () => { const m = sc.getBoundingClientRect().top + sc.clientHeight * .45; let best = null, bd = 1e9;
    cards.forEach(c => { const r = c.getBoundingClientRect(), left = r.left + r.width / 2 < sc.getBoundingClientRect().left + sc.clientWidth / 2, d = Math.abs(r.top + r.height * (left ? .3 : .7) - m); if (d < bd) { bd = d; best = c; } }); /* 2 columns: scrolling through a row lights the left bird, then the right one */
    if (!held) cards.forEach(c => c.classList.toggle('lit', c === best)); };
  let held = null;   // tap any bird (left or right): the frame jumps to it and stays while you look
  document.getElementById('meLife').onpointerdown = e => { const c = e.target.closest('.arch-card[data-sp]'); if (!c) return; held = c; cards.forEach(x => x.classList.toggle('lit', x === c)); clearTimeout(sc._h); sc._h = setTimeout(() => held = null, 1200); };
  sc.onscroll = rafed(meLit); meLit();
}

// odd number of birds → the last cell is the Identify tile, so the grid never has an empty cell
const NEXT_TILE = `<a class="arch-card arch-next"><figure class="arch-fig arch-id"><span class="tf lib-frame"><span class="btn-arrow">↗︎</span></span></figure><div class="arch-meta"><span class="label">Photo or sound</span></div><h2 class="arch-name">Your next bird</h2></a>`;

// ── your birds archive ──
let archF = 'All';
const KIND = { Songbird: 'Songbirds', Wader: 'Waders', Seabird: 'Seabirds', Raptor: 'Raptors' };
function openArchive(focus) {
  if (focus) archF = 'All';
  const all = [...mine].reverse(), el = document.getElementById('arch'), grid = document.getElementById('archGrid');
  // filter row, website style: only the kinds you have actually seen
  const kinds = ['All', ...new Set(all.map(id => byId(id).shape))];
  document.getElementById('archSeg').innerHTML = kinds.map(k => `<button class="${k === archF ? 'on' : ''}" data-k="${k}">${k === 'All' ? 'All' : KIND[k] || k}</button>`).join('');
  document.querySelectorAll('#archSeg button').forEach(b => b.onclick = () => { archF = b.dataset.k; openArchive(); });
  const ids = all.filter(id => archF === 'All' || byId(id).shape === archF);
  document.getElementById('archN').textContent = all.length;
  grid.innerHTML = ids.map(id => { const s = byId(id);
    return `<a class="arch-card" data-sp="${s.id}"><figure class="arch-fig"><img src="${s.p.replace('width=700', 'width=500')}" alt="${s.n}"><span class="tf arch-frame"></span></figure>
      <div class="arch-meta"><span class="arch-tag">${s.fam}</span><span class="label">${SEEN[id] || 'Just now'} ↗︎</span></div><h2 class="arch-name">${s.n}</h2></a>`; }).join('') + (ids.length % 2 ? NEXT_TILE : '');
  const sc = document.getElementById('archScroll'), opening = !el.classList.contains('on');
  push(el); if (opening) sc.scrollTop = 0;
  const cards = [...grid.querySelectorAll('.arch-card[data-sp]')];
  const lit = () => { const m = sc.getBoundingClientRect().top + sc.clientHeight * .45; let best = null, bd = 1e9;
    cards.forEach(c => { const r = c.getBoundingClientRect(), left = r.left + r.width / 2 < sc.getBoundingClientRect().left + sc.clientWidth / 2, d = Math.abs(r.top + r.height * (left ? .3 : .7) - m); if (d < bd) { bd = d; best = c; } }); /* 2 columns: scrolling through a row lights the left bird, then the right one */
    cards.forEach(c => c.classList.toggle('lit', c === best)); };
  // play: one tracking frame glides to the lit bird; thin lines link your birds in the order you met them
  let net = grid.querySelector('.arch-net'), trk = grid.querySelector('.arch-track');
  net = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); net.setAttribute('class', 'arch-net'); grid.appendChild(net);
  trk = document.createElement('div'); trk.className = 'tf arch-track'; trk.innerHTML = '<span class="label lock-tag"></span>'; grid.appendChild(trk);
  let G;
  const layout = () => { G = grid.getBoundingClientRect(); const pts = cards.map(c => { const r = c.querySelector('img').getBoundingClientRect(); return [r.left - G.left + r.width / 2, r.top - G.top + r.height / 2]; });
  net.setAttribute('viewBox', `0 0 ${grid.clientWidth} ${grid.clientHeight}`);
  if (!net.childElementCount) for (let k = 0; k < 6; k++) net.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'line')); };
  layout();
  cards.forEach(c => { const im = c.querySelector('img'); if (!im.complete) im.addEventListener('load', () => { layout(); lit2(); }, { once: true }); });
  const aim = c => { if (!c) return; cards.forEach(x => x.classList.toggle('lit', x === c));
    G = grid.getBoundingClientRect(); const r = c.querySelector('img').getBoundingClientRect(), s = byId(c.dataset.sp);
    Object.assign(trk.style, { left: (r.left - G.left + 12) + 'px', top: (r.top - G.top + 12) + 'px', width: (r.width - 24) + 'px', height: (r.height - 24) + 'px' });   // inset 12, same as the home photo cells and the website
    trk.firstChild.textContent = `AUD-${String(s.tag).padStart(3, '0')} · ${c === held ? 'Locked' : 'Track'}`;
    const x = r.left - G.left, y = r.top - G.top, TL = [x, y], TR = [x + r.width, y], BL = [x, y + r.height], BR = [x + r.width, y + r.height];
    net._t = [TL, BL, BR, BL, BR, TR]; if (!net._c) net._c = net._t.map(p => p.slice()); };

  let held = null;
  const lit2 = () => { const m = sc.getBoundingClientRect().top + sc.clientHeight * .45; let best = null, bd = 1e9;
    cards.forEach(c => { const r = c.getBoundingClientRect(), left = r.left + r.width / 2 < sc.getBoundingClientRect().left + sc.clientWidth / 2, d = Math.abs(r.top + r.height * (left ? .3 : .7) - m); if (d < bd) { bd = d; best = c; } }); /* 2 columns: scrolling through a row lights the left bird, then the right one */ aim(held || best); };
  grid.onpointermove = e => { const c = e.target.closest('.arch-card[data-sp]'); if (c && !held) aim(c); };
  grid.onpointerdown = e => { const c = e.target.closest('.arch-card[data-sp]'); if (!c) return; held = c; aim(c); setTimeout(() => held = null, 900); };
  grid.classList.remove('drawn'); void grid.offsetWidth; grid.classList.add('drawn');
  sc.onscroll = rafed(lit2); lit2();
  if (focus) { const c = grid.querySelector(`[data-sp="${focus}"]`); c && setTimeout(() => sc.scrollTo({ top: c.offsetTop - 120, behavior: 'smooth' }), 450); }
}

// ── species page ──
// one line about each bird, plus where it lives, what it eats, how it nests
const ABOUT = {
  tusw: ['A big white swan that nests on the Arctic tundra and winters on the Chesapeake, bugling as it flies.', 'Tundra ponds, bays, lakes', 'Pondweed, roots, waste grain', 'Grass mound beside a tundra pond'],
  yewa: ['A bright, sweet-singing warbler of willows and wet edges. One of the most widespread warblers in North America.', 'Willows, wet thickets', 'Mostly insects', 'Cup in a shrub fork'],
  grhe: ['A stocky little heron that crouches at the water’s edge, and sometimes drops bait to lure fish.', 'Ponds, creeks, marshes', 'Small fish, frogs', 'Stick platform in a tree'],
  bobo: ['The “skunk blackbird” of hay meadows, with a bubbly song and one of the longest songbird migrations.', 'Hayfields, meadows', 'Seeds, insects', 'On the ground, in grass'],
  cote: ['A graceful, fork-tailed tern that dives headfirst for small fish along beaches and lakes.', 'Beaches, islands, lakes', 'Small fish', 'Scrape in sand'],
  bnst: ['All legs. A black-and-white wader on bright pink stilts, loud and protective around its nest.', 'Shallow wetlands', 'Insects, shrimp', 'Scrape near water'],
  greg: ['Tall, white and slow-moving. Its plumes nearly wiped it out, and gave birth to Audubon.', 'Marshes, ponds', 'Fish, frogs', 'Stick nest in colonies'],
  amke: ['North America’s smallest falcon, often hovering over a field or perched on a wire.', 'Open fields, roadsides', 'Insects, mice', 'Tree hole or nest box'],
  labu: ['A turquoise-and-rust songbird of brushy western hillsides, each male with his own song.', 'Brushy slopes', 'Seeds, insects', 'Cup low in a shrub'],
  wegu: ['A big, pink-legged gull of the Pacific coast that almost never leaves it.', 'Rocky coast, harbours', 'Almost anything', 'On island cliffs'],
  pusa: ['A plump, slate-grey sandpiper that winters on wave-splashed rocks where few birds go.', 'Rocky shores, jetties', 'Snails, small crabs', 'Arctic tundra'],
  wesp: ['A tiny, pale plover of open beaches, threatened by disturbance. Give it space.', 'Sandy beaches', 'Small insects', 'Scrape on the beach'],
  weme: ['A yellow-chested prairie singer with a fluting song you can hear across a field.', 'Grasslands', 'Insects, seeds', 'Domed grass nest'],
  libe: ['A small, bright bee-eater that snaps insects in mid-air and bashes the stingers off.', 'Savanna edges', 'Bees, wasps', 'Tunnel in a bank'],
};
let spCur = null;
function openSpecies(id) {
  const s = byId(id); if (!s) return; spCur = id;
  const el = document.getElementById('sp').cloneNode(true); el.removeAttribute('id'); el.dataset.clone = 1; el.classList.remove('on');
  document.getElementById('sp').after(el); swipeBack(el);
  const has = mine.has(id), A = ABOUT[id] || [s.fam, '—', '—', '—'];
  const similar = SPECIES.filter(x => x.id !== id && x.p && x.shape === s.shape).slice(0, 4);
  el.querySelector('.sp-scroll').innerHTML = `
    <figure class="sp-hero"><img src="${s.p}" alt="${s.n}"><span class="tf sp-lock"></span></figure>
    <div class="sp-head"><span class="label sec-label">AUD-${String(s.tag).padStart(3, '0')} · ${s.fam}</span>
      <h1 class="sp-name">${s.n}</h1><p class="sp-latin">${s.l}</p></div>
    <nav class="sp-tabs" role="tablist"><button class="on" data-t="ov">Overview</button><button data-t="mv">Movement</button><button data-t="so">Sound</button><button data-t="si">Similar</button></nav>
    <section class="sp-p on" data-p="ov">
      <p class="sp-lede">${A[0]}</p>
      <dl class="sp-table"><div><dt>Length</dt><dd>${s.len}</dd></div><div><dt>Wingspan</dt><dd>${s.wing}</dd></div><div><dt>Habitat</dt><dd>${A[1]}</dd></div><div><dt>Diet</dt><dd>${A[2]}</dd></div><div><dt>Nest</dt><dd>${A[3]}</dd></div></dl>
      <div class="sp-likely"><span class="label">Likely near you now</span><b>${s.near}<small>%</small></b><i><s style="width:${s.near}%"></s></i></div>
    </section>
    <section class="sp-p" data-p="mv">
      <p class="sp-lede">${s.km === '—' ? 'A homebody. It stays close to the same coast all year.' : `About <mark>${s.km} km</mark> each way, twice a year.`}</p>
      <div class="sp-route"><div class="sp-line"><span>${s.from}</span><i></i><span>${s.to}</span></div><p>Here: ${s.season}</p></div>
      ${typeof moveFollow === 'function' && moveHas(id) ? `<button class="btn sp-follow"><span class="btn-label">Follow it on the map</span><span class="btn-arrow">→</span></button>` : ''}
    </section>
    <section class="sp-p" data-p="so">
      <div class="sp-listen"><button class="sp-play" aria-label="Play song"><svg class="i-play" width="18" height="20" viewBox="0 0 20 22"><path d="M2 1.5v19L19 11z" fill="currentColor"/></svg><svg class="i-pause" width="16" height="18" viewBox="0 0 18 20"><rect x="1" y="1" width="5" height="18" fill="currentColor"/><rect x="12" y="1" width="5" height="18" fill="currentColor"/></svg></button>
        <div><span class="label">Its song</span><p>“${s.song}”</p></div></div>
      <div class="wave sp-wave"><div class="tf wave-lock"></div></div>
      <p class="sp-hint">Hear it outside? Open ID and tap Sound.</p>
    </section>
    <section class="sp-p" data-p="si">
      <div class="sp-sim">${similar.map(x => `<a class="arch-card" data-sp="${x.id}"><figure class="arch-fig"><img src="${x.p.replace('width=700', 'width=400')}" alt=""><span class="tf arch-frame"></span></figure><div class="arch-meta"><span class="arch-tag">${x.fam}</span></div><h2 class="arch-name">${x.n}</h2></a>`).join('')}</div>
    </section>
    <button class="btn sp-add${has ? ' done' : ''}"><span class="btn-label">${has ? 'See it in your birds' : 'Add to your birds'}</span><span class="btn-arrow">${has ? '→' : '+'}</span></button>`;
  void el.offsetWidth; push(el); el.querySelector('.sp-scroll').scrollTop = 0; el.querySelector('.sp-back').onclick = () => pop(el);
  el.querySelectorAll('.sp-tabs button').forEach(b => b.onclick = () => {
    el.querySelectorAll('.sp-tabs button').forEach(x => x.classList.toggle('on', x === b));
    el.querySelectorAll('.sp-p').forEach(p => p.classList.toggle('on', p.dataset.p === b.dataset.t));
    el.querySelector('.sp-add').hidden = b.dataset.t === 'mv' && !!el.querySelector('.sp-follow'); });   // one action per view
  sound(el.querySelector('.sp-wave'), el.querySelector('.sp-wave .wave-lock'));
  const f = el.querySelector('.sp-follow'); if (f) f.onclick = () => moveFollow(id);
  el.querySelector('.sp-add').onclick = e => { const b = e.currentTarget;
    if (mine.has(id)) return openArchive(id);                       // already yours → your archive, on this bird
    mine.add(id); SEEN[id] = SEEN[id] || 'Just now'; b.classList.add('done'); b.querySelector('.btn-label').textContent = 'See it in your birds'; b.querySelector('.btn-arrow').textContent = '→'; };
  // real recordings from Audubon's Bird Guide (media.audubon.org); Little Bee-eater from Macaulay Library ML644983043; birds without one hide the play button
  const play = el.querySelector('.sp-play'), song = SONG[id];
  if (!song) play.hidden = true;
  else play.onclick = () => {
    const a = window.__song || (window.__song = new Audio());
    if (play.classList.contains('on')) { a.pause(); play.classList.remove('on'); return; }
    stopSong(); a.src = /^https?:/.test(song) ? song : 'https://media.audubon.org/nas_birdapi_file/' + song; a.currentTime = 0;
    play.classList.add('on'); a.onended = () => play.classList.remove('on');
    a.play().catch(() => play.classList.remove('on'));
  };
}
const SONG = {"libe": "https://cdn.download.ams.birds.cornell.edu/api/v1/asset/644983043/mp3", "tusw": "TUNSWA_7.flightcalls_UTkc_1.mp3", "grhe": "GREHER_1.skeowcallsnum1_FLle_1.mp3", "bobo": "BOBOLI_1.songnum2_UTkc_1.mp3", "cote": "COMTER_1.keearrcallsnum1_MEle.mp3", "bnst": "BLNEST_1.callsnum1_LAle_1.mp3", "greg": "GREEGR_1.croaksofcourtinggroup_FLbe_1.mp3", "amke": "AMEKES_1.klee-klee-kleealarmcall_KYle.mp3", "labu": "LAZBUN_1.songnum1_UTkc_1.mp3", "wegu": "WESGUL_1.gruffcalls_CAkc.mp3", "pusa": "PURSAN_1.calls_CANms_1.mp3", "wesp": "SNOPLO_1.koorweecalls_KSle_1.mp3", "weme": "WESMEA_1.songnum1_NDle_1.mp3", "yewa": "YELWAR_1.songsnum1_NYle_1.mp3"};
function stopSong() { if (window.__song) window.__song.pause(); document.querySelectorAll('.sp-play.on').forEach(b => b.classList.remove('on')); }
// leaving a profile (back, any tab, Identify) stops the song
document.addEventListener('click', e => { if (e.target.closest('.sp-back, .tabs .tab, .tab-id')) stopSong(); }, true);

// ── camera ID: Photo (frame tracks, then locks) · Sound (wave) · Questions (3 taps) → shutter saves to your log ──
let camRun = 0, camBird = null;
const QS = [['How big?', ['Sparrow', 'Robin', 'Crow', 'Goose']], ['Main colour?', ['Yellow', 'Black', 'White', 'Brown']], ['Where?', ['Trees', 'Water', 'Grass', 'Sky']]];
function setMatch(name, pct) {
  setMatch.v = pct;
  document.getElementById('camName').textContent = name;
  const n = document.getElementById('camPct'); count(n, pct, 900);
  document.getElementById('camBar').style.width = pct + '%';
}
// live viewfinder: a real clip, and a real (simple) tracker — warm bird pixels against the soft green background
const camTrack = { on: false, f: null };
function camVideo() {
  const live = document.getElementById('camLive');
  let vid = live.querySelector('video'); if (vid) return vid;
  vid = document.createElement('video'); Object.assign(vid, { src: '../assets/cam-bird2.mp4', muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto' });
  live.appendChild(vid);
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 160; c.height = 90;
  const frame = document.getElementById('camFrame'), view = document.getElementById('camView');
  (function tick() {
    setTimeout(tick, 120);
    if (!camTrack.on || vid.readyState < 2 || !document.getElementById('cam').classList.contains('on')) return;
    g.drawImage(vid, 0, 0, 160, 90); const d = g.getImageData(0, 0, 160, 90).data;
    let n = 0, sx = 0, sy = 0, x0 = 160, y0 = 90, x1 = 0, y1 = 0;
    for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) { const k = (y * 160 + x) * 4, r = d[k], gg = d[k + 1], b = d[k + 2];
      if (r > 150 && r - b > 55 && r > gg - 10) { n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    // the bird: centred on its warm pixels, sized to the body (head to tail)
    let bx = .52, by = .6, bw = .3, bh = .55;
    if (n > 12) { bx = sx / n / 160; by = sy / n / 90 + .08; bw = Math.min(.42, Math.max(.22, (x1 - x0) / 160 * 1.5)); bh = Math.min(.7, Math.max(.4, (y1 - y0) / 90 * 1.6)); }
    // video → screen (object-fit: cover, object-position 56% 50%, zoom from centre)
    const W = view.clientWidth, H = view.clientHeight, s = Math.max(W / vid.videoWidth, H / vid.videoHeight), iw = vid.videoWidth * s, ih = vid.videoHeight * s,
      ox = (W - iw) * .56, oy = (H - ih) / 2, z = +(getComputedStyle(view).getPropertyValue('--z') || 1);
    const toX = x => (ox + x * iw - W / 2) * z + W / 2, toY = y => (oy + y * ih - H / 2) * z + H / 2;
    const t = { x: toX(bx - bw / 2), y: toY(by - bh / 2), w: bw * iw * z, h: bh * ih * z };
    const f = camTrack.f || (camTrack.f = { x: 24, y: 120, w: W - 48, h: H - 240 });
    for (const k in t) f[k] += (t[k] - f[k]) * .25;
    const L = Math.max(12, Math.min(f.x, W - 12 - f.w)), T = Math.max(150, Math.min(f.y, H - 12 - f.h));
    Object.assign(frame.style, { left: L + 'px', top: T + 'px', width: Math.min(f.w, W - 24) + 'px', height: Math.min(f.h, H - 162) + 'px' });
  })();
  return vid;
}

async function openCam(mode = 'photo') {
  camTrack.on = false; camTrack.f = null; document.getElementById('camFrame').classList.remove('shot');
  const run = ++camRun, cam = document.getElementById('cam');
  cam.classList.add('on'); cam.classList.remove('done', 'ready', 'review'); cam.dataset.mode = mode; camBird = null;
  cam.querySelectorAll('.cam-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  document.getElementById('camName').textContent = mode === 'questions' ? 'Tell us a little.' : 'Looking…';
  document.getElementById('camPct').textContent = '0'; document.getElementById('camBar').style.width = '0';
  const hint = document.getElementById('camHint');
  if (mode === 'photo') {
    hint.textContent = 'Point at a bird. The frame finds it for you.';
    const frame = document.getElementById('camFrame'), tag = frame.querySelector('.lock-tag');
    const vid = camVideo(); vid.currentTime = 0; vid.play().catch(() => {});
    frame.style.opacity = 0; frame.classList.remove('locked'); tag.textContent = 'Seeking';
    await wait(900); if (run !== camRun) return;
    frame.style.opacity = 1; camTrack.on = true;                 // frame starts wide, then closes on the bird
    await wait(1500); if (run !== camRun) return;
    frame.classList.add('locked'); tag.textContent = 'AUD-512 · Track';
    camBird = byId('libe'); setMatch('Little Bee-eater?', 84);
  } else if (mode === 'sound') {
    hint.textContent = 'Hold your phone up. Keep quiet for a few seconds.';
    const list = document.getElementById('sndList'), tm = document.getElementById('sndTime'), t0 = Date.now();
    list.innerHTML = '<li class="snd-wait">Listening for a song…</li>';
    const tick = setInterval(() => { if (run !== camRun || cam.classList.contains('done')) return clearInterval(tick);
      const s = Math.floor((Date.now() - t0) / 1000); tm.textContent = `00:${String(s).padStart(2, '0')}`; }, 250);
    const row = (n, song, p, on) => `<li class="${on ? 'on' : ''}"><div><b>${n}</b><span class="snd-song">${song}</span></div><span class="snd-pct">${p}%</span></li>`;
    await wait(1100); if (run !== camRun) return;
    list.innerHTML = row('American Robin', 'caroling phrases', 38);
    await wait(900); if (run !== camRun) return;
    list.innerHTML = row('Yellow Warbler', '“sweet-sweet-sweeter”', 64) + row('American Robin', 'caroling phrases', 41);
    await wait(900); if (run !== camRun) return;
    list.innerHTML = row('Yellow Warbler', '“sweet-sweet-sweeter”', 87, true) + row('American Robin', 'caroling phrases', 22);
    camBird = byId('yewa'); setMatch(camBird.n + '?', 87);
  } else {
    hint.textContent = 'Three quick taps. No wrong answers.';
    const pick = [];
    for (let i = 0; i < QS.length; i++) {
      document.getElementById('camQt').textContent = QS[i][0];
      const qa = document.getElementById('camQa');
      qa.innerHTML = QS[i][1].map(o => `<button>${o}</button>`).join('');
      pick.push(await new Promise(r => qa.querySelectorAll('button').forEach(b => b.onclick = () => r(b.textContent))));
      if (run !== camRun) return;
    }
    document.getElementById('camQt').textContent = 'Got it.'; document.getElementById('camQa').innerHTML = '';
    camBird = SPECIES.find(s => s.col === pick[1]) || byId('yewa'); setMatch(camBird.n + '?', 72);
  }
  cam.classList.add('ready'); hint.textContent = mode === 'sound' ? 'Tap stop to keep this recording.' : 'Tap the shutter to keep it.';
}
function shoot() {
  if (!camBird) return; const cam = document.getElementById('cam');
  const fr0 = document.getElementById('camFrame'); fr0.querySelector('.lock-tag').textContent = 'AUD-512 · Locked'; fr0.classList.add('shot');   // after the shot: locked
  const fl = document.getElementById('camFlash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
  const shot = document.getElementById('camShot'), g = shot.getContext('2d'), vid = document.querySelector('#camLive video');
  camTrack.on = false;
  g.clearRect(0, 0, 240, 240);
  try { if (cam.dataset.mode === 'photo' && vid) {
      // screen → video pixels, the inverse of what the viewfinder shows (cover, 56% 50%, zoom)
      const view = document.getElementById('camView'), W = view.clientWidth, H = view.clientHeight, vw = vid.videoWidth, vh = vid.videoHeight,
        s = Math.max(W / vw, H / vh), ox = (W - vw * s) * .56, oy = (H - vh * s) / 2, z = +(getComputedStyle(view).getPropertyValue('--z') || 1),
        sx = X => (((X - W / 2) / z + W / 2) - ox) / s, sy = Y => (((Y - H / 2) / z + H / 2) - oy) / s;
      const fr = document.getElementById('camFrame'), L = fr.offsetLeft, T = fr.offsetTop, cx0 = sx(L + fr.offsetWidth / 2), cy0 = sy(T + fr.offsetHeight / 2);
      const crop = (w, h) => { const x = Math.min(Math.max(cx0 - w / 2, 0), vw - w), y = Math.min(Math.max(cy0 - h / 2, 0), vh - h); return [x, y, w, h]; };
      const side = Math.min(vh, Math.max(fr.offsetWidth, fr.offsetHeight) / s / z * 1.1);
      g.drawImage(vid, ...crop(side, side), 0, 0, 240, 240);
      const ph = Math.min(vh, side * 1.25), pw = Math.min(vw, ph * 4 / 3);
      const big = document.createElement('canvas'); big.width = 1200; big.height = 900; big.getContext('2d').drawImage(vid, ...crop(pw, pw * .75), 0, 0, 1200, 900);
      camBird.p = big.toDataURL('image/jpeg', .88); vid.pause(); }
    } catch (e) {}
  // Sound / Questions: no shot to crop — show the bird's photo instead
  const alt = document.getElementById('camShotImg'); const usePhoto = !(cam.dataset.mode === 'photo' && vid);
  alt.hidden = !usePhoto; shot.hidden = usePhoto; if (usePhoto) alt.src = camBird.p.replace('width=700', 'width=300');
  // first a review: your shot + name, and you choose to add it
  document.getElementById('doneLbl').textContent = cam.dataset.mode === 'sound' ? 'New recording' : 'New sighting';
  document.getElementById('doneName').textContent = camBird.n;
  document.getElementById('doneWhen').textContent = `${setMatch.v || 0}% match · Prospect Park`;
  cam.classList.add('done', 'review'); cam.classList.remove('kept');
}
function keep() {
  const cam = document.getElementById('cam'); if (!camBird || !cam.classList.contains('review')) return;
  const isNew = !mine.has(camBird.id);
  LOG.unshift({ id: camBird.id, t: 'Just now', where: 'Prospect Park', how: cam.dataset.mode[0].toUpperCase() + cam.dataset.mode.slice(1) });
  mine.add(camBird.id); SEEN[camBird.id] = 'Just now'; logDraw();
  const n = mine.size, ord = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th';
  document.getElementById('doneLbl').textContent = 'Added to your birds';
  document.getElementById('doneWhen').textContent = isNew ? `Your ${n}${ord} bird this year.` : 'Seen again. Nice.';
  cam.classList.remove('review'); cam.classList.add('kept');
}
function closeCam() { camRun++; const vd = document.querySelector('#camLive video'); vd && vd.pause(); document.getElementById('cam').classList.remove('on', 'done', 'review', 'kept'); }

// ── wiring ──
function viewsInit() {
  document.querySelectorAll('.tabs .tab').forEach(t => t.onclick = () => go(t.dataset.v));
  document.querySelector('.tab-id').onclick = () => openCam('photo');
  document.querySelector('.cam-close').onclick = closeCam;
  document.querySelectorAll('.cam-mode button').forEach(b => b.onclick = () => openCam(b.dataset.m));
  document.getElementById('camAgain').onclick = () => openCam(document.getElementById('cam').dataset.mode);
  document.getElementById('camSee').onclick = () => { const id = camBird.id; closeCam(); openSpecies(id); };
  document.getElementById('camLog').onclick = () => { closeCam(); go('Share'); };
  document.getElementById('shutter').onclick = shoot;
  document.getElementById('camKeep').onclick = keep;
  document.getElementById('camRetake').onclick = () => openCam(document.getElementById('cam').dataset.mode);
  document.getElementById('camSkip').onclick = () => openCam('questions');
  document.getElementById('logShare').onclick = e => { const b = e.currentTarget; if (b.classList.contains('done')) return; b.classList.add('done'); b.querySelector('.btn-label').textContent = 'Shared. Thank you!'; b.lastElementChild.textContent = '✓';
    document.getElementById('shNote').textContent = `${LOG.length} birds are now on the migration map.`; };
  document.querySelectorAll('#arch .sp-back, #vGuide .sp-back, #act .sp-back').forEach(b => b.onclick = () => pop(b.closest('.arch, .gd')));
  // header: search icon opens the field guide; your photo opens Me
  document.querySelector('.me-menu').onclick = () => openGuide();
  document.querySelector('.me-pic').onclick = () => go('Me');
  // anything with data-sp opens its species page; home tiles + list rows by name
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-sp]'); if (t) return openSpecies(t.dataset.sp);
    const own = e.target.closest('.lib-tile:not(.lib-id)'); if (own) { const s = byName(own.querySelector('b').textContent); return openArchive(s && s.id); }
    const tile = e.target.closest('.lk-list li, .cell.ph');
    if (tile) { const nm = tile.querySelector('b')?.textContent || tile.dataset.name; const s = byName(nm); if (s) openSpecies(s.id); }
    if (e.target.closest('.arch-next')) return openCam('photo');
    if (e.target.closest('.lib-id, .lk-btn')) { if (e.target.closest('.lib-id')) openCam('photo'); else openSpecies('bobo'); }
    const cell = e.target.closest('.g2 > .cell');
    if (cell) { const k = cell.querySelector('.label')?.textContent || '';
      if (/Photo ID/.test(k)) openCam('photo'); else if (/Sound ID/.test(k)) openCam('sound'); else if (/Field guide/.test(k)) openGuide();
      else if (/Field notes/.test(k)) go('Me'); else if (/Tonight/.test(k)) go('Move'); else if (/sighting/.test(k)) go('Share'); }
  });
  document.querySelector('.lk-fig')?.addEventListener('click', () => openSpecies('bobo'));
  document.getElementById('gQ').oninput = guideDraw;
  document.querySelectorAll('#gF button').forEach(b => b.onclick = () => { document.querySelectorAll('#gF button').forEach(x => x.classList.toggle('on', x === b)); guideDraw(); });
  moveInit();
  document.querySelectorAll('#camZoom button').forEach(b => b.onclick = () => { document.querySelectorAll('#camZoom button').forEach(x => x.classList.toggle('on', x === b)); document.getElementById('camView').style.setProperty('--z', b.dataset.z); });
  ['arch', 'vGuide', 'act'].forEach(id => swipeBack(document.getElementById(id)));
  actDraw();
  
  document.getElementById('actRow').onclick = e => { const c = e.target.closest('[data-act]'); if (c) openAct(c.dataset.act); };
  guideDraw(); meDraw(); logDraw();
  // listening wave (user ref): thin lines across the whole width, every line moving, heights varied like real birdsong
  (() => { const w = document.getElementById('camWave'), N = 56;
    for (let k = 0; k < N; k++) w.appendChild(document.createElement('i'));
    const bars = [...w.querySelectorAll('i')], ph = bars.map(() => Math.random() * 6.28), sp = bars.map(() => .6 + Math.random() * .9);
    let t = 0;
    setInterval(() => { const c = document.getElementById('cam'); if (!c.classList.contains('on') || c.classList.contains('done')) return; t += .18;   /* moves only while recording; freezes on stop */
      bars.forEach((b, k) => { const phrase = .55 + .45 * Math.sin(t * .7 + k * .23), wob = .5 + .5 * Math.sin(t * sp[k] * 3 + ph[k]);
        b.style.height = (14 + 86 * phrase * (.25 + .75 * wob)) + '%'; }); }, 90); })();
}
