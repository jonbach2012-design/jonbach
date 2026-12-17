const {chromium,open,MOBILE,DESK,OUT}=require('./lib.js'); const fs=require('fs');
let fails=[],passes=0; const ok=(n,c,x='')=>{ if(c)passes++; else {fails.push(n+' '+x); console.log('FAIL',n,x);} };
const SRC=fs.readFileSync(require('path').resolve(__dirname,'..','index.html'),'utf8');
const DATA=fs.readFileSync(require('path').resolve(__dirname,'..','assets/js/data.js'),'utf8');
const a=DATA.indexOf('const SERIES = ['), z=DATA.indexOf('\n];\n',a);
function page(name, seriesJS, extraBrands){ const d=DATA.slice(0,a)+'const SERIES = '+seriesJS+DATA.slice(z+3); const h=SRC.replace('<script src="/assets/js/data.js"></script>','<script>\n'+d.replace(/<\/script>/g,'<\\/script>')+'\n</script>'); if(h===SRC) throw new Error('data tag not found'); fs.writeFileSync(__dirname+'/.demo/'+name+'.html',h); return 'http://localhost:8124/'+name+'.html'; }
const COV=['bundfaldet','vedbenden','tarantellen','hosten','stutteriet','kuren','foraedlingen','renselsen','skabelsen','oliver-belonningen','oliver-tolerancen','oliver-kontrollen'];
const RT=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const books=n=>Array.from({length:n},(_,i)=>({n:RT[i],title:'Bog '+RT[i],theme:'Tema '+(i+1),cover:COV[i]+'.jpg'}));
const ser=(id,n,extra={})=>Object.assign({id,brand:'system-noir',name:'Serie '+id,genre:'Krimi',face:'serif',status:{manuscript:'udvikling'},range:'Bind I–'+RT[n-1],books:books(n)},extra);
const J=o=>JSON.stringify(o);
const AUDIT_OVERFLOW=`(()=>{const vw=document.documentElement.clientWidth;const bad=[];document.querySelectorAll('body *').forEach(e=>{if(e.closest('.shelf:not(.single)')&&matchMedia('(max-width:820px)').matches)return;if(e.closest('.lb')||e.closest('.drawer'))return;const r=e.getBoundingClientRect();if(r.width&&r.right>vw+1)bad.push(e.tagName+'.'+e.className+':'+Math.round(r.right))});return {sw:document.documentElement.scrollWidth,vw,bad:bad.slice(0,5)}})()`;
async function run(b,label,url,fn){ for(const [nm,opts] of [['desktop',DESK],['mobile',MOBILE]]){ const errs=[]; const {ctx,p}=await open(b,url,opts,errs,label+' '+nm); await fn(p,nm,errs); const o=await p.evaluate(AUDIT_OVERFLOW); ok(`${label} ${nm} no overflow`, o.sw===o.vw && o.bad.length===0, J(o)); ok(`${label} ${nm} no JS errors`, errs.length===0, J(errs)); await ctx.close(); } }
(async()=>{ const b=await chromium.launch();
 // 1) counts 1,2,3,5,8,12 → module + equal sizes
 const counts=[1,2,3,5,8,12];
 await run(b,'counts',page('counts',J(counts.map(n=>ser('s'+n,n,{brand:'system-noir',name:'Serie '+n+' bind'})))),async(p,nm)=>{
   for(const n of counts){
     const r=await p.evaluate(id=>{const s=document.getElementById(id);const cv=[...s.querySelectorAll('button.cover')];return {mod:s.classList.contains('mod-b')?'B':'A',n:cv.length,w:[...new Set(cv.map(c=>Math.round(c.getBoundingClientRect().width)))],h:[...new Set(cv.map(c=>Math.round(c.getBoundingClientRect().height)))],rows:[...new Set(cv.map(c=>Math.round(c.getBoundingClientRect().top)))].length}},'s'+n);
     ok(`counts ${nm} ${n} books module`, r.mod===(n===1?'B':'A'), J(r)); ok(`counts ${nm} ${n} books count`, r.n===n, J(r));
     ok(`counts ${nm} ${n} books equal size`, r.w.length===1 && r.h.length===1, J(r));
     if(nm==='desktop') ok(`counts desktop ${n} rows`, r.rows===Math.ceil(n/5), J(r));
     if(nm==='mobile' && n>1){ const sc=await p.evaluate(id=>{const s=document.querySelector('#'+id+' .shelf');return s.scrollWidth>s.clientWidth},'s'+n); ok(`counts mobile ${n} rail scrolls`, n<3?true:sc); }
   }
   if(nm==='desktop'){ await p.evaluate(()=>document.getElementById('s8').scrollIntoView({behavior:'instant'})); await p.waitForTimeout(700); await p.screenshot({path:OUT+'s2-d-8.png'}); await p.evaluate(()=>document.getElementById('s2').scrollIntoView({behavior:'instant'})); await p.screenshot({path:OUT+'s2-d-2.png'}); await p.evaluate(()=>document.getElementById('s1').scrollIntoView({behavior:'instant'})); await p.screenshot({path:OUT+'s2-d-1.png'}); }
   const broken=await p.evaluate(()=>[...document.querySelectorAll('#s8 .cap .n,#s12 .cap .n')].filter(n=>n.getBoundingClientRect().height>n.parentElement.getBoundingClientRect().height*0.7&&n.textContent.length>1&&n.getClientRects().length>1).map(n=>n.textContent));
   const nn=await p.evaluate(()=>[...document.querySelectorAll('#s12 .cap .n')].map(n=>Math.round(n.getBoundingClientRect().height)));
   ok(`counts ${nm} roman numerals (VIII, XII) on one line`, new Set(nn).size===1, J(nn));
   // lightbox over 12
   await p.evaluate(()=>document.getElementById('s12').scrollIntoView({behavior:'instant'})); await p.click('#s12 button.cover'); for(let i=0;i<11;i++) await p.keyboard.press('ArrowRight'); const cap=await p.textContent('#lbtitle'); ok(`counts ${nm} lb walks 12`, /Bog XII/.test(cap), cap); await p.keyboard.press('Escape');
 });
 // 2) visible flags: automatic module switch + hidden series/brand
 const vis=[ ser('three-one-visible',3,{books:books(3).map((x,i)=>i?Object.assign(x,{visible:false}):x)}),
   ser('three-two-visible',3,{books:books(3).map((x,i)=>i===2?Object.assign(x,{visible:false}):x)}),
   ser('all-hidden-books',2,{books:books(2).map(x=>Object.assign(x,{visible:false}))}),
   ser('hidden-series',2,{visible:false}),
   ser('only-satire-hidden',1,{brand:'satire',visible:false}),
   ser('visible-ok',1,{brand:'romaner'}) ];
 await run(b,'visible',page('visible',J(vis)),async(p,nm)=>{
   const r=await p.evaluate(()=>({ids:[...document.querySelectorAll('.series')].map(s=>s.id+':'+(s.classList.contains('mod-b')?'B':'A')),nav:[...document.querySelectorAll('#brandnav button')].map(x=>x.textContent)}));
   ok(`visible ${nm} switch by VISIBLE books`, J(r.ids)===J(['three-one-visible:B','three-two-visible:A','visible-ok:B']), J(r));
   ok(`visible ${nm} brand w/o visible series not in nav`, J(r.nav)===J(['Alle3','System Noir2','Romaner1']), J(r.nav));
   const n=await p.evaluate(()=>document.querySelector('#three-one-visible .cap .n').textContent); 
   const lbn=await p.evaluate(()=>{document.querySelector('#three-one-visible button.cover').click();return [document.querySelector('#lbp').hidden,document.querySelector('#lbn').hidden]}); ok(`visible ${nm} lightbox only visible books`, J(lbn)==='[true,true]', J(lbn));
 });
 // 3) long strings
 const L='Superlangtserienavnuden­mellemrumogmedmegetmangetegn'+'x'.repeat(30);
 const long=[ ser('long',4,{brand:'non-fiktion',name:L,sub:'En ualmindeligt lang undertitel der fortsætter og fortsætter og fortsætter uden at vide hvornår den skal stoppe, for at teste ombrydning',blurb:'Dette er en meget lang beskrivelse. '.repeat(8)+'Slut.',progression:[[L,'Et spørgsmål '.repeat(10)]],books:books(4).map((x,i)=>Object.assign(x,{title:'Titel'+'x'.repeat(60),theme:i?'Kort':'Et usædvanligt langt tematisk nøgleord der kører over flere linjer '.repeat(2)}))}),
   {id:'long-single',brand:'satire',name:L,genre:'G'.repeat(70),range:'R'.repeat(50),face:'grot',blurb:'x'.repeat(200),status:{manuscript:'faerdigt',cover:'koncept',release:'planlagt'},books:[{n:'I',title:'T'.repeat(90),text:['Linje '+'y'.repeat(150),'Kort'],wip:true}]},
   {id:'long-ph',brand:'romaner',name:'Placeholder',face:'serif',books:[{n:'I',title:'Z'.repeat(80)},{n:'II',title:'En ganske almindelig men lang titel til kortet'}]} ];
 await run(b,'long',page('long',J(long)),async(p,nm)=>{ if(nm==='desktop') await p.screenshot({path:OUT+'s2-d-long.png',fullPage:true}); });
 // 4) missing metadata + unknown brand + no books
 const miss=[ {id:'bare',brand:'system-noir',name:'Kun navn',books:[{title:'Uden alt'}]},
   {id:'nobooks',brand:'system-noir',name:'Ingen bøger'},
   {id:'emptybook',brand:'system-noir',name:'Tom bog',books:[{}]},
   {id:'nobrand',name:'Ingen brand',books:[{title:'A',cover:'bundfaldet.jpg'}]},
   {id:'badbrand',brand:'findes-ikke',name:'Forkert brand',books:[{title:'B',cover:'kuren.jpg'},{title:'C'}]},
   {id:'nocoverfile',brand:'romaner',name:'Cover mangler fil',books:[{n:'I',title:'Brudt',cover:'findes-ikke.jpg'}]} ];
 await run(b,'missing',page('missing',J(miss)),async(p,nm,errs)=>{
   const r=await p.evaluate(()=>({ids:[...document.querySelectorAll('.series')].map(s=>s.id),undef:/undefined|null|NaN/.test(document.getElementById('series').innerText),emptyTags:[...document.querySelectorAll('.s-tags')].filter(t=>!t.children.length||[...t.children].some(c=>!c.textContent.trim())).length,status:document.querySelectorAll('.s-status').length,brands:[...document.querySelectorAll('.brand-name')].map(x=>x.textContent)}));
   ok(`missing ${nm} order + skips no-books series, unknown brand last`, J(r.ids)===J(['bare','emptybook','nocoverfile','nobrand','badbrand']), J(r));
   ok(`missing ${nm} no 'undefined' text`, !r.undef, J(r));
   ok(`missing ${nm} no empty tag/status rows`, r.emptyTags===0 && r.status===0, J(r));
   ok(`missing ${nm} fallback brand 'Øvrige' last`, J(r.brands)===J(['System Noir','Romaner','Øvrige']), J(r.brands));
   // remove broken-image request failure from error list (expected 404)
   for(let i=errs.length-1;i>=0;i--) if(/findes-ikke\.jpg/.test(errs[i])||/404/.test(errs[i])) errs.splice(i,1);
 });
 // 5) status derivation
 const stat=[ ser('st-done',2,{status:{manuscript:'faerdigt',cover:'koncept'}}), ser('st-single',1,{brand:'romaner',status:{manuscript:'faerdigt',cover:'koncept'}}), ser('st-pub',2,{brand:'satire',status:{release:'udgivet',manuscript:'faerdigt',cover:'endelig'}}),
   ser('st-mixed',3,{brand:'non-fiktion',status:{manuscript:'faerdigt',cover:'endelig'},books:books(3).map((x,i)=>i===1?Object.assign(x,{status:{manuscript:'udkast',cover:'koncept'}}):x)}),
   ser('st-none',2,{brand:'non-fiktion',status:undefined}), ser('st-planned',2,{brand:'non-fiktion',status:{release:'planlagt',manuscript:'faerdigt',cover:'endelig'}}) ];
 await run(b,'status',page('status',J(stat)),async(p,nm)=>{
   const s=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.series')].map(x=>[x.id,(x.querySelector('.s-status')||{}).textContent||null])));
   const exp={'st-done':'Manuskript færdigt · Forsidekoncepter','st-single':'Manuskript færdigt · Forsidekoncept','st-pub':'Udgivet','st-mixed':'Udkast · Forsidekoncepter','st-none':null,'st-planned':'Planlagt udgivelse · Manuskript færdigt · Endelige forsider'};
   ok(`status ${nm} derived`, J(s)===J(exp), J(s));
 });
 // 6) "tilføj bind II" — A/B skifter uden ny CSS
 const before=[ser('de-ensomme',1,{books:[{n:'I',title:'Kyllingefangeren',wip:true,cover:'stutteriet.jpg'}],name:'De Ensomme'})];
 const after=[ser('de-ensomme',1,{books:[{n:'I',title:'Kyllingefangeren',wip:true,cover:'stutteriet.jpg'},{n:'II',title:'Bind to',wip:true}],name:'De Ensomme'})];
 for(const [k,d,exp] of [['one',before,'B'],['two',after,'A']]){ await run(b,'addvolume-'+k,page('add-'+k,J(d)),async(p,nm)=>{ const m=await p.evaluate(()=>document.querySelector('.series').classList.contains('mod-b')?'B':'A'); ok(`add volume ${k} ${nm}`, m===exp, m); if(nm==='desktop') await p.screenshot({path:OUT+`s2-d-add-${k}.png`}); }); }

 // 7) nye valgfri felter: link, accent-arv, titleAccent, face
 const fd=[
  ser('f-link',3,{brand:'non-fiktion',name:'Med Link',link:{url:'https://example.org/',label:'Gå til'}}),
  ser('f-nolabel',3,{brand:'non-fiktion',name:'Uden Label',link:{url:'https://example.org/x'}}),
  ser('f-nourl',3,{brand:'non-fiktion',name:'Uden Url',link:{label:'Skal ikke vises'}}),
  ser('f-nolink',3,{brand:'non-fiktion',name:'Uden Link'}),
  ser('f-acc',1,{brand:'non-fiktion',name:'Ab Cdet',titleAccent:'det',accent:'#A99BDF',accentText:'#A99BDF',face:'sans',books:[{n:'',title:'Ab Cdet',cover:'stutteriet.jpg'}]}),
  ser('f-badta',1,{brand:'non-fiktion',name:'Ab Cd',titleAccent:'xyz',books:[{n:'',title:'Ab Cd',cover:'kuren.jpg'}]}),
  ser('f-fullta',1,{brand:'non-fiktion',name:'Ab',titleAccent:'ab',books:[{n:'',title:'Ab',cover:'kuren.jpg'}]}),
  ser('f-badface',1,{brand:'non-fiktion',name:'Face',face:'comic',books:[{n:'',title:'Face',cover:'kuren.jpg'}]}),
  ser('f-onlyacc',1,{brand:'non-fiktion',name:'Kun Accent',accent:'#FF00FF',books:[{n:'',title:'Kun Accent',cover:'kuren.jpg'}]})
 ];
 await run(b,'newfields',page('newfields',J(fd)),async(p,nm)=>{
  const r=await p.evaluate(()=>{const g=id=>document.getElementById(id);const nf=getComputedStyle(document.querySelector('.brand')).getPropertyValue('--accent-t').trim();
   return {link:g('f-link').querySelector('.s-link')?.textContent, href:g('f-link').querySelector('.s-link')?.getAttribute('href'), nolabel:g('f-nolabel').querySelector('.s-link')?.textContent, nourl:!!g('f-nourl').querySelector('.s-link'), nolink:!!g('f-nolink').querySelector('.s-link'),
    inherit:getComputedStyle(g('f-nolink').querySelector('.s-tags')).color, accTxt:getComputedStyle(g('f-acc').querySelector('.s-acc')).color, accSplit:g('f-acc').querySelector('.s-name').textContent+'|'+g('f-acc').querySelector('.s-acc').textContent,
    badta:!!g('f-badta').querySelector('.s-acc'), fullta:!!g('f-fullta').querySelector('.s-acc'), badface:g('f-badface').querySelector('.s-name').className, sans:g('f-acc').querySelector('.s-name').className,
    onlyAccStyle:g('f-onlyacc').getAttribute('style'), onlyAccTxt:getComputedStyle(g('f-onlyacc').querySelector('.s-tags')).color, sibling:getComputedStyle(g('f-nolink').querySelector('.s-tags')).color}});
  ok('link text '+nm, r.link==='Gå til →' && r.href==='https://example.org/', J(r));
  ok('link no label shows url '+nm, r.nolabel==='https://example.org/x →', J(r));
  ok('link without url not rendered '+nm, r.nourl===false && r.nolink===false, J(r));
  ok('no accent inherits brand '+nm, r.inherit==='rgb(146, 148, 206)', J(r));
  ok('titleAccent suffix coloured '+nm, r.accSplit==='Ab Cdet|det' && r.accTxt==='rgb(169, 155, 223)', J(r));
  ok('titleAccent non-suffix ignored '+nm, r.badta===false && r.fullta===false, J(r));
  ok('unknown face falls back to serif '+nm, /serif/.test(r.badface) && /sans/.test(r.sans), J(r));
  ok('accent only: text inherits accent value '+nm, /--accent:#FF00FF/.test(r.onlyAccStyle) && r.onlyAccTxt==='rgb(255, 0, 255)' && r.sibling==='rgb(146, 148, 206)', J(r));
 });
 console.log('\nPASS',passes,'FAIL',fails.length); if(fails.length) console.log(fails.join('\n')); await b.close(); })();
