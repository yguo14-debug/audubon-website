import sys, os
OUT = sys.argv[1]
M = 'https://media.audubon.org/'
def img(p, w=900): return f'{M}{p}?width={w}&auto=webp&quality=80'
NAV = [('birds.html','Birds'),('migration.html','Migration'),('work.html','Our Work'),('act.html','Act'),('stories.html','Stories')]
V = 'v=82'

def head(title, here):
    cur = ' class="is-here" aria-current="page"'
    nav = ''.join(f'<a href="{h}"{cur if h==here else ""}>{t}</a>' for h,t in NAV)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · National Audubon Society</title>
<script>
(function fit() {{ const z = innerWidth >= 1000 ? innerWidth / 1440 : 1; document.documentElement.style.zoom = z; window.__zoom = z; document.documentElement.classList.toggle('zoomed', z !== 1);
  addEventListener('resize', () => {{ const z2 = innerWidth >= 1000 ? innerWidth / 1440 : 1; document.documentElement.style.zoom = z2; window.__zoom = z2; }}, {{ once: true }}); }})();
</script>
<link rel="stylesheet" href="styles.css?v=55">
<link rel="stylesheet" href="page.css?{V}">
</head>
<body class="section-page">

<header class="bar">
  <a class="bar-logo" href="index.html" aria-label="Audubon home"><span data-svg="logo"></span></a>
  <nav class="bar-nav">
    {nav}
  </nav>
  <a class="bar-live mono" href="migration.html" title="Follow the migration"><span class="dot"></span><span id="live">Tracking 2,431 birds</span></a>
  <button class="bar-menu" type="button" aria-expanded="false">Menu</button>
  <a class="bar-donate" href="donate.html">Donate</a>
</header>

<main>
'''

FOOT = f'''</main>

<footer class="foot grid">
  <div class="cell paper span-2 foot-logo"><span data-svg="logo"></span></div>
  <div class="cell paper"><ul class="foot-links">{''.join(f'<li><a href="{h}">{t}</a></li>' for h,t in NAV)}</ul></div>
  <div class="cell paper mono foot-meta"><p>225 Varick Street<br>New York, NY 10014</p><p>NYC <span id="clock">--:--</span></p><p>© 2026 National Audubon Society</p></div>
</footer>
'''
def end(extra=''): return FOOT + f'\n<script src="page.js?{V}"></script>{extra}\n</body>\n</html>\n'

def hero(title, visual, intro, btn=''):
    return f'''
<!-- hero -->
<section class="grid pg-hero">
  <div class="cell paper span-4">
    <h1 class="pg-title">{title}</h1>
    <div class="pg-hero-row">
      {visual}
      <div><p class="pg-intro">{intro}</p>{btn}</div>
    </div>
  </div>
</section>
'''
def reel(birds):
    figs = ''.join(f'<figure><img class="ph" src="{img(p,700)}" alt="{n}"><figcaption class="mono tag">{i} · {n}</figcaption></figure>' for i,n,p in birds)
    return f'<div class="pg-strip" data-reel>{figs}</div>'
def btn(label, href, arrow='↗', cls='', ext=False):
    t = ' target="_blank" rel="noopener"' if ext else ''
    return f'<a class="btn {cls}" href="{href}"{t}><span class="btn-label">{label}</span><span class="btn-arrow">{arrow}</span></a>'
def shead(label, c, right=''):
    return f'<div class="grid"><div class="cell paper span-4 pg-head"><p class="mono tag chip" data-c="{c}">{label}</p>{right}</div></div>'
def story(i, name, sub, p, credit, pill, g='', extra_cls='', href='https://www.audubon.org/magazine', pos=''):
    st = f' style="object-position:{pos}"' if pos else ''
    ext = '' if href.endswith('.html') or href.startswith('#') else ' target="_blank" rel="noopener"'
    gd = f' data-g="{g}" data-name="{name}"' if g else ''
    return f'<a class="cell paper story {extra_cls}" href="{href}"{ext}{gd}><div class="story-img"><img class="ph" src="{img(p,900)}" alt="{name}"{st}><div class="tf tf-hover"></div><span class="mono credit">{credit}</span></div><p class="mono tag">{pill}</p><h3>{sub}</h3></a>'

def mosaic(intro_tag, intro_h, intro_small, tiles, fills, rows=4):
    fl = ''.join(f'<div class="ex-fill" style="grid-area:{a}"></div>' for a in fills)
    tl = ''
    for t in tiles:
        area, n, h, sub, p, href = t[:6]; d = ' data-default' if len(t) > 6 and t[6] else ''
        ph = f'<img class="ph" src="{img(p,900)}" alt="">' if p else ''
        cls = 'ex-tile ex-photo' if p else 'ex-tile'
        go = f' data-go="{t[7]}"' if len(t) > 7 else ''
        ext = '' if href.endswith('.html') or href.startswith('#') else ' target="_blank" rel="noopener"'
        tl += f'<a class="{cls}" style="grid-area:{area}" href="{href}"{d}{go}{ext}>{ph}<span class="mono tag">({n})</span><h3>{h}</h3><p class="mono tag">{sub}</p><span class="ex-arrow">→</span></a>'
    return f'''<section class="explore mz" style="--rows:{rows}">
  <svg class="ex-lines"></svg>
  <div class="ex-grid">
    {fl}
    <div class="ex-intro" style="grid-area:{intro_tag[0]}"><p class="mono tag">{intro_tag[1]}</p><h2>{intro_h}</h2><p class="mono small">{intro_small}</p></div>
    {tl}
  </div>
  <div class="tf ex-frame"></div>
