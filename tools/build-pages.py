"""build-pages.py — genererer fra content/*.json: assets/js/data.js, index.html, om/, tankerne-bag/,
bogsiderne under universer/<univers>/<serie>/<bog>/ og sitemap.xml.

Kør fra repoets rod:   python3 tools/build-pages.py
Kontrol uden at skrive: python3 tools/build-pages.py --check   (exit 1 hvis de committede sider afviger)

De genererede HTML-filer COMMITTES. Siden har ingen runtime-afhængighed af dette script.
"""
import os, sys, json, html as _html
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+os.sep
CHECK='--check' in sys.argv

_diff=[]
def _load(rel): return json.load(open(ROOT+rel,encoding='utf-8'))
_U=_load('content/universes.json'); _B=_load('content/books.json')
BRAND,BRANDS,FOOTER_D,SERIES=_U['brand'],_U['universes'],_U['footer'],_B['series']
def shown(o): return o.get('visible') is not False
def bookpath(s,b): return f"/universer/{s['brand']}/{s['slug']}/{b['slug']}/"
def _write(rel,txt):
    p=ROOT+rel
    if CHECK:
        cur=open(p,encoding='utf-8').read() if os.path.exists(p) else None
        if cur!=txt: _diff.append(rel)
    else:
        open(p,'w',encoding='utf-8').write(txt)
DESC='Det, vi skaber. Det, der former os. System Noir · Romaner · Satire · Non-fiktion.'
OGIMG='https://jonbach.dk/assets/brand/jonbach-brand-og-v4.jpg'
SQIMG='https://jonbach.dk/assets/brand/jonbach-brand-square-v3.jpg'
ALT='Jon Bach — Forfatter &amp; SystemTænker. Det, vi skaber. Det, der former os.'
def head(title,url,desc=DESC,descnl=True,og=None,htmlattr=''):
    d2=desc.replace('. System','.&#10;System') if descnl else desc
    if og is None:
        imgs=f'''<meta property="og:image" content="{OGIMG}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{ALT}">
<meta property="og:image" content="{SQIMG}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="600">
<meta property="og:image:height" content="600">
<meta property="og:image:alt" content="{ALT}">'''
        tw=OGIMG; talt=ALT
    else:
        imgs=f'<meta property="og:image" content="{og[0]}">\n<meta property="og:image:alt" content="{og[1]}">'
        tw=og[0]; talt=og[1]
    return f'''<!DOCTYPE html>
<html lang="da"{htmlattr}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<!-- Social sharing. Skal afspejle BRAND i content/universes.json (descriptor + billeder). Billedfilerne har versionsnummer i navnet for at omgå preview-cache: skift versionsnummer (v4 → v5) ved ny grafik. -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Jon Bach">
<meta property="og:locale" content="da_DK">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{d2}">
<meta property="og:url" content="{url}">
{imgs}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{d2}">
<meta name="twitter:image" content="{tw}">
<meta name="twitter:image:alt" content="{talt}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=IBM+Plex+Sans:wght@300;400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/tokens.css">
<link rel="stylesheet" href="/assets/css/base.css">
<link rel="stylesheet" href="/assets/css/layout.css">
<link rel="stylesheet" href="/assets/css/nav.css">
<link rel="stylesheet" href="/assets/css/components.css">
</head>
'''
def header(cur,ctx=''):
    def a(href,label,key):
        c=' aria-current="page"' if cur==key else ''
        return f'<a href="{href}"{c}>{label}</a>'
    items=[('/#serier','Universer','universer'),('/tankerne-bag/','Tankerne bag','tankerne'),('/om/','Om','om')]
    nav=''.join(f'\n      <li>{a(h,l,k)}</li>' for h,l,k in items)
    drawer=''.join(f'\n  {a(h,l,k)}' for h,l,k in items)
    body=f'<body data-footer="{ctx}">' if ctx else '<body>'
    return f'''{body}

<header class="top">
  <div class="wrap">
    <a class="mark" href="{'#top' if cur=='universer' else '/'}"><span class="mark-name">Jon Bach</span><span class="mark-sub" data-brand="descriptor">Forfatter &amp; SystemTænker</span></a>
    <ul class="nav caps">{nav}
    </ul>
    <button class="burger" id="burger" aria-label="Åbn menu" aria-expanded="false" aria-controls="drawer"><span></span><span></span><span></span></button>
  </div>
</header>

<nav class="drawer" id="drawer" aria-label="Menu">{drawer}
</nav>
'''
FQ_DEFAULT='Ejer du motoren?'
FQ_TANKERNE='Hvem ejer egentlig de systemer, der former vores virkelighed?'
FQ_OM='Ejer du motoren?'
def footer(q=FQ_DEFAULT,note=''):
    # Ét fælles footerelement. Spørgsmålet i HTML er kontekstens statiske udgangspunkt (uden JS); setFooterQuestion() i footer.js skifter det.
    n=f'\n    <p class="f-note">{note}</p>' if note else ''
    return f'''
<footer id="kontakt">
  <div class="wrap">
    <p class="f-name">Jon Bach</p>
    <p class="f-line caps"><span>Forfatter &amp; SystemTænker</span><a href="mailto:jonbach2012@gmail.com">Kontakt</a><a href="https://www.linkedin.com/in/jonbach2012" rel="noopener">LinkedIn</a></p>
    <div class="f-sig" id="fsig"><p class="f-q" id="fq">{q}</p><a class="f-teb caps" href="https://theenginesbehind.com/" rel="noopener">THE ENGINES BEHIND ↗</a></div>{n}
  </div>
</footer>
'''
SCRIPTS_BASE='<script src="/assets/js/data.js"></script>\n<script src="/nav.js"></script>\n<script src="/footer.js"></script>\n'

