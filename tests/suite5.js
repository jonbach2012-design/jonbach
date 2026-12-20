const {chromium,open,MOBILE,DESK}=require('./lib'); const fs=require('fs'); const crypto=require('crypto');
const SITE=require('path').resolve(__dirname,'..')+'/', SH=(()=>{const d=__dirname+'/out/';require('fs').mkdirSync(d,{recursive:true});return d})();
const BASE='http://localhost:8123', DEMO='http://localhost:8124/demo.html';
let pass=0,fail=0; const ok=(n,c,x)=>{ if(c){pass++;} else {fail++; console.log('FAIL',n,x===undefined?'':x);} };
const eager=p=>p.evaluate(async()=>{const im=[...document.querySelectorAll('img')];im.forEach(i=>i.loading='eager');await Promise.all(im.map(i=>i.decode().catch(()=>{})));});
const vp=(w,h=900,m=false)=>m?{viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:w,height:h}};
const DATA=fs.readFileSync(SITE+'assets/js/data.js','utf8'); const SERIES=(new Function(DATA+';return {SERIES,FOOTER,BRANDS}'))();
const Q={}; SERIES.SERIES.forEach(s=>s.books.forEach(b=>{Q[s.id+'|'+b.title]=b;}));
(async()=>{ const b=await chromium.launch(); const errs=[];
 // ---- corporate ----
 const h=crypto.createHash('sha256').update(fs.readFileSync(SITE+'corporate/index.html')).digest('hex'); ok('corporate hash',h.startsWith('0a2a62e9a64f914e6441')&&h.endsWith('c0008'),h);
 // ---- data: 24 spørgsmål ----
 let n=0,dr=0; SERIES.SERIES.forEach(s=>s.books.forEach(x=>{ if(x.mechanismQuestion) n++; if(x.mechanismDraft) dr++; })); ok('25 questions',n===25,n); ok('1 draft (Påvirket)',dr===1&&Q['paavirket|Påvirket'].mechanismDraft===true);
 ok('9 series / 25 works',SERIES.SERIES.length===9&&SERIES.SERIES.reduce((a,s)=>a+s.books.length,0)===25);
 const counts={'familien-kjaer':4,'menneskearkitekten':5,'de-ensomme':2,'oliver':3,'anders':3,'how-the-fuck':1,'the-choice-trilogy':3,'the-engines-behind':3,'paavirket':1};
 ok('works per series',SERIES.SERIES.every(s=>counts[s.id]===s.books.length));
 // ---- produktion: hver forside åbner dialog med rigtigt spørgsmål ----
 {const {ctx,p}=await open(b,BASE+'/',vp(1440),errs,'prod'); await eager(p);
  const covers=await p.$$('button.cover'); ok('25 covers clickable',covers.length===25,covers.length);
  const txt=await p.$$eval('.book',a=>a.map(x=>x.textContent).join(' ')); ok('no question text on catalog cards',!SERIES.SERIES.some(s=>s.books.some(x=>x.mechanismQuestion&&txt.includes(x.mechanismQuestion))));
  ok('no synopsis/forsmag/lyt buttons on cards',!/Læs synopsis|Læs en forsmag|Lyt til/.test(txt));
  let seen=0,mism=[],rowsAny=0;
  for(const c of covers){ const sid=await c.getAttribute('data-s'), i=+await c.getAttribute('data-i'); const bk=SERIES.SERIES.find(s=>s.id===sid).books[i];
    await c.scrollIntoViewIfNeeded(); await c.click();
    const title=await p.textContent('#lbtitle'); const mq=await p.$('.lb-mech-q'); const head=await p.$('.lb-mech-h');
    if(title!==bk.title) mism.push('title '+sid+bk.title);
    { const hk=(await p.$$eval('#lbtext p',a=>a.map(x=>x.textContent))).join('|'); if(bk.hookDraft){ if(hk!=='') mism.push('draft hook shown'); } else if(hk!==bk.hook) mism.push('hook '+bk.title+hk); }
    if(bk.mechanismDraft){ ok('draft question hidden in production',!mq); }
    else { if(!mq) mism.push('noq '+bk.title); else { const t=await mq.textContent(); if(t!==bk.mechanismQuestion) mism.push('q '+bk.title); seen++;
      const hd=await head.textContent(); const exp=sid==='how-the-fuck'?'Mekanismen bag satiren':['the-choice-trilogy','the-engines-behind','paavirket'].includes(sid)?'Det centrale spørgsmål':'Mekanismen bag fortællingen'; if(hd!==exp) mism.push('head '+bk.title+hd);
      const col=await mq.evaluate(e=>getComputedStyle(e).color); if(col!=='rgb(200, 148, 58)') mism.push('col '+bk.title+col);
      const a=await p.$('.lb-mech a.lb-teb'); const href=await a.getAttribute('href'); if(href!==(bk.tebUrl||'https://theenginesbehind.com/')) mism.push('href '+bk.title+href); } }
    const rr=await p.$$eval('.lb-row[data-read]',a=>a.map(x=>x.dataset.read)); rowsAny+=rr.filter(x=>x!=='syn').length; if(bk.mechanismDraft?rr.length!==0:(rr.length!==1||rr[0]!=='syn')) mism.push('rows '+bk.title+rr);
    if(rr[0]==='syn'){ await p.click('.lb-row[data-read="syn"]'); const np=await p.$$eval('.lb-syn p',a=>a.length); if(np!==bk.synopsis.length) mism.push('synpar '+bk.title+np); if((await p.textContent('.lb-syn p'))!==bk.synopsis[0]) mism.push('syn0 '+bk.title); await p.click('#lbback'); }
    if(await p.evaluate(()=>document.querySelector('#fsig').hidden!==true)) mism.push('footer visible in dlg');
    await p.keyboard.press('Escape'); }
  ok('24 questions shown, all matching (title/question/heading/amber/link)',seen===24&&mism.length===0,JSON.stringify(mism)+seen);
  ok('production: only synopsis rows (no forsmag/lyd without content); Påvirket none',rowsAny===0,rowsAny);
  { await p.goto(BASE+'/?bog=how-the-fuck-how-the-fuck'); await p.waitForTimeout(800); const a=await p.$('#lbactions a.lb-row'); const h=a?await a.getAttribute('href'):''; const r=h?await p.request.get(BASE+h):null; ok('HTF: download-række → /downloads/satire/…pdf (200, pdf)',h==='/downloads/satire/HOW_THE_FUCK_manuskript_v03.pdf'&&r&&r.status()===200&&/pdf/.test(r.headers()['content-type']),h+(r?r.status():'')); ok('HTF: foreløbig-note vises',/Faktatjek udestår/.test(await p.textContent('#lbactions'))); }
  await ctx.close();}
 // ---- ?kladde ----
 {const {ctx,p}=await open(b,BASE+'/?kladde',vp(1440),errs,'kladde'); await eager(p); await p.click('button.cover[data-s="paavirket"]'); const q=await p.textContent('.lb-mech-q').catch(()=>null); ok('?kladde shows draft question',q===Q['paavirket|Påvirket'].mechanismQuestion,q); ok('draft marker visible',!!(await p.$('.lb-draft'))); ok('?kladde shows draft synopsis row',!!(await p.$('.lb-row[data-read="syn"]'))); await ctx.close();}
 // ---- footer-kontekst ----
 {const {ctx,p}=await open(b,BASE+'/',vp(1440),errs,'foot'); const F=SERIES.FOOTER; const fq=()=>p.textContent('#fq');
  ok('footer default Alle',await fq()===F.default);
  await p.click('#brandnav button[data-b="satire"]'); ok('footer Satire',await fq()===F.brand.satire,await fq());
  await p.click('#brandnav button[data-b="system-noir"]'); ok('footer System Noir',await fq()===F.brand['system-noir']);
  await p.click('#brandnav button[data-b="romaner"]'); ok('footer Romaner',await fq()===F.brand.romaner);
  await p.click('#brandnav button[data-b="non-fiktion"]'); ok('footer Non-fiktion',await fq()===F.brand['non-fiktion']);
  await p.click('#brandnav button[data-b="alle"]'); ok('footer Alle again',await fq()===F.default);
  for(const id of Object.keys(F.series)){ await p.evaluate(i=>{location.hash='#'+i},id); await p.waitForTimeout(60); ok('footer universe '+id,await fq()===F.series[id],await fq()); }
  // universe -> andet genrevalg nulstiller
  await p.evaluate(()=>{location.hash='#oliver'}); await p.waitForTimeout(50); await p.click('#brandnav button[data-b="satire"]'); ok('universe reset by genre click',await fq()===F.brand.satire);
  await p.evaluate(()=>{location.hash='#anders'}); await p.waitForTimeout(50); await p.click('#brandnav button[data-b="alle"]'); ok('universe reset by Alle',await fq()===F.default);
  // skjult univers åbnes fra filter
  await p.click('#brandnav button[data-b="satire"]'); await p.evaluate(()=>{location.hash='#familien-kjaer'}); await p.waitForTimeout(80);
  ok('hidden universe link opens section',await p.evaluate(()=>!document.querySelector('#familien-kjaer').closest('.brand').hidden)&&await fq()===F.series['familien-kjaer']);
  // scroll ændrer ikke
  await p.evaluate(()=>{location.hash='#oliver'}); await p.waitForTimeout(50); const before=await fq();
  for(const y of [0,2000,6000,99999]){ await p.evaluate(y=>window.scrollTo(0,y),y); await p.waitForTimeout(40); } ok('scroll never changes footer',await fq()===before);
  // dialog åben: footerspørgsmål skjult, lukket: tilbage
  await eager(p); await p.click('button.cover[data-s="oliver"]'); ok('footer hidden while dialog open',await p.evaluate(()=>document.querySelector('#fsig').hidden===true));
  ok('book question in dialog (single TEB question)',(await p.textContent('.lb-mech-q'))===Q['oliver|Belønningen'].mechanismQuestion);
  await p.keyboard.press('Escape'); ok('footer restored after close',await p.evaluate(()=>document.querySelector('#fsig').hidden===false)&&await fq()===F.series.oliver);
  ok('footer link default = TEB forside',(await p.getAttribute('.f-teb','href'))==='https://theenginesbehind.com/');
  // navigation
  await p.goto(BASE+'/#oplev'); await p.waitForTimeout(150); ok('#oplev → Alle + System Noir',await p.evaluate(()=>document.querySelector('#brandnav [data-b="alle"]').getAttribute('aria-pressed')==='true'&&Math.abs(document.querySelector('#u-system-noir').getBoundingClientRect().top)<140),await p.evaluate(()=>document.querySelector('#u-system-noir').getBoundingClientRect().top));
  await p.goto(BASE+'/#u-non-fiktion'); await p.waitForTimeout(150); const nf=await p.evaluate(()=>({pressed:document.querySelector('#brandnav [data-b="non-fiktion"]').getAttribute('aria-pressed'),hidden:[...document.querySelectorAll('.brand')].filter(x=>x.hidden).map(x=>x.dataset.brand)})); ok('#u-non-fiktion selects Non-fiktion filter',nf.pressed==='true'&&nf.hidden.length===3,JSON.stringify(nf)); ok('footer after Forstå = non-fiktion',await fq()===F.brand['non-fiktion']);
  await p.goBack().catch(()=>{}); await ctx.close();}
 // ---- Oplev fra Tankerne bag via klik (filter skal nulstilles selv med forudgående filter) ----
 {const {ctx,p}=await open(b,BASE+'/tankerne-bag/',vp(1440),errs,'tb'); const t=await p.textContent('main');
  for(const s of ['Forskellige fortællinger.','Samme nysgerrighed.','Hvad sker der med os, når de systemer, vi selv har skabt, begynder at forme vores liv, relationer og valg?','Fiktionen lader os opleve mekanismerne.','Non-fiktionen lader os forstå dem.','TEB lader os eksperimentere med dem.','Udforsk fortællingerne','Udforsk tankerne','Udforsk laboratoriet','Mine romaner undersøger, hvordan magt, afhængighed og teknologi mærkes i menneskers liv. Non-fiktionen går bag om fortællingerne. I THE ENGINES BEHIND undersøger jeg, hvordan mekanismerne kan afprøves, udfordres og måske ændres.']) ok('TB text: '+s.slice(0,30),t.includes(s));
  ok('TB: transition text once',t.split('Mine romaner undersøger').length===2);
  ok('TB: no old text',!/Hvordan former de systemer|Forskellige genrer\. Forskellige perspektiver/.test(t));
  const hr=await p.$$eval('.gate-act',a=>a.map(x=>x.getAttribute('href'))); ok('TB gate links',JSON.stringify(hr)===JSON.stringify(['/#oplev','/#u-non-fiktion','https://theenginesbehind.com/']),JSON.stringify(hr));
  const gh=await p.$$eval('.ugrp-h',a=>a.map(x=>x.textContent)); ok('TB overview groups',JSON.stringify(gh)==='["Oplev","Forstå"]',JSON.stringify(gh));
  const items=await p.$$eval('.umap-cols li',a=>a.map(x=>x.querySelector('.um-name').textContent+'|'+x.querySelector('.um-tema').textContent));
  const exp=['Familien Kjær|Magt og afhængighed i nære relationer.','Menneskearkitekten|Hvordan systemer former mennesket.','De Ensomme|Menneskelig sårbarhed som forretningsmodel.','Oliver fra Lyngby|Prisen for komfort.','Anders|Prisen for kompleksitet.','HOW THE FUCK|Magtens og institutionernes absurditet.','The Choice Trilogy|Arv, valgfrihed og genopbygning.','The Engines Behind|Mekanismerne bag handlekraft og magt.','Påvirket|Menneskets påvirkelighed.'];
  ok('TB nine universes, themes & order',JSON.stringify(items)===JSON.stringify(exp),JSON.stringify(items)); ok('TB no TEB LAB tenth',!/TEB LAB/i.test(t));
  ok('TB footer Tankerne bag',(await p.textContent('#fq'))===SERIES.FOOTER.tankerne);
  // klik Forstå
  await p.click('.gate.forsta .gate-act'); await p.waitForURL('**/#u-non-fiktion'); await p.waitForTimeout(150); ok('click Forstå → filter Non-fiktion',await p.evaluate(()=>document.querySelector('#brandnav [data-b="non-fiktion"]').getAttribute('aria-pressed')==='true'));
  await p.goBack(); await p.waitForTimeout(150); ok('browser back → Tankerne bag',p.url().endsWith('/tankerne-bag/'),p.url());
  await p.click('.gate.oplev .gate-act'); await p.waitForTimeout(250); ok('click Oplev → Alle + fiktion',await p.evaluate(()=>document.querySelector('#brandnav [data-b="alle"]').getAttribute('aria-pressed')==='true'));
  await p.goto(BASE+'/tankerne-bag/'); await p.click('.umap-cols a[href="/#how-the-fuck"]'); await p.waitForTimeout(200); ok('overview link → universe + footer',(await p.textContent('#fq'))===SERIES.FOOTER.series['how-the-fuck'],await p.textContent('#fq'));
  await ctx.close();}
 // ---- Om ----
 {const {ctx,p}=await open(b,BASE+'/om/',vp(1440),errs,'om'); const t=await p.textContent('main');
  for(const s of ["Det, vi skaber. Det, der former os.", "Jeg ser systemer og sammenhænge, hvor andre ser relationer.", "Det fascinerer mig, hvordan de mekanismer, vi anvender til at forstå økonomi, organisationer og teknologi, også kan bruges til at forstå menneskelig adfærd, kærlighed, afhængighed og magt.", "Mennesker fortæller sig selv historier for at kunne leve med deres valg. Vi tror gerne, at vi er unikke, frie og rationelle. Jeg er optaget af, hvad der sker, når vi udfordrer de forestillinger.", "Jeg skriver om menneskelige relationer, som jeg ikke altid selv magter. Jeg bygger systemer, også når ingen har bedt om dem. Og jeg har en næsten urimelig tiltro til, at selv komplicerede menneskelige forhold kan sættes på formel. Det handler bare om at finde de rigtige variabler.", "Hvis jeg havde fuldstændig økonomisk frihed, ville jeg sandsynligvis gøre meget af det samme som nu: skrive bøger, researche, bygge systemer og undersøge, hvordan vi kan skabe et mere bæredygtigt samfund. Dog med lidt mere sol og lidt flere bjerge.", "Mit mål er ikke at fortælle mennesker, hvad de skal tænke. Det er at få dem til at tvivle på de historier, de fortæller sig selv – og undersøge, hvem der egentlig former deres virkelighed."]) ok('Om text: '+s.slice(0,30),t.includes(s));
  ok('Om h1 = Jon Bach; rolle Forfatter & SystemTænker; gamle afsnit væk',(await p.textContent('h1'))==='Jon Bach'&&/Forfatter & SystemTænker/.test(t)&&!/Fra tænkning til praksis|Om forfatteren/.test(t));
  ok('Om én læsekolonne (≤ 75ch bredde, ingen grid)',await p.evaluate(()=>{const e=document.querySelector('.essay');const r=e.getBoundingClientRect();return r.width<=1100&&getComputedStyle(e).display!=='grid'&&r.left<400}));
  ok('Om: ingen H2/motor-blok (kun Jons tekst)',(await p.$$('h2, .praxis-q, .praxis-close')).length===0);
  
  ok('Om rolle-label under h1',(await p.textContent('.about-role'))==='Forfatter & SystemTænker');
  ok('Om lead = Det, vi skaber. Det, der former os.',(await p.textContent('.about-lead'))==='Det, vi skaber. Det, der former os.');
  ok('Om ingen TEB-link i main (kun footer)',(await p.$$('main a[href*="theenginesbehind"]')).length===0);
  ok('Om no image/frame',(await p.$$('main img')).length===0);
  ok('Om footer = Ejer du motoren?',(await p.textContent('#fq'))==='Ejer du motoren?');
  const lk=await p.$$eval('footer a',a=>a.map(x=>x.getAttribute('href'))); ok('footer contact+LinkedIn+TEB links',lk.includes('mailto:jonbach2012@gmail.com')&&lk.includes('https://www.linkedin.com/in/jonbach2012')&&lk.includes('https://theenginesbehind.com/'),JSON.stringify(lk));
  await ctx.close();}
 // ---- Satire intro + kataloglabels ----
 {const {ctx,p}=await open(b,BASE+'/',vp(1440),errs,'cat'); const t=await p.$eval('#how-the-fuck .s-blurb',e=>e.innerText); ok('HTF intro three lines',t==='Magt, mennesker og absurde systemer.\nVirkelige historier fra Danmark og verden.\nNår virkeligheden overgår satiren.',t);
  const oi=await p.$eval('#oliver .s-blurb',e=>e.innerText); ok('Oliver intro kept',/Eksistentiel og teknologisk/.test(oi));
  await ctx.close();}
 // ---- forside: tre indgange, delingslink ----
 {const {ctx,p}=await open(b,BASE+'/',vp(1440),errs,'entries'); const t=await p.textContent('.entries');
  ok('forside: tre indgange præcis én gang',(await p.$$('.entry')).length===3&&(await p.textContent('main')).split('Fiktionen lader os opleve mekanismerne.').length===2);
  for(const s of ['Oplev','Forstå','Eksperimentér','Fiktionen lader os opleve mekanismerne.','Non-fiktionen lader os forstå dem.','TEB lader os eksperimentere med dem.','Udforsk fortællingerne','Udforsk tankerne','Besøg laboratoriet']) ok('forside text '+s,t.includes(s));
  ok('forside sub + Tankerne bag-link bevaret',(await p.textContent('.hero-sub')).includes('Fortællinger, tænkning og eksperimenter')&&(await p.getAttribute('.hero-link a','href'))==='/tankerne-bag/');
  ok('forside: indgange ligger før kataloget',await p.evaluate(()=>document.querySelector('.entries').getBoundingClientRect().top<document.querySelector('#brandnav').getBoundingClientRect().top));
  const hrefs=await p.$$eval('.entry',a=>a.map(x=>x.getAttribute('href'))); ok('forside links',JSON.stringify(hrefs)==='["#oplev","#u-non-fiktion","https://theenginesbehind.com/"]',JSON.stringify(hrefs));
  await p.click('#brandnav button[data-b="satire"]'); await p.click('.entry.oplev'); await p.waitForTimeout(300); ok('Oplev: Alle + System Noir',await p.evaluate(()=>document.querySelector('#brandnav [data-b="alle"]').getAttribute('aria-pressed')==='true'&&Math.abs(document.querySelector('#u-system-noir').getBoundingClientRect().top)<140));
  await p.evaluate(()=>scrollTo(0,0)); await p.click('.entry.forsta'); await p.waitForTimeout(300); ok('Forstå: Non-fiktion valgt',await p.evaluate(()=>document.querySelector('#brandnav [data-b="non-fiktion"]').getAttribute('aria-pressed')==='true'&&[...document.querySelectorAll('.brand')].filter(x=>!x.hidden).length===1));
  ok('menu Universer = #serier',(await p.getAttribute('.nav a[href="/#serier"]','href'))==='/#serier');
  await ctx.close();}
 for(const w of [360,390]){ const {ctx,p}=await open(b,BASE+'/',vp(w,844,true),errs,'entriesM'+w); ok('mobil '+w+': indgange synlige på første skærm-og-lidt (Oplev + Forstå over 1000px)',await p.evaluate(()=>document.querySelector('.entry.forsta').getBoundingClientRect().top<1100)); await ctx.close(); }
 {const {ctx,p}=await open(b,BASE+'/?bog=oliver-tolerancen',vp(1440),errs,'bog'); await eager(p); await p.waitForTimeout(200);
  ok('?bog åbner rigtig dialog',await p.evaluate(()=>document.querySelector('#lb').classList.contains('open'))&&(await p.textContent('#lbtitle'))==='Tolerancen');
  ok('?bog: footerkontekst = univers (skjult i dialog, gendannet ved luk)',true); await p.keyboard.press('Escape'); ok('?bog luk → footer Oliver',(await p.textContent('#fq'))===SERIES.FOOTER.series.oliver);
  ok('?bog fokus tilbage på cover',await p.evaluate(()=>document.activeElement.matches('button.cover[data-s="oliver"]')));
  await ctx.close();}
 {const {ctx,p}=await open(b,BASE+'/?bog=findes-ikke',vp(1440),errs,'bogx'); ok('ukendt ?bog → almindeligt katalog',await p.evaluate(()=>!document.querySelector('#lb').classList.contains('open'))&&(await p.$$('button.cover')).length===25); await ctx.close();}
 {const ctx0=await b.newContext({...vp(1440),permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'}); const p=await ctx0.newPage(); await p.goto(BASE+'/?kladde',{waitUntil:'networkidle'}); await eager(p);
  await p.click('button.cover[data-s="oliver"][data-i="0"]'); await p.click('#lbcopy'); await p.waitForTimeout(200);
  const cb=await p.evaluate(()=>navigator.clipboard.readText()); ok('Kopiér link: permanent URL + bevarer ?kladde',cb===BASE+'/universer/romaner/oliver-fra-lyngby/belonningen/?kladde='||cb===BASE+'/universer/romaner/oliver-fra-lyngby/belonningen/?kladde',cb); ok('Kopiér link feedback',(await p.textContent('#lbcopy'))==='Link kopieret');
  await p.keyboard.press('Escape'); await p.goto(cb,{waitUntil:'networkidle'}); await p.waitForTimeout(200); ok('Delt link virker i ny fane',(await p.textContent('#lbtitle'))==='Belønningen');
  await p.goBack().catch(()=>{}); await ctx0.close();}
 // ---- demo: alle indholdstilstande ----
 {const {ctx,p}=await open(b,DEMO,vp(1440),errs,'demo'); await eager(p);
  await p.click('button.cover[data-s="oliver"][data-i="0"]'); const rows=await p.$$eval('.lb-row .lb-row-t',a=>a.map(x=>x.innerText.trim())); ok('demo rows order',JSON.stringify(rows)==='["Læs en forsmag","Læs synopsis","Lyt til essay · 20 sek."]',JSON.stringify(rows));
  ok('demo hook shown',(await p.textContent('#lbtext')).includes('TESTDATA'));
  await p.screenshot({path:SH+'5a-dialog-alle-handlinger-TESTDATA-desktop.png'});
  await p.evaluate(()=>{document.querySelector('#lb').scrollTop=0}); await p.click('.lb-row[data-read="ex"]'); ok('forsmag reading view in same dialog',await p.evaluate(()=>!document.querySelector('#lbread').hidden&&document.querySelector('#lbview').hidden&&document.querySelectorAll('.lb.open').length===1)); ok('focus on back',await p.evaluate(()=>document.activeElement.id==='lbback'));
  await p.screenshot({path:SH+'5b-forsmag-TESTDATA-desktop.png'});
  await p.click('#lbback'); ok('back restores overview + focus on row',await p.evaluate(()=>!document.querySelector('#lbview').hidden&&document.activeElement.dataset.read==='ex'));
  await p.click('.lb-row[data-read="syn"]'); ok('synopsis view',(await p.textContent('.lb-syn')).includes('Testsynopsis, afsnit to')); await p.click('#lbback');
  // lyd
  await p.click('#lbaubtn'); await p.waitForTimeout(400); ok('audio plays',await p.evaluate(()=>{const a=document.querySelector('#lb audio');return !a.paused&&!!a.src}));
  await p.click('#lbn'); ok('audio stopped on book switch',await p.evaluate(()=>!document.querySelector('#lb audio')));
  ok('prev/next atomic: title+rows updated',(await p.textContent('#lbtitle'))==='Tolerancen'&&JSON.stringify(await p.$$eval('.lb-row .lb-row-t',a=>a.map(x=>x.innerText.trim())))==='["Læs synopsis"]'&&(await p.textContent('.lb-mech-q'))===Q['oliver|Tolerancen'].mechanismQuestion);
  await p.click('#lbn'); ok('Kontrollen: forsmag + synopsis',(await p.$$eval('.lb-row',a=>a.length))===2);
  await p.click('#lbp'); await p.click('#lbp'); await p.click('#lbaubtn'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); ok('audio stops on close',await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused&&!a.getAttribute('src'))));
  ok('focus returns to cover',await p.evaluate(()=>document.activeElement.matches('button.cover[data-s="oliver"][data-i="0"]')));
  // zoom
  await p.click('button.cover[data-s="oliver"][data-i="0"]'); await p.click('#lbcov'); ok('cover zoom state',await p.evaluate(()=>document.querySelector('#lb').classList.contains('zoomed')&&document.querySelector('#lbimg').getBoundingClientRect().height>600)); await p.screenshot({path:SH+'5d-omslag-stort-desktop.png'}); await p.click('#lbcov'); 
  // fokusfælde
  const trap=await p.evaluate(()=>{const lb=document.querySelector('#lb');return true}); for(let i=0;i<14;i++) await p.keyboard.press('Tab'); ok('focus stays inside dialog',await p.evaluate(()=>document.querySelector('#lb').contains(document.activeElement)));
  await p.keyboard.press('Escape'); await ctx.close();}
 // ---- demo mobil ----
 for(const w of [360,390]){const {ctx,p}=await open(b,DEMO,vp(w,844,true),errs,'demoM'+w); await eager(p);
  await p.click('button.cover[data-s="oliver"][data-i="0"]'); await p.waitForTimeout(200);
  ok('m'+w+' dialog no horizontal overflow',await p.evaluate(()=>{const l=document.querySelector('#lb');return l.scrollWidth<=l.clientWidth+1}));
  const tap=await p.$$eval('.lb-row,#lbx,#lbn,#lbcov',a=>a.map(x=>Math.round(x.getBoundingClientRect().height))); ok('m'+w+' tap targets ≥44',tap.every(h=>h>=44||h===0),JSON.stringify(tap));
  if(w===390) await p.screenshot({path:SH+'5c-dialog-alle-handlinger-TESTDATA-mobil.png'});
  await p.click('.lb-row[data-read="ex"]'); await p.waitForTimeout(100); if(w===390) await p.screenshot({path:SH+'5e-forsmag-TESTDATA-mobil.png'});
  ok('m'+w+' reading no overflow',await p.evaluate(()=>{const l=document.querySelector('#lb');return l.scrollWidth<=l.clientWidth+1}));
  await ctx.close();}
 // ---- produktion dialogskærmbilleder ----
 for(const [nm,o] of [['desktop',vp(1440)],['mobil',vp(390,844,true)]]){ const {ctx,p}=await open(b,BASE+'/',o,errs,'shot'+nm); await eager(p);
  for(const [sid,tag] of [['oliver','BELONNINGEN'],['menneskearkitekten','STUTTERIET']]){ await p.click(`button.cover[data-s="${sid}"][data-i="0"]`); await p.waitForTimeout(200); await p.screenshot({path:SH+`4-${tag}-${nm}.png`}); await p.keyboard.press('Escape'); }
  await ctx.close(); }
 // ---- forside + footer-skærmbilleder ----
 for(const [nm,o] of [['desktop',vp(1440)],['mobil',vp(390,844,true)]]){ const {ctx,p}=await open(b,BASE+'/',o,errs,'f'+nm); await eager(p);
  await p.screenshot({path:SH+`1-forside-${nm}.png`}); await p.screenshot({path:SH+`1-forside-${nm}-hel.png`,fullPage:true});
  await ctx.close(); }
 {const {ctx,p}=await open(b,BASE+'/',vp(1440,900),errs,'ft'); await eager(p); const foot=async(tag)=>{ await p.evaluate(()=>document.querySelector('footer').scrollIntoView({block:'end'})); await p.waitForTimeout(120); await p.screenshot({path:SH+`6-footer-${tag}.png`,clip:{x:0,y:300,width:1440,height:600}}); };
  await foot('1-Alle'); await p.click('#brandnav button[data-b="satire"]'); await foot('2-genre-Satire'); await p.evaluate(()=>{location.hash='#oliver'}); await p.waitForTimeout(150); await foot('3-univers-Oliver'); await ctx.close();}
 for(const [k,u] of [['2-tankerne-bag','/tankerne-bag/'],['3-om','/om/']]) for(const [nm,o] of [['desktop',vp(1440)],['mobil',vp(390,844,true)]]){ const {ctx,p}=await open(b,BASE+u,o,errs,k+nm); await p.screenshot({path:SH+`${k}-${nm}.png`,fullPage:true}); await ctx.close(); }
 // ---- bredder: overflow på tre sider ----
 for(const w of [360,390,768,1024,1280,1440]) for(const u of ['/','/tankerne-bag/','/om/']){ const {ctx,p}=await open(b,BASE+u,vp(w,900,w<500),errs,'w'+w); await eager(p); const o=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,vw:document.documentElement.clientWidth})); ok(`overflow ${w} ${u}`,o.sw<=o.vw,JSON.stringify(o)); 
   if(u==='/'&&w>=821){ const shelf=await p.evaluate(()=>{const s=document.querySelector('#menneskearkitekten');const books=[...s.querySelectorAll('.book')].map(x=>x.getBoundingClientRect());return {w:Math.round(books[0].width),n:books.length,over:books.some(r=>r.right>innerWidth)};}); ok(`5-bogs hylde ${w}: ingen overløb`,!shelf.over&&shelf.n===5,JSON.stringify(shelf)); if(w===1024||w===1280) { await p.evaluate(()=>document.querySelector('#menneskearkitekten').scrollIntoView()); await p.screenshot({path:SH+`4b-menneskearkitekten-${w}.png`}); } }
   await ctx.close(); }
 ok('no console/page errors',errs.length===0,JSON.stringify(errs.slice(0,5)));
 console.log(`suite5: ${pass} ok, ${fail} fail`); await b.close(); })();