</section>'''

def ways(items, n):
    out = ''
    for it in items:
        h, p, photo, href = it
        im = f'<div class="w-img"><img class="ph" src="{img(photo,700)}" alt=""></div>' if photo else ''
        inner = href.endswith('.html') or href.startswith('#'); ext = '' if inner else ' target="_blank" rel="noopener"'
        out += f'<a class="cell paper" href="{href}"{ext}>{im}<h3>{h}</h3><p>{p}</p><span class="pg-arr">{"→" if inner else "↗"}</span></a>'
    return f'<div class="pg-ways" style="--n:{n}">{out}</div>'

def rows_panel(pid, label_tag, rows, first_img, first_cap):
    rs = ''.join(f'<a class="row" href="{link}" target="_blank" rel="noopener" data-img="{img(p,1400)}" data-cap="{cap}" data-sub="{sub}"><span>{a}</span><span class="mono">{b}</span><span class="mono">{c}</span><span class="pg-arr">↗</span></a>' for a,b,c,p,cap,sub,link in rows)
    return f'''<section class="grid plum-section">
  <div class="cell plum pg-panel" id="{pid}">
    <div class="tf tf-panel"><div class="tf-inner"><img class="ph ph-panel" src="{img(first_img,1400)}" alt=""></div></div>
    <p class="mono tag" data-cap>{first_cap}</p><p class="mono small credit-line" data-sub></p>
  </div>
  <div class="cell plum span-3 pg-rows" data-panel="{pid}">{rs}</div>
