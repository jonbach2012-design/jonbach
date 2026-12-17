/* Forsiden: katalog (brand-navigation = filter, Modul A/B, bogdialog) */

const COVERS = '/assets/covers/';
const AUDIO = '/assets/audio/';
const DOWNLOADS = '/downloads/';
const DL_DIRS = {satire:'satire/'};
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
/* ── kontekstfooter: valgt univers > aktivt genrefilter > default. Aldrig scroll. ── */
const KLADDE = /[?&]kladde(?:[=&]|$)/.test(location.search);   /* ?kladde = vis foreløbige spørgsmål (gennemsyn) */
const ctx = { series:null };
const activeBrand = () => { const b = document.querySelector('#brandnav button[aria-pressed="true"]'); return b ? b.dataset.b : 'alle'; };
function footerQuestion(){
  if (ctx.series && FOOTER.series[ctx.series]) return FOOTER.series[ctx.series];
  const b = activeBrand();
  return (b !== 'alle' && FOOTER.brand[b]) || FOOTER.default;
}
const refreshFooter = () => setFooterQuestion(footerQuestion());

/* filter: valg af genre/Alle nulstiller et tidligere universvalg */
function setFilter(btn, keepSeries){
  document.querySelectorAll('#brandnav button').forEach(x => x.setAttribute('aria-pressed', x === btn));
  document.querySelectorAll('.brand').forEach(s => s.hidden = !(btn.dataset.b === 'alle' || s.dataset.brand === btn.dataset.b));
  if (!keepSeries) ctx.series = null;
  refreshFooter();
}
const allBtn = () => $('#brandnav button[data-b="alle"]');
$('#brandnav').addEventListener('click', e => { const btn = e.target.closest('button'); if(btn) setFilter(btn); });

/* direkte navigation:
   #oplev          = Alle + første fiktionsunivers (System Noir)
   #u-<brand>      = vælger det genrefilter (fx #u-non-fiktion = Forstå)
   #<serie-id>     = det univers (åbner sektionen selv om et filter skjuler den) og sætter universkontekst
   #serier         = kataloget; universkonteksten nulstilles */
function goToHash(){
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch(e){}
  if (!id) return;
  if (id === 'serier'){ ctx.series = null; refreshFooter(); return; }
  if (id === 'oplev'){ setFilter(allBtn()); const t = document.getElementById('u-' + BRANDS[0].id); t && t.scrollIntoView(); return; }
  const t = id !== 'top' ? document.getElementById(id) : null;
  if (!t || !t.closest('#series')) return;
  if (t.classList.contains('brand')){ const btn = $('#brandnav button[data-b="' + t.dataset.brand + '"]'); btn && setFilter(btn); }
  else { if (t.closest('.brand[hidden]')) setFilter(allBtn(), true); ctx.series = t.id; refreshFooter(); }
  t.scrollIntoView();
}
window.addEventListener('hashchange', goToHash);
goToHash();

/* bogdialog (én fælles komponent). Handlinger vises kun når bogen har reelt, godkendt indhold i feltet.
   Forsmag og synopsis åbner i samme dialog (læsevisning med »Tilbage«); positionen i dialogen huskes. */
