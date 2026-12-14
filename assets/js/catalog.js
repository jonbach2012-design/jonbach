/* Forsiden: katalog (brand-navigation = filter, Modul A/B, bogdialog) */

const COVERS = '/assets/covers/';
const AUDIO = '/assets/audio/';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shown = o => o.visible !== false;

/* ── brand ── */
const NEUTRAL = { id:'ovrige', name:'Øvrige', kind:'fiktion', identity:[], accent:'#DED9CA', accentText:'#DED9CA' };
const brandOf = id => BRANDS.find(b => b.id === id) || NEUTRAL;
const seriesVars = s => (s.accent || s.accentText) ? `${s.accent ? `--accent:${s.accent};` : ''}${(s.accentText || s.accent) ? `--accent-t:${s.accentText || s.accent};` : ''}` : '';
const brandVars = b => `--accent:${b.accent};--accent-t:${b.accentText}${b.accent2 ? `;--accent2:${b.accent2}` : ''}`;

/* ── StatusLabel: tre felter → én menneskelig linje ── */
const RANK = { manuscript:['ide','udvikling','udkast','faerdigt'], cover:['koncept','endelig'], release:['planlagt','udgivet'] };
const LABEL = {
  manuscript:{ ide:'Idé', udvikling:'Under udvikling', udkast:'Udkast', faerdigt:'Manuskript færdigt' },
  cover:{ koncept:['Forsidekoncept','Forsidekoncepter'], endelig:['Endelig forside','Endelige forsider'] },
  release:{ planlagt:'Planlagt udgivelse', udgivet:'Udgivet' }
};
function statusLabel(s, books){
  const out = {};
  for (const f in RANK){
    const ranks = books.map(b => (b.status && b.status[f]) || (s.status && s.status[f])).filter(Boolean).map(v => RANK[f].indexOf(v)).filter(i => i >= 0);
    if (ranks.length) out[f] = RANK[f][Math.min(...ranks)];
  }
  if (out.release === 'udgivet') return LABEL.release.udgivet;
  const plural = books.length > 1 ? 1 : 0;
  return [ out.release && LABEL.release[out.release], out.manuscript && LABEL.manuscript[out.manuscript], out.cover && LABEL.cover[out.cover][plural] ].filter(Boolean).join(' · ');
}

/* ── BookCard ── */
function BookCard(s, b, i, withDetail){
  const cap = b.theme || (!withDetail && b.text ? b.text[0] : '') || (b.wip ? 'Arbejdstitel' : '');
  const figcap = (b.n || cap) ? `<figcaption class="cap"><span class="n">${esc(b.n)}</span><span class="t">${esc(cap)}</span></figcaption>` : '';
  const ar = b.ratio ? ` style="aspect-ratio:${esc(b.ratio)}"` : '';
  if (b.cover){
    return `<figure class="book"><button class="cover"${ar} data-s="${esc(s.id)}" data-i="${i}" aria-label="Se forsiden til ${esc(b.title)} i stort format"><img src="${COVERS+esc(b.cover)}" alt="${esc(b.alt || b.title)}" loading="lazy" decoding="async"></button>${figcap}</figure>`;
  }
  const line = [s.name, b.n].filter(Boolean).join(' · ');
  return `<figure class="book"><div class="cover ph" role="img" aria-label="${esc(b.title)} — forsidekoncept følger"><div class="ph-in"><div class="ph-title">${esc(b.title)}</div><div class="ph-series">${esc(line)}</div><div class="ph-soon">Forside følger</div><div class="ph-by">Jon Bach</div></div></div>${figcap}</figure>`;
}