</section>'''

LIVESYNC = '<script>setInterval(() => { const a = document.getElementById("live"), b = document.getElementById("liveNum"); if (a && b) b.textContent = a.textContent.split(" ")[1]; }, 1600);</script>'
pages = {}

# ───────── BIRDS · Bird Guide — signature: species index + floating frame ─────────
B = [
 ('AUD-212','Pileated Woodpecker','Dryocopus pileatus','woodpeckers','2026-05/Aud_APA-2022_Pileated-Woodpecker_A1_20086-1_Photo-John-Troth.jpg','Woodpecker'),
 ('AUD-064','American Goldfinch','Spinus tristis','songbirds','2025-02/Aud_APA-2021_American-Goldfinch_Helianthus-annuus_A1_15007-1_Photo-Supun-Wellappuli-Arachchi.jpg','Songbird'),
 ('AUD-301','California Condor','Gymnogyps californianus','raptors','2026-11/Aud_APA-2024_California-Condor_A1_29398-0_Photo-Jessica-Stepanek.jpg','Raptor'),
 ('AUD-118','Common Merganser','Mergus merganser','waterbirds','2026-09/Web_Female_01_Winner_Aud_APA-NA-2026_Common-Merganser_A0_44750-0_Photo-Gail-Bisson.jpg','Waterbird'),
 ('AUD-176','Gambel’s Quail','Callipepla gambelii','upland','2026-12/Aud_APA-2019_Gambels-Quail_P1_7761-3_Photo-Peter-Hawkins.jpg','Upland'),
 ('AUD-089','Osprey','Pandion haliaetus','raptors','2026-10/2026%20Summer_Osprey_Mark%20Smith.jpg','Raptor'),
 ('AUD-143','Eastern Towhee','Pipilo erythrophthalmus','songbirds','2026-07/Aud_APA-NA-2025_Eastern-Towhee_Kalmia-latifolia_A1_39635-4_Photo-Michael-Dreese-Web%20size.jpg','Songbird'),
 ('AUD-097','Verdin','Auriparus flaviceps','songbirds','2025-04/Aud_APA-2022_Verdin_A1_21212-2_Photo-Marti-Phillips.jpg','Songbird'),
 ('AUD-045','Great Egret','Ardea alba','waterbirds','2026-09/11_Aud_APA-NA-2026_Great-Egret_A1_43088-0_Photo-Briar-Richard.jpg','Waterbird'),
 ('AUD-127','Lesser Prairie-Chicken','Tympanuchus pallidicinctus','upland','2026-06/Aud_APA-2015_Lesser-Prairie-Chicken_278101_Photo-Brittany-Meagher-Web%20size.jpg','Upland'),
]
slug = lambda n: n.lower().replace('’','').replace(' ','-')
idx = ''.join(f'<a class="row idx-row" href="https://www.audubon.org/field-guide/bird/{slug(n)}" target="_blank" rel="noopener" data-g="{g}" data-name="{n}" data-img="{img(p,700)}"><span>{n}</span><span class="sp-latin">{la}</span><span class="mono">{gl}</span><span class="mono">{i} ↗</span></a>' for i,n,la,g,p,gl in B)
idx += '<div class="pg-empty" data-empty hidden><p>No birds in this preview match <span data-q></span>.</p><button type="button" class="btn" data-clear><span class="btn-label">Show all birds</span><span class="btn-arrow">→</span></button></div>'
filt = '<div class="pg-filter" data-filter="guide">' + ''.join(f'<button type="button" data-f="{f}" aria-pressed="{str(f=="all").lower()}">{t}</button>' for f,t in [('all','All'),('songbirds','Songbirds'),('raptors','Raptors'),('waterbirds','Waterbirds'),('upland','Upland'),('woodpeckers','Woodpeckers')]) + '</div>'
search = '<label class="tf pg-search"><input type="search" placeholder="Search a bird…" data-search="guide" aria-label="Search the Bird Guide"></label>'
HAB_L = [('01','Backyard','Feeders · gardens','2026-09/60_Aud_APA-NA-2026_Lazuli-bunting-%28Passerina-amoena%29_A1_45875-2_Photo-Steven-McKerrall.jpg','songbirds'),
 ('02','Coasts','Shorebirds','2025-03/willet_what_.jpg','waterbirds'),
 ('03','Grasslands','Prairie birds','2026-06/Aud_APA-2015_Lesser-Prairie-Chicken_278101_Photo-Brittany-Meagher-Web%20size.jpg','upland'),
 ('04','Wetlands','Herons · ducks','2026-09/11_Aud_APA-NA-2026_Great-Egret_A1_43088-0_Photo-Briar-Richard.jpg','waterbirds'),
 ('05','Forests','Woodpeckers','2026-05/Aud_APA-2022_Pileated-Woodpecker_A1_20086-1_Photo-John-Troth.jpg','woodpeckers'),
 ('06','Deserts','Quail · verdins','2025-04/Aud_APA-2022_Verdin_A1_21212-2_Photo-Marti-Phillips.jpg','upland')]
HAB = ''.join(f'<a class="hab-i" href="#guide" data-go="guide:{g}"><span class="hab-ph"><img class="ph" src="{img(p,700)}" alt=""><span class="tf hab-f" aria-hidden="true"></span></span><span class="mono tag">({n})</span><h3>{h}</h3><span class="mono tag hab-sub">{sub}</span></a>' for n,h,sub,p,g in HAB_L)
pages['birds.html'] = head('Bird Guide','birds.html') + hero('Bird Guide', search, 'Every bird in North America, with its photos, songs, range map and climate status.') + f'''
<!-- 01 · species index: point at a name, its photo locks on in a frame -->
<section>
  {shead('01 · Species','plum', filt)}
  <div class="grid"><div class="cell paper span-4 idx" id="guide">{idx}</div></div>
  <div class="tf idx-float" aria-hidden="true"><img alt=""><span class="mono tf-id"></span></div>
</section>

<!-- 02 · where it lives: six habitat strips; the one you point at turns colour and locks in a frame, click filters the index -->
<section class="grid hab-sec">
  <div class="cell paper span-4 hab-head"><p class="mono tag chip" data-c="aqua">02 · Where it lives</p><h2 class="hab-h">Find a bird by where it lives.</h2></div>
  <div class="cell paper span-4 hab">{HAB}</div>
</section>

<!-- 03 · app: one slim band -->
<section class="grid">
  <div class="cell paper span-4 band">
    <p class="mono tag chip" data-c="lime">03 · In your pocket</p>
    <p class="band-line"><b>Audubon Bird Guide app</b> — free, with an ID wizard for every species.</p>
    {btn('Get the app','https://www.audubon.org/app', ext=True)}
  </div>
