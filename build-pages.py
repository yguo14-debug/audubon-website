import sys, os
import re

def nodash(html):
    # a dash never starts a line: glue " — " / " – " to the word before it (outside <script>)
    parts = re.split(r'(<script\b.*?</script>)', html, flags=re.S)
    return ''.join(x if x.startswith('<script') else re.sub(r' ([—–]) ', '\u00a0\\1 ', x) for x in parts)
OUT = sys.argv[1]
M = 'https://media.audubon.org/'
def img(p, w=900): return f'{M}{p}?width={w}&auto=webp&quality=80'
NAV = [('birds.html','Birds'),('migration.html','Migration'),('work.html','Our Work'),('act.html','Act'),('stories.html','Stories')]
V = 'v=180'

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
<link rel="stylesheet" href="styles.css?v=60">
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
def end(extra=''): return FOOT + f'\n<script src="svg-inline.js?v=1"></script><script src="page.js?{V}"></script>{extra}\n</body>\n</html>\n'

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
    t = ' target="_blank" rel="noopener"' if (ext or href.startswith('http')) else ''   # outside links always open a new tab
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

LIVESYNC = ''   # #liveNum is now updated inside the shared tick (page.js), same moment as the clock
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
  <div class="cell paper span-4 hab-head"><div><p class="mono tag chip" data-c="aqua">02 · Where it lives</p><h2 class="hab-h">Find a bird by where it lives.</h2></div><div class="hab-nav"><button class="hab-btn" type="button" data-d="-1" aria-label="Previous habitat">←</button><button class="hab-btn" type="button" data-d="1" aria-label="Next habitat">→</button></div></div>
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
EXP = 'https://explorer.audubon.org'
SP = lambda k: EXP + '/explore/species/' + k + '/migration?sidebar=collapse&selectedHex='
PICKS = [('Sandhill Crane','1390/sandhill-crane'),('Arctic Tern','928/arctic-tern'),('Red Knot','1575/red-knot'),('Ruby-throated Hummingbird','1550/ruby-throated-hummingbird'),('Bobolink','1207/bobolink'),('Osprey','954/osprey')]
picks = ''.join(f'<button class="mx-pick" type="button" data-k="{k}" aria-pressed="{str(i==0).lower()}">{n}</button>' for i,(n,k) in enumerate(PICKS))
HOWTO = [('01','Pick a bird','Search any species, or tap one below.'),('02','Play its year','Press ▶ under the map — routes fill in month by month. Yellow dots are tracked birds.'),('03','See the threats','Map Layers → Conservation Challenges shows where it meets them.')]
howto = ''.join(f'<li><span class="mono tag">{n}</span><b>{h}</b><span>{t}</span></li>' for n,h,t in HOWTO)
HELP_L = [('01','Lights Out','Darken windows at night','2024-01/Aud_APA-2023_Northern-Shoveler_A1_24173-4_Photo-Gary-Zahm_0.jpg','https://www.audubon.org/lights-out-program'),
          ('02','Plants for Birds','Native plants · every stop','2024-01/hummingbird-ruby-throated-male-perched-on-butterfly-weed-d-yl5t5153_0.jpg','https://www.audubon.org/plantsforbirds'),
          ('03','Protect stopovers','Wetlands · beaches','2026-09/06_Aud_APA-NA-2026_Western-Snowy-Plover_A0_48298-1_Photo-Nan-Li.jpg','work.html')]
def _xt(area, n, h, sub, href, ph='', default=False):
    ext = '' if (href.endswith('.html') or href.startswith('#')) else ' target="_blank" rel="noopener"'
    im = f'<img class="ph" src="{ph if ph.startswith("assets/") else img(ph,900)}" alt="">' if ph else ''
    arr = '→' if not ext else '↗'
    return (f'<a class="ex-tile{" ex-photo" if ph else ""}" style="grid-area:{area}" href="{href}"{ext}{" data-default" if default else ""}>{im}'
            f'<span class="mono tag">({n})</span><h3>{h}</h3><p class="mono tag">{sub}</p><span class="ex-arrow">{arr}</span></a>')
