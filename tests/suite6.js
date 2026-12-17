/* Suite 6 — indholdsmodel, permanente bog-URL'er, genererede bogsider, delingslinks, sitemap */
const {chromium,open,MOBILE,DESK}=require('./lib'); const fs=require('fs'), path=require('path');
const ROOT=path.resolve(__dirname,'..')+'/', BASE='http://localhost:8123';
let pass=0,fail=0; const ok=(n,c,i)=>{ if(c){pass++} else {fail++; console.log('FAIL',n,i===undefined?'':i)} };
const B=JSON.parse(fs.readFileSync(ROOT+'content/books.json','utf8')).series, U=JSON.parse(fs.readFileSync(ROOT+'content/universes.json','utf8'));
const shown=o=>o.visible!==false;
const books=[]; for(const s of B) if(shown(s)) for(const b of s.books) if(shown(b)&&b.cover) books.push({s,b,p:`/universer/${s.brand}/${s.slug}/${b.slug}/`});
const slugRe=/^[a-z0-9]+(-[a-z0-9]+)*$/;
(async()=>{
  /* A. model */
  ok('universes: 4 brands + footer',U.universes.length===4&&!!U.footer.default);
  ok('alle series/bøger har slug (kun a-z0-9-)',B.every(s=>slugRe.test(s.slug)&&s.books.every(b=>slugRe.test(b.slug))));
  ok('alle serier har et kendt univers',B.every(s=>U.universes.some(u=>u.id===s.brand)));
  ok('bog-id unikke',new Set(B.flatMap(s=>s.books.map(b=>b.id))).size===B.flatMap(s=>s.books).length);
  ok('bog-URL unikke',new Set(books.map(x=>x.p)).size===books.length);
  ok('serie-id/slug unikke',new Set(B.map(s=>s.id)).size===B.length&&new Set(B.map(s=>s.slug)).size===B.length);
  /* B. permanens: ingen URL fra listen må forsvinde */
  const perm=fs.readFileSync(__dirname+'/permanent-urls.txt','utf8').split('\n').filter(l=>l&&!l.startsWith('#'));
  const have=new Set(books.map(x=>x.p));
  ok('permanente URL\'er: ingen fjernet/ændret ('+perm.length+')',perm.every(u=>have.has(u)),perm.filter(u=>!have.has(u)));
  ok('permanente URL\'er: listen er komplet (nye bøger skal tilføjes til tests/permanent-urls.txt)',[...have].every(u=>perm.includes(u)),[...have].filter(u=>!perm.includes(u)));
  /* C. filer, metadata, sitemap */
  const sm=fs.readFileSync(ROOT+'sitemap.xml','utf8'), smu=[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  for(const x of books){
    const f=ROOT+x.p.slice(1)+'index.html'; const h=fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
    const url='https://jonbach.dk'+x.p;
    ok('side findes '+x.p,!!h);
    ok('canonical/og:url '+x.p,h.includes(`<link rel="canonical" href="${url}">`)&&h.includes(`<meta property="og:url" content="${url}">`));
    ok('data-bog '+x.p,h.includes(`<html lang="da" data-bog="${x.b.id}">`));
    ok('title/og:image '+x.p,h.includes(`<title>${x.b.title.replace(/&/g,'&amp;')} — Jon Bach</title>`)&&h.includes(`https://jonbach.dk/assets/covers/${x.b.cover}`));
    ok('cover-fil findes '+x.b.cover,fs.existsSync(ROOT+'assets/covers/'+x.b.cover));
    ok('i sitemap (medmindre hook er kladde) '+x.p,x.b.hookDraft? !smu.includes(url) : smu.includes(url));
  }
  ok('sitemap: kun eksisterende sider',smu.every(u=>fs.existsSync(ROOT+u.replace('https://jonbach.dk/','')+'index.html')||u==='https://jonbach.dk/'&&fs.existsSync(ROOT+'index.html')));
  ok('sitemap: ingen kladde-bøger, ingen corporate',!smu.some(u=>/corporate/.test(u)));
  const idx=fs.readFileSync(ROOT+'index.html','utf8');
  ok('noscript på forsiden genereret fra data (HOW THE FUCK)',/<noscript>[^]*Satire: HOW THE FUCK\./.test(idx)&&!/How the Fuck/.test(idx.match(/<noscript>[^]*?<\/noscript>/g).join('')));
  /* D. browser */
  const b=await chromium.launch(), errs=[];
  {const {ctx,p}=await open(b,BASE+'/',DESK,errs,'home');
   ok('forside: ingen data-bog, ingen dialog åben',!(await p.evaluate(()=>document.documentElement.dataset.bog))&&!(await p.evaluate(()=>document.getElementById('lb').classList.contains('open')))); await ctx.close();}
  for(const [vpName,vp] of [['desktop',DESK],['mobil',MOBILE]]){
    for(const x of books){
      if(vpName==='mobil' && x.b.n!=='I' && x.b.n!=='') continue;      /* mobil: første bind pr. serie */
      const {ctx,p}=await open(b,BASE+x.p,vp,errs,x.b.id+vpName); await p.waitForTimeout(250);
      const st=await p.evaluate(()=>({open:document.getElementById('lb').classList.contains('open'),t:document.getElementById('lbtitle').textContent,cap:document.getElementById('lbcap').textContent,link:bookLink(document.querySelector('#lbcopy').dataset.id),ov:document.documentElement.scrollWidth>innerWidth}));
      ok(`${vpName} ${x.p}: dialog åbner automatisk`,st.open);
      ok(`${vpName} ${x.p}: titel = ${x.b.title}`,st.t===x.b.title,st.t);
      ok(`${vpName} ${x.p}: kopiér-link = permanent URL`,st.link===BASE+x.p,st.link);
      ok(`${vpName} ${x.p}: ingen overflow`,!st.ov);
      await ctx.close();
    }
  }
  /* E. gamle delingslinks */
  for(const x of books){
    const {ctx,p}=await open(b,BASE+'/?bog='+x.b.id,DESK,errs,'legacy'); await p.waitForTimeout(250);
    const t=await p.evaluate(()=>document.getElementById('lb').classList.contains('open')&&document.getElementById('lbtitle').textContent);
    ok('legacy /?bog='+x.b.id,t===x.b.title,t); await ctx.close();
  }
  {const {ctx,p}=await open(b,BASE+'/?bog=findes-ikke',DESK,errs,'legacy-bad'); ok('legacy: ukendt id → almindeligt katalog',!(await p.evaluate(()=>document.getElementById('lb').classList.contains('open')))); await ctx.close();}
  /* F. uden JavaScript: tekstindhold + download */
  for(const x of books.filter(y=>y.b.id==='how-the-fuck-how-the-fuck'||y.b.id==='anders-exit')){
    const ctx=await b.newContext({javaScriptEnabled:false}); const p=await ctx.newPage(); await p.goto(BASE+x.p);
    ok('uden JS: h1 = titel '+x.p,(await p.textContent('h1:visible, article h1'))===x.b.title);
    if(x.b.download){ const a=await p.$('article a[download]'); const h=a&&await a.getAttribute('href'); const r=h&&await p.request.get(BASE+h); ok('uden JS: download-link virker',h&&r.status()===200,h); }
    await ctx.close();
  }
  ok('ingen console/page errors (bortset fra eksterne skrifttyper)',errs.filter(e=>!/fonts\.g/.test(e)).length===0,errs.filter(e=>!/fonts\.g/.test(e)).slice(0,5));
  await b.close(); console.log(`suite6: ${pass} ok, ${fail} fail`); process.exit(fail?1:0);
})();