</section>
''' + end()

# ───────── MIGRATION — signature: reel + flyway map + live numbers ─────────
MR = [('AUD-011','Bobolink','2024-01/Web_Aud_APA-2022_Bobolink_A1_18800-0_Photo-Garold-W-Sneegas.jpg'),
      ('AUD-093','American Avocet','2026-05/Aud_APA-2024_American-Avocet_A1_30440-0_Photo-Michelle-MacKenzie.jpg'),
      ('AUD-045','Great Egret','2026-09/11_Aud_APA-NA-2026_Great-Egret_A1_43088-0_Photo-Briar-Richard.jpg'),
      ('AUD-023','Yellow Warbler','2026-09/Aud_APA-NA-2026_yellow-warbler_A0_44635-0_Photo-Cody-Cianfrance.jpg'),
      ('AUD-208','Willet','2025-03/willet_what_.jpg'),
      ('AUD-160','Whooper Swans','2026-09/29_Aud_APA-NA-2026_Whooper-Swans_A1_43394-2_Photo-Yoshiki-Nakamura.jpg'),
      ('AUD-052','Western Snowy Plover','2026-09/06_Aud_APA-NA-2026_Western-Snowy-Plover_A0_48298-1_Photo-Nan-Li.jpg')]
fly = ''.join(f'<div class="row" role="button"><span>{a}</span><span class="mono">{b}</span><span class="mono">{c}</span><span class="pg-arr mono">◉</span></div>' for a,b,c in
  [('Pacific','Alaska → Patagonia','AUD-011 · 047 · 093'),('Central','Prairies → Mexico','AUD-023 · 127 · 208'),('Mississippi','Great Lakes → the Gulf','AUD-045 · 088 · 152'),('Atlantic','Arctic → Caribbean','AUD-052 · 117 · 166')])
pages['migration.html'] = head('Migration','migration.html') + hero('Migration', reel(MR), 'Billions of birds move between the Arctic and South America each year. We follow them — and protect every stop on the way.', btn('Open the Explorer','https://explorer.audubon.org', ext=True)) + f'''
<!-- 01 · flyways -->
<section>
  {shead('01 · Flyways','aqua')}
  <div class="grid plum-section">
    <div class="cell plum span-2 fly"><svg id="flyMap" viewBox="0 0 800 640" preserveAspectRatio="xMidYMid meet"></svg></div>
    <div class="cell plum span-2 pg-rows" id="flyRows">{fly}</div>
  </div>
</section>

<!-- 02 · numbers -->
<section>
  {shead('02 · On the move','aqua')}
  <div class="grid pg-stats">
    <div class="cell lit"><p class="mono tag">Spring migration · live now</p><p class="mid-num">3.5B</p></div>
    <div class="cell"><p class="mono tag">Species in the Explorer</p><p class="mid-num">458</p></div>
    <div class="cell"><p class="mono tag">Flyways</p><p class="mid-num">4</p></div>
    <div class="cell"><p class="mono tag">Birds we track now</p><p class="mid-num" id="liveNum">2,431</p></div>
  </div>
</section>

<!-- 03 · help -->
<section>
  {shead('03 · Help them on the way','aqua')}
  {ways([('Lights Out','Turn off lights at night during migration so birds don’t collide with buildings.','','https://www.audubon.org/lights-out-program'),
         ('Plants for Birds','Native plants feed tired birds at every stop.','','https://www.audubon.org/plantsforbirds'),
         ('Protect stopovers','Wetlands and beaches where flocks rest and refuel.','','work.html')], 3)}