# ---------- index ----------
idx_head=head('Jon Bach — Forfatter &amp; SystemTænker','https://jonbach.dk/')
idx_rest=header('universer')+'''
<main id="top">
  <section class="hero">
    <div class="wrap hero-copy">
      <h1><span>Det, vi skaber.</span><em>Det, der former os.</em></h1>
      <p class="hero-sub">Fortællinger, tænkning og eksperimenter om de systemer, der former vores liv.</p>
      <div class="entries" aria-label="Tre indgange">
        <a class="entry oplev" href="#oplev"><span class="e-n">01</span><span class="e-name">Oplev</span><span class="e-text">Fiktionen lader os opleve mekanismerne.</span><span class="e-act caps">Udforsk fortællingerne →</span></a>
        <a class="entry forsta" href="#u-non-fiktion"><span class="e-n">02</span><span class="e-name">Forstå</span><span class="e-text">Non-fiktionen lader os forstå dem.</span><span class="e-act caps">Udforsk tankerne →</span></a>
        <a class="entry eksp" href="https://theenginesbehind.com/" rel="noopener"><span class="e-n">03</span><span class="e-name">Eksperimentér</span><span class="e-text">TEB lader os eksperimentere med dem.</span><span class="e-act caps">Besøg laboratoriet ↗</span></a>
      </div>
      <p class="hero-link caps"><a href="/tankerne-bag/">Tankerne bag forfatterskabet →</a></p>
    </div>
  </section>

  <section id="serier">
    <div class="wrap">
      <div class="brandnav caps" id="brandnav" role="group" aria-label="Vis univers"></div>
      <div id="series"></div>
      @@SERIES_NOSCRIPT@@
    </div>
  </section>
</main>
'''+footer(FQ_DEFAULT,'Forsidemotiverne er koncepter og kan ændres inden udgivelse.')+'''
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-labelledby="lbtitle">
  <button class="x" id="lbx" aria-label="Luk">×</button>
  <button class="p" id="lbp" aria-label="Forrige bog">‹</button>
  <div class="lb-panel">
    <div class="lb-view" id="lbview">
      <p class="lb-head caps" id="lbcap"></p>
      <div class="lb-body">
        <button type="button" class="lb-cov" id="lbcov" aria-label="Vis forsiden i stort format" aria-pressed="false"><img id="lbimg" alt=""></button>
        <div class="lb-info">
          <h2 class="lb-title" id="lbtitle"></h2>
          <div class="lb-text" id="lbtext"></div>
          <p class="lb-brand caps" id="lbbrand"></p>
          <div class="lb-actions" id="lbactions"></div>
        </div>
      </div>
      <div id="lbmech"></div>
      <p class="lb-foot"><button type="button" class="lb-copy caps" id="lbcopy">Kopiér link</button></p>
    </div>
    <div class="lb-reading" id="lbread" hidden></div>
  </div>
  <button class="nx" id="lbn" aria-label="Næste bog">›</button>
</div>

'''+SCRIPTS_BASE+'<script src="/assets/js/catalog.js"></script>\n</body>\n</html>\n'
_ns=' '.join(f"{_html.escape(bd['name'])}: "+' · '.join(_html.escape(x['name']) for x in SERIES if x['brand']==bd['id'] and shown(x))+'.' for bd in BRANDS)
idx_rest=idx_rest.replace('@@SERIES_NOSCRIPT@@','<noscript><p class="caps" style="color:var(--muted);padding:2rem 0">Serierne kræver JavaScript. '+_ns+'</p></noscript>')
idx=idx_head+idx_rest
_write('index.html',idx)