HELP = ('''<section class="explore" id="explore">
  <svg class="ex-lines" id="exLines"></svg>
  <div class="ex-grid">
    <div class="ex-fill" style="grid-area:1/1/2/2"></div><div class="ex-fill" style="grid-area:1/2/2/3"></div><div class="ex-fill" style="grid-area:1/3/2/4"></div>
    <div class="ex-fill" style="grid-area:4/1/5/2"></div><div class="ex-fill" style="grid-area:3/4/4/5"></div><div class="ex-fill" style="grid-area:4/4/5/5"></div>
    <div class="ex-intro" id="exIntro" style="grid-area:2/1/4/4"><p class="mono tag">(00) Help them on the way</p><h2>Every stop<br>counts.</h2><p class="mono small">Six ways in. Pick one — the frame follows.</p></div>
''' + _xt('1/4/3/6','01','Lights Out','Darken windows at night','https://www.audubon.org/lights-out-program','2026-09/28_Aud_APA-NA-2026_Common-Tern_A1_47977-0_Photo-Daniel-Cherel.jpg')
  + _xt('1/6/3/7','06','The Map','Go back up','#top')
  + _xt('1/7/3/9','02','Plants for Birds','Native plants · every stop','https://www.audubon.org/plantsforbirds', default=True)
  + _xt('4/2/5/4','03','Stopovers','Wetlands · Beaches · Marshes','work.html','2026-09/06_Aud_APA-NA-2026_Western-Snowy-Plover_A0_48298-1_Photo-Nan-Li.jpg')
  + _xt('3/5/5/7','04','Climate Watch','Count birds where you live','https://www.audubon.org/climate-watch','assets/climate-ice-river.webp')
  + _xt('3/7/5/9','05','Shorebird Surveys','Join the spring count','act.html','2026-05/Aud_APA-2024_American-Avocet_A1_30440-0_Photo-Michelle-MacKenzie.jpg')
  + '''
  </div>
  <div class="tf ex-frame" id="exFrame"></div>
</section>''')
pages['migration.html'] = head('Migration','migration.html') + f'''
<!-- hero = the map: Audubon's Bird Migration Explorer, live, inside our frame -->
<section class="grid mx-hero">
  <div class="cell paper span-4 mx-top">
    <h1 class="mx-title">Migration</h1>
    <p class="pg-intro">Billions of birds move between the Arctic and South America each year. We follow their journeys and protect every stop along the way.</p>
  </div>
  <div class="cell paper mx-side">
    <p class="mono tag chip" data-c="aqua">01 · Bird Migration Explorer</p>
    <p class="mx-lead">458 species. 9,300+ tracked birds. One map.</p>
    <label class="tf pg-search mx-search"><input id="mxQ" type="search" list="mxList" placeholder="Search a bird…" aria-label="Search a species in the Migration Explorer" autocomplete="off"><datalist id="mxList"></datalist></label>
    <div class="mx-picks">{picks}</div>
    <ol class="mx-how">{howto}</ol>
    {btn('Open full Explorer', EXP + '/en/home', ext=True)}
  </div>
  <div class="cell paper span-3 mx-map">
    <div class="tf mx-frame"><iframe id="mxFrame" src="{SP(PICKS[0][1])}" aria-label="Audubon Bird Migration Explorer, interactive map" allow="geolocation; fullscreen"></iframe></div>
    <p class="mono tag mx-credit">Bird Migration Explorer · National Audubon Society &amp; partners</p>
  </div>
</section>

<!-- 02 · numbers -->
<section>
  {shead('02 · On the move','aqua')}
  <div class="grid pg-stats">
    <div class="cell lit"><p class="mono tag">Birds migrating each year</p><p class="mid-num">3.5B</p></div>
    <div class="cell"><p class="mono tag">Species in the Explorer</p><p class="mid-num">458</p></div>
    <div class="cell"><p class="mono tag">Flyways</p><p class="mid-num">4</p></div>
    <div class="cell"><p class="mono tag">Birds we track now</p><p class="mid-num" id="liveNum">2,431</p></div>
  </div>
</section>

<!-- 03 · help -->
<section>
{HELP}
</section>
''' + end('<script src="assets/explorer-species.js?1"></script>' + LIVESYNC)

# ───────── OUR WORK — signature: editorial (science) ─────────
SCI = 'https://www.audubon.org/our-work/science'
AREAS = [('Migratory Bird Initiative','Cutting direct threats and protecting the places migratory birds need across the hemisphere.'),
         ('Climate Science','Science on how a changing climate reshapes where birds can live.'),
         ('Community Science','Counts by volunteers — the heart of Audubon since 1900.'),
         ('Metrics &amp; Monitoring','Measuring whether our conservation work is actually helping birds.'),
         ('Spatial Planning','Maps and models that show where to protect and restore.')]