</section>
''' + end(LIVESYNC)

# ───────── OUR WORK — signature: editorial (science) ─────────
SCI = 'https://www.audubon.org/our-work/science'
AREAS = [('Migratory Bird Initiative','Cutting direct threats and protecting the places migratory birds need across the hemisphere.'),
         ('Climate Science','Science on how a changing climate reshapes where birds can live.'),
         ('Community Science','Counts by volunteers — the heart of Audubon since 1900.'),
         ('Metrics &amp; Monitoring','Measuring whether our conservation work is actually helping birds.'),
         ('Spatial Planning','Maps and models that show where to protect and restore.')]
areas = ''.join(f'<a class="ed-area" href="{SCI}" target="_blank" rel="noopener"><span class="mono tag">0{k+1}</span><h3>{h}</h3><p>{t}</p><span class="ed-arr">↗</span></a>' for k,(h,t) in enumerate(AREAS))
pages['work.html'] = head('Our Work','work.html') + f'''
<section class="grid">
  <div class="cell paper span-4 ed">

    <!-- headline + intro -->
    <div class="ed-top">
      <h1 class="ed-h"><span class="tf ed-mark">Who</span> counts<br>the birds?</h1>
      <div class="ed-intro"><p class="mono tag">Our Work · Audubon Science</p><p>Audubon’s national science team produces actionable science for bird conservation — working with state offices, local chapters and partners so every decision on the ground starts from data.</p></div>
    </div>

    <!-- wide cropped photo -->
    <figure class="ed-wide"><img class="ph" src="{img('2022-07/web_aud_apa-2018_sandhill-crane_a1-7354-1_ts_photo-tara-tanaka.jpg',1800)}" alt="Sandhill Cranes"><figcaption class="mono tag">AUD-139 · Sandhill Cranes · Tara Tanaka</figcaption></figure>

    <!-- facts -->
    <div class="ed-meta">
      <div><p class="mono tag">Head office</p><p class="ed-v">New York /<br>NY</p></div>
      <div><p class="mono tag">Chief scientist</p><p class="ed-v">Chad<br>Wilsey</p></div>
      <div><p class="mono tag">Counting since</p><p class="ed-v">1900</p></div>
      <div class="ed-links"><a class="tf ed-sq mono" href="https://www.audubon.org/community-science/christmas-bird-count" target="_blank" rel="noopener">CBC ↗</a><a class="tf ed-sq mono" href="https://explorer.audubon.org" target="_blank" rel="noopener">Map ↗</a></div>
    </div>

    <!-- the count -->
    <div class="ed-story">
      <div class="ed-pin">
        <figure class="tf ed-photo"><img class="ph" src="{img('2024-01/Web_Aud_CBCMadIslandMarsh_231218-0057_Photo-Sydney-Walsh-%281%29.jpg',900)}" alt="Christmas Bird Count at Mad Island Marsh, Texas"></figure>
        <div class="ed-date"><p>The first count, held on Christmas Day.</p><p class="ed-num">25/12/<br>1900</p></div>
      </div>
      <div class="ed-copy">
        <h2>The Count</h2>
        <p>In 1900 ornithologist Frank Chapman proposed a new holiday tradition: count birds instead of hunting them. Twenty-seven people took part that first Christmas.</p>
        <p>Today tens of thousands of volunteers across the Americas join the Christmas Bird Count each winter — one of the longest-running records of wildlife on Earth, and the data behind much of Audubon’s science.</p>
      </div>
    </div>

    <!-- quote + photos -->
    <div class="ed-quote">
      <div class="ed-q">
        <p><span class="ed-qm">“</span>Our science is our differentiator.</p>
        <p class="ed-by">Audubon<br>Science <span class="ed-sig" aria-hidden="true"><i></i><i></i><i></i><i></i></span></p>
      </div>
      <a class="ed-two" href="{SCI}" target="_blank" rel="noopener">
        <span class="story-img"><img class="ph" src="{img('web_aud_apa-2018_common-loon_a1-5235-10_kk_photo-shirley-donald.jpg',700)}" alt="Common Loon"><span class="tf tf-hover"></span><span class="mono credit">Common Loon · Shirley Donald</span></span>
        <span class="story-img"><img class="ph" src="{img('2023-10/Aud_APA-2020_Rock-Wren_A1-11628-6_TS_Photo-Catherine-Harris.jpg',700)}" alt="Rock Wren"><span class="tf tf-hover"></span><span class="mono credit">Rock Wren · Catherine Harris</span></span>
      </a>
    </div>

    <!-- areas -->
    <div class="ed-areas"><p class="mono tag chip" data-c="green">Areas of focus</p>{areas}</div>
  </div>