# ---------- tankerne bag ----------
tb=head('Tankerne bag — Jon Bach','https://jonbach.dk/tankerne-bag/','Forskellige fortællinger. Samme nysgerrighed. Hvad sker der med os, når de systemer, vi selv har skabt, begynder at forme vores liv, relationer og valg?',False)+header('tankerne','tankerne')+'''
<main class="page" id="top">
  <section class="wrap tb-head">
    <h1><strong>Forskellige fortællinger.</strong><br><em>Samme nysgerrighed.</em></h1>
    <p class="page-lead">Hvad sker der med os, når de systemer, vi selv har skabt, begynder at forme vores liv, relationer og valg?</p>
  </section>

  <section class="wrap" aria-label="De tre indgange">
    <div class="gates">
      <div class="gate oplev">
        <p class="gate-name caps">Oplev<span> · Fiktion &amp; satire</span></p>
        <p class="gate-body">Fiktionen lader os opleve mekanismerne.</p>
        <a class="gate-act caps" href="/#oplev">Udforsk fortællingerne →</a>
      </div>
      <div class="gate forsta">
        <p class="gate-name caps">Forstå<span> · Non-fiktion</span></p>
        <p class="gate-body">Non-fiktionen lader os forstå dem.</p>
        <a class="gate-act caps" href="/#u-non-fiktion">Udforsk tankerne →</a>
      </div>
      <div class="gate eksp">
        <p class="gate-name caps">Eksperimentér<span> · THE ENGINES BEHIND</span></p>
        <p class="gate-body">TEB lader os eksperimentere med dem.</p>
        <a class="gate-act caps" href="https://theenginesbehind.com/" rel="noopener">Udforsk laboratoriet →</a>
      </div>
    </div>
    <p class="tb-bridge">Mine romaner undersøger, hvordan magt, afhængighed og teknologi mærkes i menneskers liv. Non-fiktionen går bag om fortællingerne. I THE ENGINES BEHIND undersøger jeg, hvordan mekanismerne kan afprøves, udfordres og måske ændres.</p>
  </section>

  <section class="wrap map-wrap" aria-labelledby="map-h">
    <h2 class="kicker caps" id="map-h">Forfatterskabet i overblik</h2>
    <div class="umap-cols" id="umap">
      <noscript><p class="caps" style="color:var(--muted)">Oversigten kræver JavaScript. <a href="/#serier">Gå til universerne →</a></p></noscript>
    </div>
  </section>
</main>
'''+footer(FQ_TANKERNE)+'\n'+SCRIPTS_BASE+'''<script>
/* Forfatterskabet i overblik: data fra SERIES (assets/js/data.js: name, tema, id). Grupper og rækkefølge herunder = visningsrækkefølge. */
(function(){
  const GROUPS=[
    {label:'Oplev', cls:'oplev', ids:['familien-kjaer','menneskearkitekten','de-ensomme','oliver','anders','how-the-fuck']},
    {label:'Forstå', cls:'forsta', ids:['the-choice-trilogy','the-engines-behind','paavirket']}
  ];
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  document.getElementById('umap').insertAdjacentHTML('afterbegin',GROUPS.map(g=>`<div class="ugrp ${g.cls}"><h3 class="ugrp-h caps">${g.label}</h3><ul>`+g.ids.map(id=>SERIES.find(x=>x.id===id)).filter(s=>s&&s.tema&&s.visible!==false).map(s=>`<li><a href="/#${esc(s.id)}"><span class="um-name caps">${esc(s.name)}</span><span class="um-tema">${esc(s.tema)}</span></a></li>`).join('')+`</ul></div>`).join(''));
})();
</script>
</body>
</html>
'''
os.makedirs(ROOT+'tankerne-bag',exist_ok=True)
_write('tankerne-bag/index.html',tb)

