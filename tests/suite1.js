const {chromium,open,MOBILE,DESK,OUT}=require('./lib.js');
let fails=[],passes=0; const ok=(n,c,x='')=>{ if(c)passes++; else {fails.push(n+' '+x); console.log('FAIL',n,x);} };
const AUDIT=`(()=>{const bgs=['#0c0c0c','#141414'];
 const lin=c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4)};
 const L=(r,g,b)=>0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const res=[];
 document.querySelectorAll('body *').forEach(el=>{
  const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
  if(!own)return; const cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none')return;
  const r=el.getBoundingClientRect(); if(!r.width||!r.height)return;
  let op=1,e=el; while(e&&e!==document.body){op*=parseFloat(getComputedStyle(e).opacity);e=e.parentElement}
  const m=cs.color.match(/[\\d.]+/g).map(Number); const a=(m[3]??1)*op;
  let worst=99;
  for(const bg of bgs){const b=hex(bg); const c=[0,1,2].map(i=>m[i]*a+b[i]*(1-a)); const l1=L(...c),l2=L(...b); const cr=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05); worst=Math.min(worst,cr)}
  res.push({t:el.textContent.trim().slice(0,28),cls:el.className,cr:+worst.toFixed(2)});
 }); return res;})()`;
async function audit(p,tag){ const r=await p.evaluate(AUDIT); const bad=r.filter(x=>x.cr<4.5); ok('contrast '+tag, bad.length===0, JSON.stringify(bad.slice(0,6))); return Math.min(...r.map(x=>x.cr)); }
(async()=>{ const b=await chromium.launch(); const errs=[];
 for (const [name,opts] of [['desktop',DESK],['mobile',MOBILE]]){
  const {ctx,p}=await open(b,'http://localhost:8123/',opts,errs,name); const vw=opts.viewport.width;
  ok(name+' no horizontal overflow', await p.evaluate(()=>document.documentElement.scrollWidth)===vw);
  const info=await p.evaluate(()=>({
    brands:[...document.querySelectorAll('.brand')].map(b=>b.dataset.brand+':'+[...b.querySelectorAll('.series')].map(s=>s.id).join('|')),
    nav:[...document.querySelectorAll('#brandnav button')].map(x=>x.textContent),
    mods:Object.fromEntries([...document.querySelectorAll('.series')].map(s=>[s.id,s.classList.contains('mod-b')?'B':'A'])),
    status:Object.fromEntries([...document.querySelectorAll('.series')].map(s=>[s.id,(s.querySelector('.s-status')||{}).textContent])),
    idx:document.querySelectorAll('.s-idx').length,
    stmt:[...document.querySelectorAll('.brand-statement')].map(x=>x.textContent),
    h1:document.querySelector('h1').innerText.replace(/\n/g,' '),
    brandHeads:document.querySelectorAll('.brand-head').length,
    alt:[...document.querySelectorAll('.brand')].map(b=>[...b.querySelectorAll('.series')].map(s=>s.classList.contains('alt')?1:0).join(''))
  }));
  console.log(name, JSON.stringify(info));
  ok(name+' nav', JSON.stringify(info.nav)===JSON.stringify(['Alle9','System Noir3','Romaner2','Satire1','Non-fiktion3']), JSON.stringify(info.nav));
  ok(name+' 01-07 numbering gone', info.idx===0);
  ok(name+' modules', JSON.stringify(info.mods)===JSON.stringify({'familien-kjaer':'A','menneskearkitekten':'A','de-ensomme':'A','oliver':'A','anders':'A','how-the-fuck':'B','the-choice-trilogy':'A','the-engines-behind':'A','paavirket':'B'}), JSON.stringify(info.mods));
  ok(name+' statement only SN', info.stmt.length===1 && /Forbrydelsen er symptomet/.test(info.stmt[0]));
  ok(name+' hero B', info.h1==='Det, vi skaber. Det, der former os.', info.h1);
  ok(name+' brand heads=4', info.brandHeads===4);
  ok(name+' band restarts per brand', JSON.stringify(info.alt)===JSON.stringify(['010','01','0','010']), JSON.stringify(info.alt));
  const st=info.status; ok(name+' statuses', st['familien-kjaer']==='Forsidekoncepter'&&st['menneskearkitekten']==='Forsidekoncepter'&&st['the-choice-trilogy']==='Forsidekoncepter'&&st['de-ensomme']==='Manuskript færdigt'&&st['oliver']==='Under udvikling'&&st['anders']==='Under udvikling'&&st['how-the-fuck']==='Under udvikling'&&st['the-engines-behind']==='Forsidekoncepter'&&st['paavirket']==='Under udvikling', JSON.stringify(st));
  // equal cover sizes in Modul A
  const sizes=await p.evaluate(()=>[...document.querySelectorAll('.series.mod-a')].map(s=>{const w=[...s.querySelectorAll('button.cover')].map(c=>Math.round(c.getBoundingClientRect().width)); return s.id+':'+[...new Set(w)].join(',')}));
  console.log(name,'cover widths',sizes.join(' '));
  if(name==='desktop') ok('desktop equal covers per series', sizes.every(s=>!s.includes(',')||s.split(':')[1].split(',').length===1), sizes.join(' '));
  // filter
  const expect={'system-noir':'familien-kjaer,menneskearkitekten,de-ensomme','romaner':'oliver,anders','satire':'how-the-fuck','non-fiktion':'the-choice-trilogy,the-engines-behind,paavirket','alle':'familien-kjaer,menneskearkitekten,de-ensomme,oliver,anders,how-the-fuck,the-choice-trilogy,the-engines-behind,paavirket'};
  for(const k of Object.keys(expect)){
    await p.click(`#brandnav button[data-b="${k}"]`);
    const vis=await p.evaluate(()=>[...document.querySelectorAll('.series')].filter(s=>s.offsetParent!==null).map(s=>s.id).join(','));
    const pressed=await p.evaluate(()=>[...document.querySelectorAll('#brandnav button[aria-pressed=true]')].map(x=>x.dataset.b));
    ok(name+' filter '+k, vis===expect[k] && pressed.length===1 && pressed[0]===k, vis);
    const bh=await p.evaluate(()=>[...document.querySelectorAll('.brand-head')].filter(h=>h.offsetParent!==null).length);
    ok(name+' brand headers visible for '+k, bh===(k==='alle'?4:1), bh);
  }
  // lightbox: Familien Kjær
  await p.evaluate(()=>document.querySelector('#familien-kjaer').scrollIntoView({behavior:'instant'}));
  await p.click('#familien-kjaer button.cover'); await p.waitForTimeout(200);
  let cap=await p.textContent('#lbcap'); ok(name+' lb cap', /Familien Kjær · Bind I/.test(cap), cap);
  ok(name+' lb prev hidden at first', await p.evaluate(()=>document.querySelector('#lbp').hidden));
  const lbAccent=await p.evaluate(()=>document.querySelector('#lb').style.cssText); ok(name+' lb brand accent', /#B94F60/i.test(lbAccent), lbAccent);
  await audit(p,name+' lightbox open');
  for(let i=0;i<3;i++) await p.keyboard.press('ArrowRight');
  cap=await p.textContent('#lbcap'); ok(name+' lb last', /Familien Kjær · Bind IV/.test(cap), cap);
  ok(name+' lb next hidden at last', await p.evaluate(()=>document.querySelector('#lbn').hidden));
  await p.keyboard.press('Escape'); ok(name+' lb closed', !(await p.evaluate(()=>document.querySelector('#lb').classList.contains('open'))));
  ok(name+' focus returns', await p.evaluate(()=>document.activeElement.dataset.s==='familien-kjaer'));
  // TC lightbox with text lines
  await p.evaluate(()=>document.querySelector('#the-choice-trilogy').scrollIntoView({behavior:'instant'}));
  await p.click('#the-choice-trilogy button.cover'); await p.waitForTimeout(150);
  ok(name+' lb TC hook (1 line)', (await p.evaluate(()=>document.querySelectorAll('#lbtext p').length))===1);
  await p.keyboard.press('Escape');
  // HTF single lightbox
  await p.evaluate(()=>document.querySelector('#how-the-fuck').scrollIntoView({behavior:'instant'}));
  await p.click('#how-the-fuck button.cover'); await p.waitForTimeout(150);
  cap=await p.textContent('#lbcap'); ok(name+' lb HTF caption no duplicate', cap==='Satire', cap);
  ok(name+' lb HTF both arrows hidden', await p.evaluate(()=>document.querySelector('#lbp').hidden&&document.querySelector('#lbn').hidden));
  await p.screenshot({path:OUT+`s1-${name}-lb-htf.png`});
  await p.keyboard.press('Escape');
  // De Ensomme B detail
  const de=await p.evaluate(()=>{const s=document.querySelector('#de-ensomme');return {title:(s.querySelector('.d-title')||{}).textContent,cap:s.querySelector('.cap').textContent}});
  ok(name+' De Ensomme Modul A, caption Tilhørsforhold, no Arbejdstitel, no detail column', de.title===undefined && /I.*Tilhørsforhold/i.test(de.cap) && !/Arbejdstitel/i.test(de.cap) && !(await p.evaluate(()=>!!document.querySelector('#de-ensomme .detail'))), JSON.stringify(de));
  await audit(p,name+' default');
  if(name==='mobile'){
    await p.evaluate(()=>window.scrollTo(0,0)); await p.click('#burger'); await p.waitForTimeout(500);
    await audit(p,'mobile drawer open'); await p.screenshot({path:OUT+'s1-m-drawer.png'});
    await p.click('#drawer a[href="/#serier"]'); await p.waitForTimeout(300);
    ok('mobile drawer closes', await p.evaluate(()=>!document.querySelector('#drawer').classList.contains('open')));
    // horizontal rail on mobile in Modul A: rail scrollable, page not
    const rail=await p.evaluate(()=>{const s=document.querySelector('#menneskearkitekten .shelf');return {sw:s.scrollWidth,cw:s.clientWidth}});
    ok('mobile rail scrolls', rail.sw>rail.cw, JSON.stringify(rail));
    // single-book on mobile: cover width
    const w=await p.evaluate(()=>Math.round(document.querySelector('#how-the-fuck button.cover').getBoundingClientRect().width));
    ok('mobile Modul B cover width ≤300 and >200', w<=300&&w>200, w);
    await p.click('#brandnav button[data-b="satire"]'); await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await p.screenshot({path:OUT+'s1-m-satire.png'});
  }
  await ctx.close();
 }
 // header-only corporate check
 const {ctx,p}=await open(b,'http://localhost:8123/corporate/',DESK,errs,'corp'); ok('corporate 200 title', /Jon Bach — Decision Intelligence/.test(await p.title()), await p.title()); await ctx.close();
 console.log('\nPASS',passes,'FAIL',fails.length); console.log('JS/console/request ERRORS:',errs.length?errs:'none'); await b.close(); })();