</section>
''' + end()

# ───────── ACT — signature: three verbs + a year of community science ─────────
book = ('<div class="bk bk-wave" id="book">'
  '<div class="bk-top"><button type="button" class="bk-nav bk-prev" data-step="-1"></button>'
  '<h2 class="bk-month" aria-live="polite"></h2><button type="button" class="bk-nav bk-next" data-step="1"></button></div>'
  '<div class="bk-days" role="grid"></div><span class="bk-line" aria-hidden="true"></span>'
  '<div class="bk-side"><div class="bk-head"><p class="mono tag bk-date"></p><a class="mono tag bk-ics" id="bk-ics" href="#" download="audubon-program.ics" hidden>Add to calendar ↓</a></div><div class="bk-list" role="radiogroup" aria-label="Programs"></div>'
  '<a class="btn bk-go off" id="bk-go" href="https://www.audubon.org/about/audubon-near-you" target="_blank" rel="noopener" aria-disabled="true"><span class="btn-label">Pick a program</span><span class="btn-arrow">↗</span></a></div>'
  '</div>')
EVENTS = [('Christmas Bird Count circle','Dec 14 – Jan 5','Christmas Bird Count','The 127th count. Join a circle and count every bird you see in one day.','2026-08/Aud_Christmas-Bird-Count-260104-138_Photo-Cuenca-Studios.jpg'),
 ('Morning bird walk','Saturdays · 8 am','Morning bird walk','An easy loop with a guide, and binoculars to share.','2024-01/Web_Aud_CBC-Colombia_231220_39_Photo-Luis-Bernardo-Cano.jpg'),
 ('Native plant volunteer day','Saturdays · 10:30 am','Plant for birds','Plant the natives that feed the insects birds feed their chicks.','image/engagement-cards/rufous_hummingbird_boebatyapa_1200x657.jpg'),
 ('Bird ID night (online)','Wednesdays · 6 pm','Bird ID night','Learn the winter birds at your feeder, from home.','2022-06/sfw_gear_guide_jim_golden1.jpg'),
 ('Beginner birding','Sundays · 9:30 am','Beginner birding','Your first binoculars, your first ten birds. No experience needed.','2022-06/Get_Outsied_Hero_AUDAR2014_ARD15.jpg'),
 ('Shorebird count','Sundays · 7:30 am','Shorebird count','Count the plovers and stilts that winter on our coast.','2026-11/gta-still.jpg')]
EV_MORE = {  # more photos of each program, shown in turn
 'Christmas Bird Count circle': ['2024-02/1Aud_CBCWestPalmBeach_231230-0213_Photo-Sydney-Walsh.jpg', '2024-01/Aud_CBCMadIslandMarsh_231218-0089_Photo-Sydney-Walsh.jpg'],
 'Morning bird walk': ['editorial-card-image/article/web_ec_aud_conservation-treks_072_trinity-river-audubon_photo-luke-franke.jpg', '2023-03/web_aud_florida-assembly-2019_067_photo-luke-franke.jpg'],
 'Native plant volunteer day': ['2022-06/web_card_strawberryplains_camillacerea-audubon.jpg', '2026-04/A%20migrating%20Calliope%20Hummingbird%20stops%20in%20New%20Mexico%20for%20roadside%20thistle%20Photo%20Tucker%20Davidson%20.JPG'],
 'Bird ID night (online)': ['2022-06/9_12_landingpage_appadd_camillacerea-1.jpg', '2022-06/GBBC_Hero_Downy%20Woodpecker-6653_Sascha%20Forte_PA_2013.jpg'],
 'Beginner birding': ['2022-06/Camilla_Cerea_CBC_37.jpg', '2024-01/Nick-Lund_CamillaCerea-2648.jpg'],
 'Shorebird count': ['2026-09/06_Aud_APA-NA-2026_Western-Snowy-Plover_A0_48298-1_Photo-Nan-Li.jpg', '2026-05/Aud_APA-2024_American-Avocet_A1_30440-0_Photo-Michelle-MacKenzie.jpg'],
}
def evph(n,p):
    ps=[p]+EV_MORE.get(n,[])
    ims=''.join('<img class="ph' + (' cur' if i==0 else '') + '" src="' + img(q,800) + '" alt=""' + ('' if i==0 else ' loading="lazy"') + '>' for i,q in enumerate(ps))
    ticks=''.join('<i class="cur"></i>' if i==0 else '<i></i>' for i in range(len(ps)))
    return f'<span class="ev-ph">{ims}<span class="ev-tick" aria-hidden="true">{ticks}</span><span class="tf ev-f" aria-hidden="true"></span></span>'
evc = ''.join(f'<button type="button" class="ev" data-ev="{n}" aria-pressed="false">{evph(n,p)}<span class="mono tag">{w}</span><h3>{h}</h3><span class="ev-s">{t}</span><span class="ev-n mono tag"></span></button>' for n,w,h,t,p in EVENTS)
MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
CAL = [('Christmas Bird Count','https://www.audubon.org/community-science/christmas-bird-count',[(12,13),(1,2)]),
       ('Great Backyard Bird Count','https://www.birdcount.org',[(2,3)]),
       ('Climate Watch','https://www.audubon.org/climate-watch',[(1,3),(5,7)]),
       ('Shorebird surveys','https://www.audubon.org/community-science',[(4,6),(8,10)])]
cal = '<div class="cal-row cal-head"><span></span>' + ''.join(f'<span class="mono tag">{m}</span>' for m in MONTHS) + '</div>'
for n,u,bars in CAL:
    cal += f'<a class="cal-row" href="{u}" target="_blank" rel="noopener"><span class="cal-name">{n} <i>↗</i></span>' + ''.join(f'<span class="cal-bar" style="grid-column:{a+1}/{b+1}"></span>' for a,b in bars) + '</a>'
cal = f'<div class="cal" id="cal" style="--now:{"{NOW}"}">{cal}<span class="cal-now mono tag">Now</span></div>'
pages['act.html'] = head('Act','act.html') + '''
<!-- hero: programs with photos on the left, the calendar on the right; a line drops from the chosen day to its programs -->
<section class="grid act-top use-ev">
  <h1 class="sr-only">Act</h1>
  <div class="cell paper span-2 act-ev"><p class="mono tag chip" data-c="tan">Programs near you</p><h2 class="act-h">Pick a program, then&nbsp;a&nbsp;day.</h2><p class="mono tag act-state" aria-live="polite">All programs · point at one to see its dates</p><div class="ev-grid">''' + evc + '''</div></div>
  <div class="cell paper span-2 act-cal"><p class="mono tag chip" data-c="tan">Calendar</p>''' + book + '''</div>