# ---------- om ----------
om=head('Om — Jon Bach','https://jonbach.dk/om/','Jon Bach — Forfatter & SystemTænker. Det, vi skaber. Det, der former os.',False)+header('om','om')+'''
<main class="page" id="top">
  <article class="wrap about">
    <div class="essay">
      <h1>Jon Bach</h1>
      <p class="about-role caps">Forfatter &amp; SystemTænker</p>
      <p class="about-lead">Det, vi skaber. Det, der former os.</p>
      <div class="prose">
        <p>Jeg ser systemer og sammenhænge, hvor andre ser relationer.</p>
        <p>Det fascinerer mig, hvordan de mekanismer, vi anvender til at forstå økonomi, organisationer og teknologi, også kan bruges til at forstå menneskelig adfærd, kærlighed, afhængighed og magt.</p>
        <p>Mennesker fortæller sig selv historier for at kunne leve med deres valg. Vi tror gerne, at vi er unikke, frie og rationelle. Jeg er optaget af, hvad der sker, når vi udfordrer de forestillinger.</p>
        <p>Jeg skriver om menneskelige relationer, som jeg ikke altid selv magter. Jeg bygger systemer, også når ingen har bedt om dem. Og jeg har en næsten urimelig tiltro til, at selv komplicerede menneskelige forhold kan sættes på formel. Det handler bare om at finde de rigtige variabler.</p>
        <p>Hvis jeg havde fuldstændig økonomisk frihed, ville jeg sandsynligvis gøre meget af det samme som nu: skrive bøger, researche, bygge systemer og undersøge, hvordan vi kan skabe et mere bæredygtigt samfund. Dog med lidt mere sol og lidt flere bjerge.</p>
        <p>Mit mål er ikke at fortælle mennesker, hvad de skal tænke. Det er at få dem til at tvivle på de historier, de fortæller sig selv – og undersøge, hvem der egentlig former deres virkelighed.</p>
      </div>
    </div>
  </article>
</main>
'''+footer(FQ_OM)+'\n'+SCRIPTS_BASE+'</body>\n</html>\n'
os.makedirs(ROOT+'om',exist_ok=True)
_write('om/index.html',om)
# ---------- data.js (genereres fra content/*.json) ----------
def _js(o): return json.dumps(o,ensure_ascii=False,separators=(',',':'))
_datajs=('/* GENERERET af tools/build-pages.py fra content/universes.json og content/books.json. Redigér ikke her; skema: docs/CONTENT-SCHEMA.md */\n'
 'const BRAND = '+_js(BRAND)+';\n\n'
 'const BRANDS = [\n'+',\n'.join('  '+_js(x) for x in BRANDS)+'\n];\n\n'
 'const SERIES = [\n'+',\n'.join('  '+_js(x) for x in SERIES)+'\n];\n\n'
 'const FOOTER = '+_js(FOOTER_D)+';\n')