const lb = $('#lb'); let cur = {s:null, list:[], i:0}, opener = null, reading = null, savedTop = 0;
const lines = v => (Array.isArray(v) ? v : v ? [v] : []).map(x => String(x ?? '').trim()).filter(Boolean);
const paras = v => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\n\s*\n/) : []).map(x => String(x ?? '').trim()).filter(Boolean);
const safeFile = f => typeof f === 'string' && /^[\w][\w .()-]*\.(mp3|m4a|ogg|wav)$/i.test(f.trim());
const safeDl = f => typeof f === 'string' && /^[\w][\w .()-]*\.pdf$/i.test(f.trim());
const safeHttps = u => typeof u === 'string' && /^https:\/\/[^\s"<>]+$/i.test(u.trim());
function stopAudio(){
  lb.querySelectorAll('audio').forEach(a => { a.pause(); a.removeAttribute('src'); a.load(); });
  const bx = $('#lbau'); if (bx) bx.hidden = true;
  const ab = $('#lbaubtn'); if (ab) ab.setAttribute('aria-expanded', 'false');
}
function leaveReading(silent){
  if (!reading) return;
  const kind = reading; reading = null;
  lb.classList.remove('reading'); $('#lbread').hidden = true; $('#lbview').hidden = false; $('#lbread').innerHTML = '';
  if (!silent){ lb.scrollTop = savedTop; const r = lb.querySelector('.lb-row[data-read="' + kind + '"]'); r && r.focus(); }
}
function enterReading(kind){
  const b = cur.list[cur.i];
  const body = kind === 'ex'
    ? `<div class="lb-ex" role="region" aria-label="Forsmag: uddrag fra ${esc(b.title)}">${paras(b.excerpt).map(t => `<p>${esc(t)}</p>`).join('')}</div>`
    : `<div class="lb-syn" role="region" aria-label="Synopsis: ${esc(b.title)}">${lines(b.synopsis).map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
  savedTop = lb.scrollTop; reading = kind;
  $('#lbread').innerHTML = `<button type="button" class="lb-back caps" id="lbback"><span aria-hidden="true">‹</span> Tilbage</button><h2 class="lb-read-h caps">${kind === 'ex' ? 'Forsmag' : 'Synopsis'} · ${esc(b.title)}</h2>${body}`;
  lb.classList.add('reading'); $('#lbview').hidden = true; $('#lbread').hidden = false; lb.scrollTop = 0; $('#lbback').focus();
}
function showLB(){
  stopAudio(); leaveReading(true); lb.classList.remove('zoomed'); $('#lbcov').setAttribute('aria-pressed', 'false');
  const b = cur.list[cur.i], s = SERIES.find(x => x.id === cur.s), br = brandOf(s.brand);
  lb.style.cssText = brandVars(br) + ';' + seriesVars(s);
  $('#lbimg').src = COVERS + b.cover; $('#lbimg').alt = b.alt || b.title || '';
  const bind = b.n ? (/^Del/i.test(s.range || '') ? 'Del ' : 'Bind ') + b.n : '';
  $('#lbcap').textContent = (s.name !== b.title ? [s.name, bind] : [br.name]).filter(Boolean).join(' · ');
  $('#lbtitle').textContent = b.title;
  const hk = (b.hookDraft && !KLADDE) ? [] : lines(b.hook), hook = hk.length ? hk : lines(b.text);
  $('#lbtext').innerHTML = hook.map(t => `<p>${esc(t)}</p>`).join('');
  $('#lbbrand').textContent = br.name;
  const cp = $('#lbcopy'); cp.textContent = 'Kopiér link'; cp.dataset.id = b.id || '';
  cp.hidden = !b.id;
  const syn = (b.synopsisDraft && !KLADDE) ? [] : lines(b.synopsis), ex = paras(b.excerpt), au = safeFile(b.audioUrl) && b.audioDuration ? String(b.audioDuration) : '';
  const row = (kind, label, sub) => `<button type="button" class="lb-row" data-read="${kind}"><span class="lb-row-t">${label}</span><span class="lb-row-s">${sub}</span><i aria-hidden="true">›</i></button>`;
  $('#lbactions').innerHTML =
    (ex.length ? row('ex', 'Læs en forsmag', 'Oplev sproget og stemningen.') : '') +
    (syn.length ? row('syn', 'Læs synopsis', 'Opdag fortællingen.') : '') +
    (au ? `<button type="button" class="lb-row" id="lbaubtn" aria-expanded="false" aria-controls="lbau"><span class="lb-row-t">Lyt til essay · ${esc(au)}</span><span class="lb-row-s">Reflektér over værket.</span><i aria-hidden="true">▶</i></button><div class="lb-audio" id="lbau" hidden><audio controls preload="none" data-src="${esc(AUDIO + b.audioUrl.trim())}"></audio></div>` : '');
  const dl = b.download && safeDl(b.download.file) && DL_DIRS[br.id] ? b.download : null;
  if (dl) $('#lbactions').insertAdjacentHTML('beforeend', `<a class="lb-row" href="${esc(DOWNLOADS + DL_DIRS[br.id] + dl.file.trim())}" download><span class="lb-row-t">${esc(dl.label || 'Download (PDF)')}</span><span class="lb-row-s">${esc(dl.note || '')}</span><i aria-hidden="true">↓</i></a>`);
  /* TEB-passagen står altid sidst. Spørgsmålet er bogens eget og vises først i dialogen (ikke på katalogkort). Foreløbige spørgsmål kun med ?kladde. */
  const mq = String(b.mechanismQuestion ?? '').trim(), showQ = mq && (!b.mechanismDraft || KLADDE);
  const head = br.id === 'satire' ? 'Mekanismen bag satiren' : br.kind === 'non-fiktion' ? 'Det centrale spørgsmål' : 'Mekanismen bag fortællingen';
  const href = safeHttps(b.tebUrl) ? b.tebUrl.trim() : FOOTER.tebUrl;
  const link = `<a class="lb-teb caps" href="${esc(href)}" rel="noopener">${esc(b.tebLabel || 'THE ENGINES BEHIND')} ↗</a>`;
  $('#lbmech').innerHTML = showQ
    ? `<section class="lb-mech" aria-labelledby="lbmh"><h3 class="lb-mech-h caps" id="lbmh">${esc(head)}</h3><p class="lb-mech-q">${esc(mq)}</p>${link}${b.mechanismDraft ? '<p class="lb-draft caps">Kladde — ikke godkendt til offentliggørelse</p>' : ''}</section>`
    : (safeHttps(b.tebUrl) ? `<section class="lb-mech">${link}</section>` : '');
  lb.scrollTop = 0;
  $('#lbp').hidden = cur.i === 0; $('#lbn').hidden = cur.i === cur.list.length - 1;
}
function openLB(btn){
  opener = btn; const s = SERIES.find(x => x.id === btn.dataset.s);
  cur = {s:s.id, list:s.books.filter(b => b.cover && shown(b)), i:0};
  cur.i = cur.list.indexOf(s.books[+btn.dataset.i]);
  lb.classList.add('open'); document.body.style.overflow = 'hidden'; setFooterVisible(false); showLB(); $('#lbx').focus();
}
function closeLB(){
  stopAudio(); leaveReading(true); lb.classList.remove('open', 'zoomed'); document.body.style.overflow = '';
  setFooterVisible(true); refreshFooter(); opener && opener.focus();
}
const step = d => { const n = cur.i + d; if(n >= 0 && n < cur.list.length){ cur.i = n; showLB(); } };
$('#series').addEventListener('click', e => { const b = e.target.closest('button.cover'); if(b) openLB(b); });
$('#lbx').addEventListener('click', closeLB);
$('#lbp').addEventListener('click', () => step(-1)); $('#lbn').addEventListener('click', () => step(1));
lb.addEventListener('click', e => {
  if (e.target === lb || e.target.classList.contains('lb-panel')){ closeLB(); return; }
  if (e.target.closest('#lbback')){ leaveReading(false); return; }
  const cov = e.target.closest('#lbcov');
  if (cov){ const z = lb.classList.toggle('zoomed'); cov.setAttribute('aria-pressed', z); return; }
  const rb = e.target.closest('.lb-row[data-read]'); if (rb){ enterReading(rb.dataset.read); return; }
  const cpb = e.target.closest('#lbcopy');
  if (cpb){ copyLink(cpb); return; }
  const ab = e.target.closest('#lbaubtn');
  if (ab){
    const box = $('#lbau'), a = box.querySelector('audio'), open = box.hidden;
    if (open){ box.hidden = false; ab.setAttribute('aria-expanded', 'true'); a.src = a.dataset.src; a.play().catch(() => {}); }
    else stopAudio();
  }
});
/* delingslink: permanent bog-URL /universer/<univers>/<serie>/<bog>/ (genereret side). Gamle /?bog=<bog-id> virker stadig. Ingen tracking. */
function bookLink(id){
  for (const s of SERIES) for (const b of s.books) if (b.id === id && s.slug && b.slug) { const u = new URL('/universer/' + s.brand + '/' + s.slug + '/' + b.slug + '/', location.origin); new URLSearchParams(location.search).forEach((v, k) => { if (k !== 'bog') u.searchParams.append(k, v); }); return u.toString(); }
  const u = new URL(location.href); u.hash = ''; u.searchParams.set('bog', id); return u.toString();
}
function copyLink(btn){
  const url = bookLink(btn.dataset.id), done = () => { btn.textContent = 'Link kopieret'; setTimeout(() => { if (btn.dataset.id === cur.list[cur.i]?.id) btn.textContent = 'Kopiér link'; }, 2200); };
  const fallback = () => { const t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch(e){} t.remove(); ok ? done() : (btn.textContent = url); btn.focus(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, fallback); else fallback();
}
function openFromQuery(){
  const id = new URLSearchParams(location.search).get('bog') || document.documentElement.dataset.bog; if (!id) return;
  let hit = null; SERIES.forEach(s => s.books.forEach((b, i) => { if (b.id === id) hit = {s, i, b}; }));
  if (!hit || !shown(hit.s) || !shown(hit.b) || !hit.b.cover) return;           /* ukendt id → almindeligt katalog */
  const sec = document.getElementById(hit.s.id); if (!sec) return;
  if (sec.closest('.brand[hidden]')) setFilter(allBtn(), true);
  ctx.series = hit.s.id; refreshFooter(); sec.scrollIntoView();
  const btn = sec.querySelector('button.cover[data-i="' + hit.i + '"]'); if (btn) openLB(btn);
}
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

openFromQuery();

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(x => { if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } }), {threshold:.08});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