</section>''' + f'''
<!-- 01 · near you: one framed photo, two counted numbers, a ZIP finder -->
{shead('01 · Near you','tan')}
<section class="grid near">
  <div class="cell paper span-2 near-ph"><div class="tf near-f"><img class="ph" src="{img('2024-01/Web_Ponders-Audubon-Earthday-2780.jpg',1400)}" alt="A family at an Audubon nature center on Earth Day"></div><p class="mono tag near-cap">Earth Day at an Audubon center</p></div>
  <div class="cell paper span-2 near-r">
    <h2 class="near-h">Find your local Audubon.</h2>
    <div class="near-nums">
      <a href="https://www.audubon.org/about/audubon-near-you" target="_blank" rel="noopener"><span class="big-num" data-count>41</span><span class="mono tag">Nature centers ↗</span><span class="near-s">Trails, programs and classes, open to everyone.</span></a>
      <a href="https://www.audubon.org/about/audubon-near-you" target="_blank" rel="noopener"><span class="big-num" data-count>450+</span><span class="mono tag">Local chapters ↗</span><span class="near-s">Neighbors who count, walk and volunteer together.</span></a>
    </div>
    <form class="near-zip" action="https://www.audubon.org/about/audubon-near-you" target="_blank" onsubmit="return true">
      <label class="tf pg-search near-in"><input type="text" inputmode="numeric" maxlength="5" placeholder="ZIP code" aria-label="Your ZIP code"></label>
      <button type="submit" class="btn"><span class="btn-label">Find near me</span><span class="btn-arrow">↗</span></button>
    </form>
  </div>
</section>

<!-- 02 · join -->
<section class="grid">
  <div class="cell span-2 pg-text act-join"><img class="act-join-ph" src="https://media.audubon.org/2024-01/Aud_LeadershipConference-231105-2344_Photo-Sydney-Walsh.jpg?width=1600&auto=webp&quality=80" alt="" aria-hidden="true">
    <p class="mono tag chip" data-c="tan">02 · Join</p>
    <p class="pg-statement"><b>Let’s protect birds together.</b> Members get Audubon magazine and local events.</p>
  </div>
  <div class="cell paper span-2 pg-cta act-side">
    {btn('Become a member','donate.html','→')}
    {btn('Donate','donate.html','→', cls='btn-rust')}
  </div>