/* ── CollectionSection: Modul B ved 1 synlig bog, ellers Modul A ── */
function CollectionSection(s, books){
  const single = books.length === 1 && s.module !== 'A';
  const status = statusLabel(s, books);
  const tags = [ s.brand && brandOf(s.brand).kind === 'fiktion' ? 'Fiktion' : '', s.genre, s.range ].filter(Boolean);
  let shelf;
  if (single){
    const b = books[0], hasDetail = !!(b.text && b.text.length), showTitle = hasDetail && b.title && b.title !== s.name;
    shelf = `<div class="shelf single">${BookCard(s, b, s.books.indexOf(b), hasDetail)}${hasDetail ? `<div class="detail">${showTitle ? `<h4 class="d-title">${esc(b.title)}</h4>` : ''}${b.text && b.text.length ? `<div class="d-text">${b.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}</div>` : ''}</div>`;
  } else {
    shelf = `<div class="shelf">${books.map(b => BookCard(s, b, s.books.indexOf(b), false)).join('')}</div>`;
  }
  const shownName = s.display || s.name, ta = s.titleAccent, hasTA = ta && shownName.toLowerCase().endsWith(ta.toLowerCase()) && ta.length < shownName.length;
  const nameHTML = hasTA ? `${esc(shownName.slice(0, shownName.length - ta.length))}<span class="s-acc">${esc(shownName.slice(shownName.length - ta.length))}</span>` : esc(shownName);
  const face = ['grot','serif','sans'].includes(s.face) ? s.face : 'serif';
  const sv = seriesVars(s);
  return `
  <article class="series ${single ? 'mod-b' : 'mod-a'} reveal" id="${esc(s.id)}"${sv ? ` style="${esc(sv)}"` : ''}>
    <div class="s-head">
      ${tags.length ? `<div class="s-tags caps">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      <h3 class="s-name ${face}">${nameHTML}</h3>
      ${s.sub ? `<p class="s-sub">${esc(s.sub)}</p>` : ''}
      <div class="s-side">
        ${s.blurb ? `<p class="s-blurb">${esc(s.blurb).replace(/\.\s+/g, '.<br>')}</p>` : ''}
        ${s.progression ? `<ol class="s-prog">${s.progression.map(([t,q],k) => `<li><span class="n">${k+1}</span><span><b>${esc(t)}</b>${esc(q)}</span></li>`).join('')}</ol>` : ''}
        ${status ? `<p class="s-status caps">${esc(status)}</p>` : ''}
        ${s.link && s.link.url ? `<a class="s-link caps" href="${esc(s.link.url)}" rel="noopener">${esc(s.link.label || s.link.url)} →</a>` : ''}
      </div>
    </div>
    ${shelf}
  </article>`;
}

/* ── BrandHeader: kompakt — navn, identitetsord, evt. statement ── */
const BrandHeader = b => `
  <header class="brand-head">
    <h2 class="brand-name caps">${esc(b.name)}</h2>
    ${b.identity && b.identity.length ? `<p class="brand-id caps">${b.identity.map(esc).join(' · ')}</p>` : ''}
    ${b.statement ? `<p class="brand-statement">${esc(b.statement)}</p>` : ''}
  </header>`;

/* ── byg siden: synlige serier (≥1 synlig bog), sorteret efter brand og order ── */
const entries = SERIES
  .map((s, idx) => ({ s, idx, books:(s.books || []).filter(shown) }))
  .filter(e => shown(e.s) && e.books.length)
  .sort((a, b) => {
    const pos = e => { const i = BRANDS.indexOf(brandOf(e.s.brand)); return i < 0 ? BRANDS.length : i; };  /* ukendt brand sidst */
    return (pos(a) - pos(b)) || ((a.s.order ?? a.idx) - (b.s.order ?? b.idx));
  });
const groups = [];
entries.forEach(e => {
  const b = brandOf(e.s.brand);
  let g = groups.find(x => x.brand === b);
  if (!g){ g = { brand:b, items:[] }; groups.push(g); }
  g.items.push(e);
});
$('#series').innerHTML = groups.map(g => `
  <section class="brand" id="u-${esc(g.brand.id)}" data-brand="${esc(g.brand.id)}" style="${brandVars(g.brand)}" aria-label="${esc(g.brand.name)}">
    ${BrandHeader(g.brand)}
    ${g.items.map(e => CollectionSection(e.s, e.books)).join('')}
  </section>`).join('');

/* tint every second series — vekslen starter forfra under hver BrandHeader */
document.querySelectorAll('.brand').forEach(br => br.querySelectorAll('.series').forEach((a, k) => a.classList.toggle('alt', k % 2 === 1)));

/* ── BrandNavigation = filter: én mekanisme ── */
const navItems = [ { id:'alle', name:'Alle', count:entries.length, brand:{ accent:'#DED9CA', accentText:'#DED9CA' } } ]
  .concat(groups.map(g => ({ id:g.brand.id, name:g.brand.name, count:g.items.length, brand:g.brand })));
$('#brandnav').innerHTML = navItems.map((n,i) => `<button type="button" data-b="${esc(n.id)}" style="${brandVars(n.brand)}" aria-pressed="${i===0}">${esc(n.name)}<b>${n.count}</b></button>`).join('');
function setFilter(btn){
  document.querySelectorAll('#brandnav button').forEach(x => x.setAttribute('aria-pressed', x === btn));
  document.querySelectorAll('.brand').forEach(s => s.hidden = !(btn.dataset.b === 'alle' || s.dataset.brand === btn.dataset.b));
}
$('#brandnav').addEventListener('click', e => { const btn = e.target.closest('button'); if(btn) setFilter(btn); });

/* direkte navigation til et univers/en serie (#u-non-fiktion, #oliver …): nulstil filteret hvis målet er skjult, og scroll derhen */
function goToHash(){
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch(e){}
  const t = id && id !== 'serier' && id !== 'top' ? document.getElementById(id) : null;
  if(!t || !t.closest('#series')) return;
  if(t.closest('.brand[hidden]')) setFilter($('#brandnav button[data-b="alle"]'));
  t.scrollIntoView();
}
window.addEventListener('hashchange', goToHash);
goToHash();

/* lightbox = bogdialog. Handlinger (synopsis, lyd, TEB) vises kun når bogen har reelt indhold i feltet */
const lb = $('#lb'); let cur = {s:null, list:[], i:0}, opener = null;
const lines = v => (Array.isArray(v) ? v : v ? [v] : []).map(x => String(x ?? '').trim()).filter(Boolean);
const paras = v => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\n\s*\n/) : []).map(x => String(x ?? '').trim()).filter(Boolean);
const safeFile = f => typeof f === 'string' && /^[\w][\w .()-]*\.(mp3|m4a|ogg|wav)$/i.test(f.trim());
const safeHttps = u => typeof u === 'string' && /^https:\/\/[^\s"<>]+$/i.test(u.trim());
function stopAudio(){ lb.querySelectorAll('audio').forEach(a => { a.pause(); a.removeAttribute('src'); a.load(); }); }
function showLB(){
  stopAudio();
  const b = cur.list[cur.i], s = SERIES.find(x => x.id === cur.s);
  lb.style.cssText = brandVars(brandOf(s.brand)) + ';' + seriesVars(s);
  $('#lbimg').src = COVERS + b.cover; $('#lbimg').alt = b.alt || b.title || '';
  $('#lbcap').innerHTML = [ `<b>${esc(b.title)}</b>`, s.name !== b.title ? esc(s.name) : '', esc(b.n) ].filter(Boolean).join(' · ');
  const hook = lines(b.hook).length ? lines(b.hook) : lines(b.text);
  $('#lbtext').innerHTML = hook.map(t => `<p>${esc(t)}</p>`).join('');
  const mq = String(b.mechanismQuestion ?? '').trim(), mqHead = brandOf(s.brand).kind === 'non-fiktion' ? 'Det centrale spørgsmål' : 'Mekanismen bag fortællingen';
  const syn = lines(b.synopsis), ex = paras(b.excerpt), au = safeFile(b.audioUrl) && b.audioDuration ? String(b.audioDuration) : '', teb = safeHttps(b.tebUrl) ? b.tebUrl.trim() : '';
  $('#lbactions').innerHTML =
    (syn.length ? `<button type="button" class="lb-btn caps" id="lbsynbtn" aria-expanded="false" aria-controls="lbsyn" data-open="Læs synopsis" data-close="Skjul synopsis">Læs synopsis</button><div class="lb-syn" id="lbsyn" hidden>${syn.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : '') +
    (ex.length ? `<button type="button" class="lb-btn caps" id="lbexbtn" aria-expanded="false" aria-controls="lbex" data-open="Læs en forsmag" data-close="Skjul forsmag">Læs en forsmag</button><div class="lb-ex" id="lbex" role="region" aria-label="Forsmag: uddrag fra ${esc(b.title)}" hidden>${ex.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : '') +
    (au ? `<div class="lb-audio"><span class="caps">Lyt til essay · ${esc(au)}</span><audio controls preload="none" src="${esc(AUDIO + b.audioUrl.trim())}"></audio></div>` : '') +
    /* mekanismen: spørgsmål (+ evt. TEB-link i samme blok) kommer sidst, efter forsmag/synopsis/lyd. Uden spørgsmål står et evt. TEB-link alene. */
    (() => {
      const link = teb ? `<a class="lb-teb caps" href="${esc(teb)}" rel="noopener">${esc(b.tebLabel || 'Udforsk mekanismen på TEB')} →</a>` : '';
      return mq ? `<section class="lb-mech" aria-label="${esc(mqHead)}"><h3 class="lb-mech-h caps">${esc(mqHead)}</h3><p class="lb-mech-q">${esc(mq)}</p>${link}</section>` : link;
    })();
  lb.scrollTop = 0;
  $('#lbp').hidden = cur.i === 0; $('#lbn').hidden = cur.i === cur.list.length - 1;
}
function openLB(btn){
  opener = btn; const s = SERIES.find(x => x.id === btn.dataset.s);
  cur = {s:s.id, list:s.books.filter(b => b.cover && shown(b)), i:0};
  cur.i = cur.list.indexOf(s.books[+btn.dataset.i]);
  lb.classList.add('open'); document.body.style.overflow = 'hidden'; showLB(); $('#lbx').focus();
}
function closeLB(){ stopAudio(); lb.classList.remove('open'); document.body.style.overflow = ''; opener && opener.focus(); }
const step = d => { const n = cur.i + d; if(n >= 0 && n < cur.list.length){ cur.i = n; showLB(); } };
$('#series').addEventListener('click', e => { const b = e.target.closest('button.cover'); if(b) openLB(b); });
$('#lbx').addEventListener('click', closeLB);
$('#lbp').addEventListener('click', () => step(-1)); $('#lbn').addEventListener('click', () => step(1));
lb.addEventListener('click', e => {
  if(e.target === lb || e.target.classList.contains('lb-panel')){ closeLB(); return; }
  const sb = e.target.closest('.lb-btn[aria-controls]');
  if(sb){ const box = document.getElementById(sb.getAttribute('aria-controls')), open = box.hidden; box.hidden = !open; sb.setAttribute('aria-expanded', open); sb.textContent = open ? sb.dataset.close : sb.dataset.open; if(open && box.id === 'lbex') box.scrollIntoView({block:'start'}); }
});
document.addEventListener('keydown', e => {
  if(lb.classList.contains('open')){
    if(e.key==='Escape') closeLB();
    else if(e.key==='ArrowLeft' && !e.target.closest('audio')) step(-1);
    else if(e.key==='ArrowRight' && !e.target.closest('audio')) step(1);
    else if(e.key==='Tab'){   /* fokusfælde: Tab bliver i dialogen */
      const f = [...lb.querySelectorAll('button, a[href], audio[controls]')].filter(x => !x.hidden && !x.closest('[hidden]'));
      if(!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      else if(!lb.contains(document.activeElement)){ e.preventDefault(); first.focus(); }
    }
  }
  else if(e.key==='Escape') setMenu(false);
});

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(x => { if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }), {threshold:.08});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