AREA_URL = ['https://www.audubon.org/our-work/science/bird-migration-initiative','https://www.audubon.org/our-work/climate/science','https://www.audubon.org/community-science','https://www.audubon.org/our-work/science/quantitative-metrics-and-monitoring','https://www.audubon.org/our-work/science/spatial-conservation-planning']
AREA_IMG = [('Sandhill Cranes · Rowe Sanctuary','2024-05/Aud_Sandhill-Cranes-Rowe_220316_155_Photo-Luke-Franke.jpg'),('Climate Watch survey','2023-12/Web_ClimateWatch_ProspectPark_Camilla-Cerea-3974.jpg'),('Christmas Bird Count','2024-02/1Aud_CBCWestPalmBeach_231230-0213_Photo-Sydney-Walsh.jpg'),('Shorebird survey · Salton Sea','2026-11/Aud_Intermountain-West-Shorebird-Survey-Salton-Sea_250423-0054_Photo-Sydney-Walsh-Web%20size_0.jpg'),('Corkscrew Swamp','2024-01/Web_Aud_CLI-Corkscrew-Swamp_Black-bellied-Whistling-Duck_211106_72_TS_Photo-Luke-Franke.jpg')]
areas = ''.join(f'<a class="ed-area" href="{AREA_URL[k]}" target="_blank" rel="noopener" data-img="{img(AREA_IMG[k][1],700)}" data-cap="0{k+1} · {AREA_IMG[k][0]}"><span class="mono tag">0{k+1}</span><h3>{h}</h3><p>{t}</p><span class="ed-arr">↗</span></a>' for k,(h,t) in enumerate(AREAS))
pages['work.html'] = head('Our Work','work.html') + f'''
<section class="grid">
  <div class="cell paper span-4 ed">

    <!-- headline + intro -->
    <div class="ed-top">
      <h1 class="ed-h">Who counts<br>the birds?</h1>
      <div class="ed-intro"><p class="mono tag">Our Work · Audubon Science</p><p>Audubon’s national science team produces actionable science for bird conservation — working with state offices, local chapters and partners so every decision on the ground starts from data.</p></div>
    </div>

    <!-- wide cropped photo -->
    <figure class="ed-wide"><img class="ph" src="{img('2022-07/web_aud_apa-2018_sandhill-crane_a1-7354-1_ts_photo-tara-tanaka.jpg',1800)}" alt="Sandhill Cranes"><figcaption class="mono tag">AUD-139 · Sandhill Cranes · Tara Tanaka</figcaption></figure>

    <!-- the count -->
    <div class="ed-story">
      <div class="ed-pin">
        <figure class="tf ed-photo"><img class="ph" src="{img('2024-01/Web_Aud_CBCMadIslandMarsh_231218-0057_Photo-Sydney-Walsh-%281%29.jpg',900)}" alt="Christmas Bird Count at Mad Island Marsh, Texas"></figure>
        <div class="ed-date"><p>A count at Mad Island Marsh, Texas.<br>The first one was held on Christmas Day:</p><p class="ed-num">25.12.1900</p></div>
      </div>
      <div class="ed-copy">
        <h2>The Count</h2>
        <p>In 1900 ornithologist Frank Chapman proposed a new holiday tradition: count birds instead of hunting them. Twenty-seven people took part that first Christmas.</p>
        <p>Today tens of thousands of volunteers across the Americas join the Christmas Bird Count each winter — one of the longest-running records of wildlife on Earth, and the data behind much of Audubon’s science.</p>
      <a class="btn ed-cta" href="act.html"><span class="btn-label">Join the next count</span><span class="btn-arrow">→</span></a>
      </div>
    </div>

    <!-- quote + photos -->
    <div class="ed-quote">
      <div class="ed-q">
        <p><span class="ed-qm">“</span>Our science is our differentiator.</p>
        <p class="ed-by">Audubon<br>Science</p>
      </div>
      <a class="ed-two" href="{SCI}" target="_blank" rel="noopener">
        <span class="story-img"><img class="ph" src="assets/banding.webp?2" alt="An Audubon scientist holds a Yellow-rumped Warbler during banding"><span class="tf tf-hover" style="inset:22% 16% 40% 16%"></span><span class="mono credit">Yellow-rumped Warbler · Banding</span></span>
        <span class="story-img"><img class="ph" src="assets/young-birder.webp" alt="A young birder in a tree looking up through binoculars"><span class="tf tf-hover" style="inset:15% 38% 52% 6%"></span><span class="mono credit">Young birder · Looking up</span></span>
      </a>
    </div>

    <!-- areas -->
    <div class="ed-areas" id="areas"><p class="mono tag chip" data-c="green">Areas of focus</p>{areas}</div>
  </div>
</section>

<div class="tf idx-float" aria-hidden="true"><img alt=""><span class="mono tf-id"></span></div>
<!-- facts, on the shared grid -->
<section>
  {shead('Audubon Science','green')}
  <div class="grid pg-stats wk-facts">
    <div class="cell wk-office"><img class="ph" src="assets/office.webp" alt="" aria-hidden="true"><p class="mono tag">Head office</p><p class="mid-num wk-v">New York</p></div>
    <div class="cell wk-office wk-chad"><img class="ph" src="assets/chief-scientist.webp?2" alt="" aria-hidden="true"><p class="mono tag">Chief scientist</p><p class="mid-num wk-v">Chad Wilsey</p></div>
    <div class="cell wk-office wk-1900"><img class="ph" src="assets/chapman-1900.webp" alt="" aria-hidden="true"><p class="mono tag">Counting since · Frank Chapman</p><p class="mid-num wk-v">1900</p></div>
    <div class="cell wk-go"><p class="mono tag">Explore the data</p><div class="ed-links"><a class="tf ed-sq mono" href="https://www.audubon.org/community-science/christmas-bird-count" target="_blank" rel="noopener">CBC ↗</a><a class="tf ed-sq mono" href="https://explorer.audubon.org" target="_blank" rel="noopener">Map ↗</a></div></div>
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
evc = ''.join(f'<button type="button" class="ev" data-ev="{n}" aria-pressed="false">{evph(n,p)}<span class="mono tag">{w}</span><h3>{h}</h3><span class="ev-s">{t}</span></button>' for n,w,h,t,p in EVENTS)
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
  <div class="cell paper span-2 near-ph"><div class="tf near-f"><img class="ph" src="assets/act-near.webp" alt="A group walking across a meadow toward the trees"></div><p class="mono tag near-cap">A walk with neighbors</p></div>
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
M_ = 'https://www.audubon.org/magazine/'
S = [
     ('magazine','The Nēnē survived near-extinction. Can it survive modern Hawaiʻi?','2026-09/sarah_killingsworth_-28514759_.jpg','Nēnē · Sarah Killingsworth','lime','Magazine','', M_+'hawaii-nene-feral-cats-modern-threats'),
     ('magazine','How women hunters are reviving a fading tradition, and a vital conservation tool','2026-09/251213_AudubonDuckHunt121.JPG','Bitterroot Valley · Tailyr Irvine','lime','Magazine','', M_+'how-women-hunters-are-reviving-fading-tradition-and-vital-conservation-tool'),
     ('magazine','How movies and TV made birdwatchers uncool, and then cool again','2026-10/D32C3J.jpg','Film still · 20th Century Fox','lime','Magazine','', M_+'history-of-birdwatchers-in-movies-and-tv'),
     ('magazine','I tracked down all 60 birds in GTA 6','2026-11/gta-still.jpg','Vice City · GTA 6','lime','Magazine','', M_+'birds-of-gta-6-field-guide-vice-city-wildlife'),
     ('science','Are crows and parrots really the smartest birds?','2026-11/American-Crow_Mick-Thompson.jpg','American Crow · Mick Thompson','aqua','Science','', M_+'crows-parrots-smartest-birds-avian-intelligence'),
     ('science','In a sky ruled by ancient birds, bats conquered the dark','2026-10/2BNDTR5.jpg','Bats at dusk · Nature Picture Library','aqua','Science','', M_+'how-bats-evolved-flight-night-skies'),
     ('science','Wildfire smoke is a growing health threat to people and birds','2026-09/s_smoke.jpg','Eastern Bluebird · Jeff Flinn','aqua','Science','', M_+'smoke-wildfires-growing-health-threat-both-people-and-birds'),
     ('science','5 research projects show how AI is changing bird conservation','2026-06/opener-birds-ai-HD-3.jpg','Birds and AI · Audubon Magazine','aqua','Science','', M_+'these-5-research-projects-show-how-ai-revolutionizing-bird-conservation'),
     ('photography','The 2026 Audubon Photography Awards: the winners','2026-09/01_GP_Aud_APA-NA-2026_Roseate-Spoonbill-%28Platalea-ajaja%29_A1_44189-0_Photo-Jacqueline-Burke.jpg','Roseate Spoonbill · Jacqueline Burke','green','Photography','', M_+'2026-audubon-photography-awards-winners'),
     ('photography','The 2026 Audubon Photography Awards: the Top 100','2026-09/15_Aud_APA-NA-2026_Purple-Sandpiper_A1_45238-0_Photo-Rachel-Malone.jpg','Purple Sandpiper · Rachel Malone','green','Photography','', M_+'2026-audubon-photography-awards-top-100'),
     ('photography','Mac Stone puts his photography to work to save southern swamps','2026-09/Web_MacStone__260428_0342_0.jpg','Beidler Forest · Mac Stone','green','Photography','', M_+'mac-stone-puts-his-photography-work-save-southern-swamps'),
     ('photography','Their birding documentary became a surprise hit. The Reiser brothers are just getting started','2026-03/Audubon-ReiserBrothers-IvoryBilledWoodpecker%2725-Lousiana_273_124.jpg','Reiser brothers · Micah Green','green','Photography','', M_+'their-birding-documentary-became-surprise-hit-reiser-brothers-are-just-getting-started'),
     ('policy','Ospreys in the Chesapeake Bay are starving. What will it take to save them?','2026-06/s_osprey.jpg','Osprey · Chesapeake Bay','rust','Policy','', M_+'ospreys-chesapeake-bay-are-starving-death-disastrous-rates-what-will-it-take-save-them'),
     ('policy','Overwhelmed and understaffed, our national wildlife refuges need help','social-media-photo/article/f_200718-nealsmith-325-2.jpg','Neal Smith Refuge · Iowa','rust','Policy','', M_+'overwhelmed-and-understaffed-our-national-wildlife-refuges-need-help'),
     ('policy','This brutal pesticide creates a circle of death. Why is it coming back?','web_furadan_01_mcquade.jpg','Illustration · Mike McQuade','rust','Policy','', M_+'brutal-pesticide-creates-circle-of-death-so-why-it-making-comeback'),
     ('policy','Inside the movement to grow more native seeds, and why it matters','2026-03/DJI_0085.jpg','Seed farm · Grant Hindsley','rust','Policy','', M_+'inside-movement-grow-more-native-seeds-and-why-it-matters-more-ever'),
]
grid = ''.join(story('', cr.split(' · ')[0], h, p, cr, f'<span class="pill {pc}">{pl}</span> <span class="mono tag">Read ↗</span>', g, href=u) for g,h,p,cr,pc,pl,t,u in S)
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
ISSUE = [('Photography Awards','The 100 best bird photos of 2026','#top100'),
         ('Community science','Christmas Bird Count: 126 winters of data','https://www.audubon.org/conservation/science/christmas-bird-count'),
         ('Policy','Why the Farm Bill matters for grassland birds','https://www.audubon.org/magazine')]
def _iss(i,k,h,href):
    ext = '' if href.startswith('#') else ' target="_blank" rel="noopener"'
    arr = '↓' if href.startswith('#') else '↗'
    return f'<a class="cell paper st-iss" href="{href}"{ext}><span class="mono tag">(0{i}) · {k}</span><span class="st-ih">{h}</span><span class="st-arr">{arr}</span></a>'
ST_HERO = ('''
<!-- hero = the magazine: this issue's cover story as an article opener, then the contents of the issue -->
<!-- 01 · story of the week: a collage opener, the story in narrow columns, then one bird as a spread -->
<section class="grid sw">
  <div class="cell paper span-4 sw-open">
    <p class="mono tag chip sw-chip" data-c="lime">01 · Story of the week</p><span class="tf sw-frame" aria-hidden="true"></span>
    <figure data-c="Yoshiki Nakamura" data-n="Whooper Swan" data-f="Crosses from Siberia to the lakes of northern Japan, where hot springs keep the water open." class="sw-ph" style="grid-area:3/1/9/4"><img class="ph" src=\"''' + img('2026-09/29_Aud_APA-NA-2026_Whooper-Swans_A1_43394-2_Photo-Yoshiki-Nakamura.jpg',900) + '''\" alt="Whooper Swans in flight"><span class="tf tf-hover"></span></figure>
    <figure data-c="Joey Johnson" data-n="Black-legged Kittiwake" data-f="Spends the winter far out at sea, resting on the waves and on drifting ice." class="sw-ph" style="grid-area:1/3/5/5"><img class="ph" src=\"''' + img('2026-09/50_Aud_APA-NA-2026_Black-Legged-Kittiwake_A1_44734-2_Photo-Joey-Johnson.jpg',700) + '''\" alt="Black-legged Kittiwakes on sea ice"><span class="tf tf-hover"></span></figure>
    <h1 class="sw-title" style="grid-area:1/5/5/9">Story<br>of the<br>week</h1>
    <figure data-c="Gail Bisson" data-n="Common Merganser" data-f="Stays as far north as open water allows, diving for fish along the edge of the ice." class="sw-ph on" style="grid-area:6/5/11/8"><img class="ph" src=\"''' + img('2026-09/Web_Female_01_Winner_Aud_APA-NA-2026_Common-Merganser_A0_44750-0_Photo-Gail-Bisson.jpg',900) + '''\" alt="Common Merganser"><span class="tf tf-hover"></span></figure>
    <div class="sw-text" style="grid-area:2/9/9/12">
      <p class="mono tag">Winter 2026 · 12 min read</p>
      <p class="sw-h">The birds that hold the cold</p>
      <p class="sw-p">Most birds leave when the water freezes. These ones stay.</p>
      ''' + btn('Read the story','https://www.audubon.org/magazine','↗') + '''
      <div class="sw-track" aria-live="polite"><p class="mono tag"><span class="sw-dot"></span><span id="swName">Common Merganser</span> · <span id="swBy">Gail Bisson</span></p><p class="sw-fact" id="swFact">Stays as far north as open water allows, diving for fish along the edge of the ice.</p></div>
    </div>
    <figure data-n="Purple Sandpiper" data-f="Winters farther north on the Atlantic coast than any other shorebird, on wave-washed rocks." class="sw-ph sw-thumb" style="grid-area:1/12/3/13"><img class="ph" src=\"''' + img('2026-09/15_Aud_APA-NA-2026_Purple-Sandpiper_A1_45238-0_Photo-Rachel-Malone.jpg',400) + '''\" alt="Purple Sandpiper"></figure>
  </div>
