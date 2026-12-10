// MOVE — one bird's year on a dotted map of the Americas. Play it, scrub it. Few words, big type.
(() => {
  // simplified coastlines (lon, lat)
  const NA = [[-130,55],[-60,55],[-56,52],[-60,47],[-66,44],[-70,42],[-74,40.5],[-76,37],[-76,35],[-81,31],[-80,27],[-80,25.3],[-82,26.5],[-83,29.5],[-85,30],[-89,30],[-94,29.5],[-97,27.5],[-97.5,22],[-95,19],[-91,19],[-90,21.3],[-87,21.5],[-87.5,18],[-88.5,16],[-84,15.8],[-83.5,11],[-81.7,9],[-79.5,9.5],[-77.5,8.5],[-78,7],[-80,7.5],[-81.5,8],[-85.5,10],[-87.5,13],[-91,14],[-94,16],[-96.5,15.7],[-101,17.5],[-105.5,20],[-105.5,23],[-109.5,27],[-112.8,31.5],[-117,32.5],[-120.5,34.5],[-124,40],[-124.5,48],[-130,55]];
  const CUBA = [[-85,21.8],[-82,23.1],[-77,22.6],[-74.2,20.2],[-77.5,19.9],[-81,21.6]];
  const HISP = [[-74.5,18.4],[-72.5,19.9],[-68.4,19],[-68.4,18.2],[-71,17.7]];
  const SA = [[-77.5,8.5],[-76,9.5],[-75.5,10.8],[-72,11.8],[-71,12.4],[-68,10.6],[-64,10.6],[-61.5,10.5],[-60,8.5],[-57,6],[-52,5],[-50,1.5],[-48,-1],[-44,-2.5],[-40,-3],[-35,-5.2],[-35,-9],[-37,-12.5],[-39,-16],[-39.5,-19.5],[-41,-22],[-44.5,-23.2],[-48.5,-26],[-48.6,-28.5],[-52,-32.5],[-53.5,-34],[-56,-34.8],[-58,-34.5],[-57,-36.5],[-57.5,-38.2],[-62,-39],[-62.5,-41],[-65,-41],[-64.5,-42.5],[-65.5,-45],[-67.5,-46.5],[-66,-48],[-69,-51],[-68.5,-52.5],[-71,-53.8],[-74.5,-52],[-75.5,-48],[-73.5,-43],[-73.7,-37],[-71.5,-32],[-71.5,-25],[-70.2,-18.5],[-75,-15.5],[-76.3,-13.5],[-78.5,-9],[-81,-6],[-81.2,-4],[-80,-1],[-80,1],[-78.8,1.5],[-77.5,3.5],[-77.3,7]];
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };

  // each bird: stops with day, km so far, and one plain sentence
  const BIRDS = {
    bobo: { n: 'Bobolink', season: 'Fall 2026', stops: [
      { at: [-73.97, 40.66], name: 'Prospect Park', d: 0, km: 0, now: 'Leaving Prospect Park', say: 'Fattened up on seeds. Tonight it heads south.' },
      { at: [-70, 25], name: '', d: 18, km: 2100, now: 'Over the Atlantic', say: 'Flying nonstop over open water, mostly at night.' },
      { at: [-67.5, 7], name: 'Llanos', d: 41, km: 4600, now: 'Resting in the Llanos', say: 'Refuelling on rice fields before the long haul.' },
      { at: [-61, -34], name: 'Pampas', d: 83, km: 10412, now: 'Now on the pampas', say: 'Arrived after a nonstop flight across the Caribbean and the Llanos.' }] },
    cote: { n: 'Common Tern', season: 'Fall 2026', stops: [
      { at: [-73.97, 40.66], name: 'Prospect Park', d: 0, km: 0, now: 'Leaving New York', say: 'The chicks have fledged. Time to go.' },
      { at: [-52, 10], name: '', d: 20, km: 3900, now: 'Out at sea', say: 'Fishing its way down the Atlantic.' },
      { at: [-37, -8], name: 'Recife', d: 38, km: 6200, now: 'Off the coast of Brazil', say: 'Joining thousands of other terns.' },
      { at: [-57.5, -37], name: 'Buenos Aires', d: 64, km: 8900, now: 'Wintering in Argentina', say: 'Warm water, plenty of fish, until spring.' }] },
    yewa: { n: 'Yellow Warbler', season: 'Fall 2026', stops: [
      { at: [-73.97, 40.66], name: 'Prospect Park', d: 0, km: 0, now: 'Leaving Prospect Park', say: 'Last caterpillars of summer, then off it goes.' },
      { at: [-83, 29], name: '', d: 12, km: 1900, now: 'Over the Gulf', say: 'Crossing the Gulf of Mexico in one night.' },
      { at: [-89, 19], name: 'Yucatán', d: 19, km: 2700, now: 'Landed in the Yucatán', say: 'Exhausted and hungry. Forests here save its life.' },
      { at: [-75, 5], name: 'Colombia', d: 35, km: 4800, now: 'Wintering in Colombia', say: 'Coffee farms with shade trees make a good winter home.' }] },
    grhe: { n: 'Green Heron', season: 'Fall 2026', stops: [
      { at: [-73.97, 40.66], name: 'Prospect Park', d: 0, km: 0, now: 'Leaving Prospect Park', say: 'The pond is cooling. Off it creeps, then flies.' },
      { at: [-81, 27], name: 'Florida', d: 14, km: 1900, now: 'Stopping in Florida', say: 'Fishing the mangroves for a few days.' },
      { at: [-89, 19], name: '', d: 24, km: 2900, now: 'Over the Yucatán', say: 'Moving along the coast, night after night.' },
      { at: [-80, 8.8], name: 'Panama', d: 40, km: 4300, now: 'Wintering in Panama', say: 'Warm streams, small fish, no ice.' }] },
    greg: { n: 'Great Egret', season: 'Fall 2026', stops: [
      { at: [-73.97, 40.66], name: 'Prospect Park', d: 0, km: 0, now: 'Leaving Prospect Park', say: 'Heading south with the first cold front.' },
      { at: [-79, 33], name: 'Carolinas', d: 10, km: 1100, now: 'In the Carolina marshes', say: 'Wading the salt marsh for a week.' },
      { at: [-81, 25.8], name: 'Everglades', d: 20, km: 1900, now: 'Wintering in the Everglades', say: 'Its winter home since 1900, thanks to protection.' }] },
    amke: { n: 'American Kestrel', season: 'Fall 2026', stops: [
      { at: [-73.97, 40.66], name: 'Prospect Park', d: 0, km: 0, now: 'Leaving Prospect Park', say: 'Riding the autumn winds down the coast.' },
      { at: [-78, 37.5], name: 'Virginia', d: 8, km: 600, now: 'Hunting in Virginia', say: 'Hovering over fields, looking for crickets.' },
      { at: [-83.5, 32.5], name: 'Georgia', d: 18, km: 1300, now: 'Wintering in Georgia', say: 'Perched on a wire, watching the grass.' }] },
    weme: { n: 'Western Meadowlark', season: 'Fall 2026', stops: [
      { at: [-108, 46], name: 'Montana', d: 0, km: 0, now: 'Leaving Montana', say: 'Snow is coming to the prairie.' },
      { at: [-104.8, 39], name: 'Colorado', d: 14, km: 900, now: 'Passing Colorado', say: 'Singing from fence posts on the way.' },
      { at: [-99, 31], name: 'Texas', d: 30, km: 1900, now: 'Wintering in Texas', say: 'Open grassland and plenty of seeds.' }] },
    bnst: { n: 'Black-necked Stilt', season: 'Fall 2026', stops: [
      { at: [-112.5, 41], name: 'Great Salt Lake', d: 0, km: 0, now: 'Leaving Great Salt Lake', say: 'Brine flies are gone. Time to move.' },
      { at: [-110, 28], name: '', d: 15, km: 1600, now: 'Down the Gulf of California', say: 'Stopping at every lagoon it can find.' },
      { at: [-103.5, 20.5], name: 'Jalisco', d: 30, km: 2600, now: 'Wintering in Mexico', say: 'Shallow lakes, long legs, easy food.' }] },
    labu: { n: 'Lazuli Bunting', season: 'Fall 2026', stops: [
      { at: [-112, 46], name: 'Montana', d: 0, km: 0, now: 'Leaving Montana', say: 'Done breeding, still singing.' },
      { at: [-111.5, 33.5], name: 'Arizona', d: 18, km: 1700, now: 'Moulting in Arizona', say: 'Stops to grow new feathers in the monsoon.' },
      { at: [-106, 23.5], name: 'Sinaloa', d: 35, km: 2800, now: 'Wintering in western Mexico', say: 'Brushy hills full of seeds.' }] },
    pusa: { n: 'Purple Sandpiper', season: 'Fall 2026', stops: [
      { at: [-56, 49], name: 'Newfoundland', d: 0, km: 0, now: 'Leaving Newfoundland', say: 'One of the latest birds to come south.' },
      { at: [-68.5, 44], name: 'Maine', d: 20, km: 1000, now: 'On the Maine coast', say: 'Wave-splashed rocks, its favourite kind.' },
      { at: [-73.97, 40.66], name: 'New York', d: 40, km: 1800, now: 'Wintering in New York', say: 'Look for it on jetties in the coldest weeks.' }] },
    wesp: { n: 'Western Snowy Plover', season: 'Fall 2026', stops: [
      { at: [-121.8, 36.7], name: 'Monterey', d: 0, km: 0, now: 'On Monterey Bay', say: 'Some stay all year. This one wanders south.' },
      { at: [-120.9, 35.4], name: '', d: 15, km: 160, now: 'At Morro Bay', say: 'Running along the tide line.' },
      { at: [-117.2, 32.7], name: 'San Diego', d: 35, km: 600, now: 'Wintering in San Diego', say: 'Give it space on the beach.' }] },
    wegu: { n: 'Western Gull', season: 'Fall 2026', stops: [
      { at: [-122.4, 37.8], name: 'San Francisco', d: 0, km: 0, now: 'In San Francisco', say: 'A homebody. It rarely leaves the coast.' },
      { at: [-121.9, 36.6], name: '', d: 10, km: 150, now: 'Down to Monterey', say: 'Following the fishing boats.' },
      { at: [-119.7, 34.4], name: 'Santa Barbara', d: 25, km: 520, now: 'Along the Pacific coast', say: 'Back north again by spring.' }] },
  };
  const BIRD_IMG = { bobo: 'bobo', cote: 'cote', yewa: 'yewa' };

  let W = 393, H = 520, proj, cur = 'bobo', t = 1, playing = false, raf = 0, built = false;

  function build() {
    const map = document.getElementById('mvMap'); W = map.clientWidth; H = map.clientHeight;
    const L0 = -126, L1 = -30, B0 = 50, B1 = -56, k = Math.min(W / (L1 - L0), H / (B0 - B1)) * 1.02, ox = (W - (L1 - L0) * k) / 2 + 6;
    proj = ([lo, la]) => [ox + (lo - L0) * k, 10 + (B0 - la) * k];
    const G = 7; let dots = '';
    for (let y = 4; y < H; y += G) for (let x = 4; x < W; x += G) {
      const lo = L0 + (x - ox) / k, la = B0 - (y - 10) / k;
      if ([NA, SA, CUBA, HISP].some(p => inside([lo, la], p))) dots += `<circle cx="${x}" cy="${y}" r="1.6"/>`;
    }
    map.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><g class="mv-dots">${dots}</g><path class="mv-ghost" id="mvGhost"/><path class="mv-route" id="mvRoute"/><g id="mvStops"></g></svg>
      <div class="tf mv-me" id="mvMe"></div>`;
    built = true;
  }

  // a smooth path through the stops; sample it for the moving marker
  function pathFor(b) {
    const P = b.stops.map(s => proj(s.at)); let d = `M${P[0][0]},${P[0][1]}`;
    for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], mx = (x0 + x1) / 2 + (y1 - y0) * .12, my = (y0 + y1) / 2 - (x1 - x0) * .12; d += ` Q${mx},${my} ${x1},${y1}`; }
    return d;
  }
  function draw() {
    const b = BIRDS[cur], route = document.getElementById('mvRoute'), ghost = document.getElementById('mvGhost');
    const d = pathFor(b); route.setAttribute('d', d); ghost.setAttribute('d', d);
    const len = route.getTotalLength(), last = b.stops[b.stops.length - 1].d, day = t * last;
    // progress along the path follows the days between stops
    let i = 0; while (i < b.stops.length - 2 && day > b.stops[i + 1].d) i++;
    const a = b.stops[i], z = b.stops[i + 1], f = Math.min(1, Math.max(0, (day - a.d) / (z.d - a.d)));
    const segLen = k => { const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); return k; };
    // fraction of path ≈ fraction of stops passed (segments are drawn equal-ish)
    const frac = (i + f) / (b.stops.length - 1);
    route.style.strokeDasharray = `${len}`; route.style.strokeDashoffset = `${len * (1 - frac)}`;
    const p = route.getPointAtLength(len * frac), me = document.getElementById('mvMe');
    me.style.left = (p.x - 17) + 'px'; me.style.top = (p.y - 17) + 'px';
    document.getElementById('mvStops').innerHTML = b.stops.filter(s => s.name).map(s => { const [x, y] = proj(s.at), on = day >= s.d;
      return `<g class="mv-stop${on ? ' on' : ''}"><rect x="${x - 4}" y="${y - 4}" width="8" height="8"/><text x="${x + 12}" y="${y + 5}">${s.name}</text></g>`; }).join('');
    // the sheet
    // calmer numbers: km moves in steps of 10 while flying, exact at each stop; the story changes only when a stop is reached
    const raw = a.km + (z.km - a.km) * f, km = f >= 1 || t >= 1 ? Math.round(raw) : Math.round(raw / 10) * 10, near = f >= 1 ? z : a;
    document.getElementById('mvKm').textContent = km.toLocaleString('en-US');
    const nowEl = document.getElementById('mvNow');
    if (nowEl.dataset.k !== near.now) { nowEl.dataset.k = near.now; [nowEl, document.getElementById('mvSay')].forEach(e => { e.classList.remove('fade'); void e.offsetWidth; e.classList.add('fade'); }); }
    document.getElementById('mvDay').textContent = `${b.season} · Day ${Math.round(day)}`;
    document.getElementById('mvNow').textContent = near.now + '.';
    document.getElementById('mvSay').textContent = near.say;
    document.getElementById('mvFill').style.width = (t * 100) + '%';
  }
  function setBird(id) {
    cur = id; t = 0; const s = byId(id);
    document.getElementById('mvPick').querySelector('img').src = s.p.replace('width=700', 'width=120');
    document.getElementById('mvPick').querySelector('b').textContent = s.n;
    document.getElementById('mvList').classList.remove('on');
    listDraw();
    play(true);
  }
  function play(on) {
    playing = on; cancelAnimationFrame(raf);
    document.getElementById('mvPlay').classList.toggle('on', on);
    document.getElementById('mvPlay').setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (!on) return;
    if (t >= 1) t = 0;
    let last = performance.now();
    (function step(now) { t = Math.min(1, t + Math.min(now - last, 250) / 16000);   /* clamp: no jump after the app was in the background */ last = now; draw(); if (t < 1 && playing) raf = requestAnimationFrame(step); else play(false); })(last);
  }

  window.moveHas = id => !!BIRDS[id];
  window.moveFollow = id => { go('Move'); if (!built) build(); setBird(id); };
  window.moveOn = function () {
    if (!built) { build(); setBird('bobo'); } else draw();
  };

  document.addEventListener('DOMContentLoaded', () => {});
  function listDraw() {
    const q = (document.getElementById('mvQ').value || '').trim().toLowerCase();
    const ids = Object.keys(BIRDS).filter(id => !q || BIRDS[id].n.toLowerCase().includes(q));
    document.getElementById('mvItems').innerHTML = ids.map(id => { const s = byId(id), b = BIRDS[id], last = b.stops[b.stops.length - 1];
      return `<li class="${id === cur ? 'on' : ''}" data-mv="${id}"><img src="${s.p.replace('width=700', 'width=160')}" alt=""><div><b>${b.n}</b><span class="label">${b.stops[0].name || ''} → ${last.name}</span></div><span class="mv-d">${last.km.toLocaleString('en-US')} km</span></li>`; }).join('')
      || '<li class="mv-none">No route for that bird yet.</li>';
    document.querySelectorAll('#mvItems [data-mv]').forEach(li => li.onclick = () => setBird(li.dataset.mv));
  }
  window.moveInit = function () {
    document.getElementById('mvPlay').onclick = () => play(!playing);
    const bar = document.getElementById('mvBar');
    const scrub = e => { const r = bar.getBoundingClientRect(); t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); play(false); draw(); };
    bar.addEventListener('pointerdown', e => { scrub(e); bar.setPointerCapture(e.pointerId); bar.onpointermove = scrub; });
    bar.addEventListener('pointerup', () => bar.onpointermove = null);
    document.getElementById('mvPick').onclick = () => { listDraw(); document.getElementById('mvList').classList.add('on'); };
    document.getElementById('mvClose').onclick = () => document.getElementById('mvList').classList.remove('on');
    document.getElementById('mvQ').oninput = listDraw;
  };
})();