_write('assets/js/data.js',_datajs)

# ---------- bogsider: universer/<univers>/<serie>/<bog>/index.html ----------
DL_DIRS={'satire':'satire/'}   # skal matche DL_DIRS i assets/js/catalog.js
def _lines(v): return [str(x).strip() for x in (v if isinstance(v,list) else [v] if v else []) if str(x or '').strip()]
_gen=set(); _urls=[]
for sr in SERIES:
    if not shown(sr): continue
    for bk in sr['books']:
        if not shown(bk) or not bk.get('cover'): continue
        path=bookpath(sr,bk); rel=path.strip('/')+'/index.html'; _gen.add(rel)
        hook=[] if bk.get('hookDraft') else _lines(bk.get('hook'))
        hook=hook or _lines(bk.get('text'))
        syn=[] if bk.get('synopsisDraft') else _lines(bk.get('synopsis'))
        desc=_html.escape(' '.join(hook) or sr.get('blurb') or DESC,quote=True)
        t=_html.escape(bk['title'],quote=True); url='https://jonbach.dk'+path
        alt=_html.escape(bk.get('alt') or bk['title'],quote=True)
        h=head(t+' — Jon Bach',url,desc,False,og=('https://jonbach.dk/assets/covers/'+bk['cover'],alt),htmlattr=' data-bog="'+bk['id']+'"')
        dl=bk.get('download'); dla=''
        if dl and sr['brand'] in DL_DIRS:
            dla='<p class="praxis-link caps"><a href="/downloads/'+DL_DIRS[sr['brand']]+_html.escape(dl['file'])+'" download>'+_html.escape(dl.get('label','Download'))+'</a> · '+_html.escape(dl.get('note',''))+'</p>'
        fb=('<noscript><article class="wrap about"><div class="essay"><p class="about-role caps">'+_html.escape(sr['name'])+'</p><h1>'+t+'</h1>'
            +''.join('<p class="about-lead">'+_html.escape(x)+'</p>' for x in hook)
            +'<div class="prose">'+''.join('<p>'+_html.escape(x)+'</p>' for x in syn)+'</div>'+dla
            +'<p class="praxis-link caps"><a href="/#'+sr['id']+'">Se serien</a></p></div></article></noscript>')
        page=h+idx_rest.replace('<main id="top">','<main id="top">\n'+fb,1)
        if not CHECK: os.makedirs(ROOT+os.path.dirname(rel),exist_ok=True)
        _write(rel,page)
        if not bk.get('hookDraft'): _urls.append(url)
_orph=[]
for d,_,fs in os.walk(ROOT+'universer'):
    for f in fs:
        r=os.path.relpath(os.path.join(d,f),ROOT).replace(os.sep,'/')
        if r not in _gen: _orph.append(r)
if _orph:
    print('ADVARSEL: sider uden indhold i content/*.json (slet manuelt): '+', '.join(_orph))
    if CHECK: _diff.extend('ORPHAN '+r for r in _orph)

# ---------- sitemap.xml ----------
_sm=['https://jonbach.dk/','https://jonbach.dk/tankerne-bag/','https://jonbach.dk/om/']+_urls
_write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+u+'</loc></url>\n' for u in _sm)+'</urlset>\n')
print('ok')

if CHECK:
    print('AFVIGER: '+', '.join(_diff) if _diff else 'OK: genererede sider er identiske med de committede')
    sys.exit(1 if _diff else 0)