</section>
''')
pages['stories.html'] = head('Stories','stories.html') + ST_HERO + f'''
<!-- 01 · latest -->
<section>
  {shead('02 · Latest','lime', sf)}
  <div class="grid pg-cards" id="news">{grid}</div>
</section>

<!-- 02 · contact sheet from the Top 100 -->
<section id="top100">
  {shead('03 · Audubon Photography Awards · Top 100','lime', '<a class="mono tag" href="'+TOP+'" target="_blank" rel="noopener">See all 100 ↗</a>')}
  <div class="grid"><div class="cell paper span-4 st-note"><p class="st-lead">Every year Audubon’s judges choose the 100 best bird photographs from thousands of entries.</p><p class="st-small">Six of our favourites from 2026, numbered by their place in the 100.</p></div></div>
  <div class="grid"><div class="cell paper span-4 top-reel">{reel([('No. '+k, n, p) for k,n,p in SHEET])}</div></div>
</section>

<!-- 03 · newsletter: one line -->
<section class="grid">
  <div class="cell paper span-4 band">
    <p class="mono tag chip" data-c="lime">04 · In your inbox</p>
    <p class="band-line"><b>Bird news, every week.</b></p>
    <form class="pg-field" onsubmit="event.preventDefault(); this.querySelector('input').value=''; this.querySelector('input').placeholder='Thanks — you’re on the list';"><input type="email" required placeholder="Your email" aria-label="Email"><button class="btn" type="submit" style="border:0;background:none;padding:0;cursor:pointer"><span class="btn-label">Sign up</span><span class="btn-arrow">→</span></button></form>
  </div>
</section>
''' + end()

import datetime
pages['birds.html'] = pages['birds.html'].replace('<section class="grid pg-hero">', '<section class="grid pg-hero bg-hero">', 1)
pages['act.html'] = pages['act.html'].replace('<h1 class="pg-title">Act</h1>', '<h1 class="sr-only">Act</h1>').replace('<section class="grid pg-hero">', '<section class="grid pg-hero pg-hero-book">', 1).replace('{NOW}', str(datetime.date.today().month))

for k, v in pages.items():
    open(os.path.join(OUT, k), 'w').write(nodash(v))
print('written', list(pages))