</section>
''' + end()

# ───────── STORIES — signature: cover story + contact sheet ─────────
TOP = 'https://www.audubon.org/magazine/2026-audubon-photography-awards-top-100'
S = [('magazine','The night shift: following warblers across the Gulf','2026-11/Aud_APA-NA-2026_Painted-Redstart_A1_48707-1_Photo-Alex-Sansosti.jpg','Painted Redstart · Alex Sansosti','lime','Magazine','8 min'),
     ('science','What 120 years of bird counts tell us about now','2026-11/Aud_Intermountain-West-Shorebird-Survey-Salton-Sea_250423-0054_Photo-Sydney-Walsh-Web%20size_0.jpg','Shorebird survey · Sydney Walsh','aqua','Science','5 min'),
     ('photography','2026 Audubon Photography Awards: the winners','2026-09/01_GP_Aud_APA-NA-2026_Roseate-Spoonbill-%28Platalea-ajaja%29_A1_44189-0_Photo-Jacqueline-Burke.jpg','Roseate Spoonbill · Jacqueline Burke','green','Photography','3 min'),
     ('policy','Why the Farm Bill matters for grassland birds','2026-12/Aud_APA-2020_Western-Meadowlark_A1-10874-4_TS_Photo-Matthew-Oconnor.jpg','Western Meadowlark · Matthew O’Connor','rust','Policy','4 min')]
grid = ''.join(story('', cr.split(' · ')[0], h, p, cr, f'<span class="pill {pc}">{pl}</span> {t}', g, href=(TOP if g == 'photography' else 'https://www.audubon.org/magazine')) for g,h,p,cr,pc,pl,t in S)
sf = '<div class="pg-filter" data-filter="news">' + ''.join(f'<button type="button" data-f="{f}" aria-pressed="{str(f=="all").lower()}">{t}</button>' for f,t in [('all','All'),('magazine','Magazine'),('science','Science'),('photography','Photography'),('policy','Policy')]) + '</div>'
cover = f'<a class="cover" href="https://www.audubon.org/magazine" target="_blank" rel="noopener"><img class="ph" src="{img("2026-09/29_Aud_APA-NA-2026_Whooper-Swans_A1_43394-2_Photo-Yoshiki-Nakamura.jpg",1600)}" alt="Whooper Swans in flight"><div class="tf tf-hover"></div><span class="mono credit">Whooper Swans · Yoshiki Nakamura</span></a>'
coverText = '<span class="pill lime">Cover story</span> <span class="mono tag">Winter 2026 · 12 min</span>'
SHEET = [('01','Roseate Spoonbill','2026-09/01_GP_Aud_APA-NA-2026_Roseate-Spoonbill-%28Platalea-ajaja%29_A1_44189-0_Photo-Jacqueline-Burke.jpg'),
         ('06','Western Snowy Plover','2026-09/06_Aud_APA-NA-2026_Western-Snowy-Plover_A0_48298-1_Photo-Nan-Li.jpg'),
         ('15','Purple Sandpiper','2026-09/15_Aud_APA-NA-2026_Purple-Sandpiper_A1_45238-0_Photo-Rachel-Malone.jpg'),
         ('28','Common Tern','2026-09/28_Aud_APA-NA-2026_Common-Tern_A1_47977-0_Photo-Daniel-Cherel.jpg'),
         ('60','Lazuli Bunting','2026-09/60_Aud_APA-NA-2026_Lazuli-bunting-%28Passerina-amoena%29_A1_45875-2_Photo-Steven-McKerrall.jpg'),
         ('82','Peregrine Falcon','2026-09/82_Aud_APA-NA-2026_Peregrine-Falcon_A0_47088-0_Photo-John-LeeWong.jpg')]
sheet = ''.join(f'<a class="sheet-i" href="{TOP}" target="_blank" rel="noopener"><span class="sheet-img"><img class="ph" src="{img(p,600)}" alt="{n}"></span><span class="mono tag">No. {k} · {n}</span></a>' for k,n,p in SHEET)
pages['stories.html'] = head('Stories','stories.html') + hero('Stories', cover, f'{coverText}<br><span class="cover-h">Winter issue: the birds that hold the cold</span>') + f'''
<!-- 01 · latest -->
<section>
  {shead('01 · Latest','lime', sf)}
  <div class="grid pg-cards" id="news">{grid}</div>
</section>

<!-- 02 · contact sheet from the Top 100 -->
<section>
  {shead('02 · From the Top 100','lime', '<a class="mono tag" href="'+TOP+'" target="_blank" rel="noopener">See all 100 ↗</a>')}
  <div class="grid"><div class="cell paper span-4 sheet">{sheet}</div></div>
</section>

<!-- 03 · newsletter: one line -->
<section class="grid">
  <div class="cell paper span-4 band">
    <p class="mono tag chip" data-c="lime">03 · In your inbox</p>
    <p class="band-line"><b>Bird news, every week.</b></p>
    <form class="pg-field" onsubmit="event.preventDefault(); this.querySelector('input').value=''; this.querySelector('input').placeholder='Thanks — you’re on the list';"><input type="email" placeholder="Your email" aria-label="Email"><button class="btn" type="submit" style="border:0;background:none;padding:0;cursor:pointer"><span class="btn-label">Sign up</span><span class="btn-arrow">→</span></button></form>
  </div>
</section>
''' + end()

import datetime
pages['act.html'] = pages['act.html'].replace('<h1 class="pg-title">Act</h1>', '<h1 class="sr-only">Act</h1>').replace('<section class="grid pg-hero">', '<section class="grid pg-hero pg-hero-book">', 1).replace('{NOW}', str(datetime.date.today().month))

for k, v in pages.items():
    open(os.path.join(OUT, k), 'w').write(v)
print('written', list(pages))
