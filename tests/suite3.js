const {chromium,open,MOBILE,DESK,OUT}=require('./lib.js'); const fs=require('fs');
let fails=[],passes=0; const ok=(n,c,x='')=>{ if(c)passes++; else {fails.push(n+' '+x); console.log('FAIL',n,x);} };
const ROOT=require('path').resolve(__dirname,'..')+'/'; const html=fs.readFileSync(ROOT+'index.html','utf8');
const meta=(k,v)=>[...html.matchAll(new RegExp(`<meta ${k}="${v}" content="([^"]*)"`,'g'))].map(m=>m[1]);
(async()=>{
 // --- static metadata
 const D='Det, vi skaber. Det, der former os. System Noir · Romaner · Satire · Non-fiktion.', T='Jon Bach — Forfatter &amp; SystemTænker';
 ok('title tag', html.includes(`<title>${T}</title>`));
 ok('meta description', meta('name','description')[0]===D, meta('name','description')[0]);
 ok('og:title', meta('property','og:title')[0]===T); const D2='Det, vi skaber. Det, der former os.&#10;System Noir · Romaner · Satire · Non-fiktion.'; ok('og:description with line break', meta('property','og:description')[0]===D2, meta('property','og:description')[0]);
 ok('twitter:title', meta('name','twitter:title')[0]===T); ok('twitter:description with line break', meta('name','twitter:description')[0]===D2);
 ok('twitter:card large', meta('name','twitter:card')[0]==='summary_large_image');
 const ogi=meta('property','og:image'); ok('two og:image, wide first', ogi.length===2 && /og-v4\.jpg$/.test(ogi[0]) && /square-v3\.jpg$/.test(ogi[1]), JSON.stringify(ogi));
 ok('twitter:image = wide og', meta('name','twitter:image')[0]===ogi[0]);
 const wh=[...html.matchAll(/og:image:(width|height)" content="(\d+)"/g)].map(m=>m[2]); ok('og image dims declared', JSON.stringify(wh)==='["1200","630","600","600"]', JSON.stringify(wh));
 const {execSync}=require('child_process');
 for(const u of [...ogi, ...meta('name','twitter:image')]){ ok('image absolute https jonbach.dk: '+u, /^https:\/\/jonbach\.dk\/assets\/brand\//.test(u)); const f=ROOT+u.replace('https://jonbach.dk/',''); ok('file exists '+f.split('/').pop(), fs.existsSync(f)); }
 const dim=f=>execSync(`python3 -c "from PIL import Image;print(*Image.open('${ROOT}assets/brand/${f}').size)"`).toString().trim();
 ok('og dims real', dim('jonbach-brand-og-v4.jpg')==='1200 630', dim('jonbach-brand-og-v4.jpg')); ok('square dims real', dim('jonbach-brand-square-v3.jpg')==='600 600');
 const cropOK=execSync(`python3 - <<'PY'
from PIL import Image
im=Image.open('${ROOT}assets/brand/jonbach-brand-og-v4.jpg').convert('L'); c=im.crop((285,0,915,630))
rows=[y for y in range(630) if max(c.getpixel((x,y)) for x in range(0,630,2))>170]
cols=[x for x in range(630) if max(c.getpixel((x,y)) for y in range(0,630,2))>170]
print(min(cols),max(cols),min(rows),max(rows))
PY`).toString().trim().split(' ').map(Number); ok('wordmark inside central square crop with margin (x '+cropOK.slice(0,2)+')', cropOK[0]>=8 && cropOK[1]<=621, cropOK.join(' '));
 ok('og size < 300KB', fs.statSync(ROOT+'assets/brand/jonbach-brand-og-v4.jpg').size<300*1024);
 ok('old og.jpg removed', !fs.existsSync(ROOT+'assets/covers/og.jpg')); ok('no reference to old og.jpg', !/covers\/og\.jpg/.test(html));
 ok('no old descriptor in source', !/Reverse Engineering/i.test(html));
 const b=await chromium.launch(); const errs=[];
 for(const [name,opts] of [['desktop',DESK],['mobile',MOBILE]]){
  const {ctx,p}=await open(b,'http://localhost:8123/',opts,errs,name);
  const r=await p.evaluate(()=>{const h=document.querySelector('.top').getBoundingClientRect(),m=document.querySelector('.mark').getBoundingClientRect(),sub=document.querySelector('.mark-sub'),sr=sub.getBoundingClientRect(),bu=document.querySelector('#burger').getBoundingClientRect(),nav=document.querySelector('.nav').getBoundingClientRect();
    return {h:h.height,markTop:m.top,markBottom:m.bottom,subText:sub.textContent,subRight:sr.right,subFs:parseFloat(getComputedStyle(sub).fontSize),burgerLeft:bu.left,navLeft:nav.left,navShown:getComputedStyle(document.querySelector('.nav')).display!=='none',bodyText:document.body.innerText}});
  ok(name+' descriptor in header', r.subText==='Forfatter & SystemTænker', r.subText);
  ok(name+' header fits (mark inside 60px bar)', r.markTop>=0 && r.markBottom<=r.h, JSON.stringify(r));
  if(name==='mobile') ok('mobile descriptor clear of burger', r.subRight < r.burgerLeft-8, JSON.stringify(r)); else ok('desktop descriptor clear of nav', r.subRight < r.navLeft-24, JSON.stringify(r));
  ok(name+' no old descriptor on page', !/reverse engineering/i.test(r.bodyText), '');
  ok(name+' hero kept', await p.evaluate(()=>document.querySelector('h1').innerText.replace(/\n/g,' '))==='Det, vi skaber. Det, der former os.');
  ok(name+' hero statement not repeated elsewhere', (r.bodyText.match(/Det, vi skaber/g)||[]).length===1, (r.bodyText.match(/Det, vi skaber/g)||[]).length);
  ok(name+' descriptor: header + footer line', (r.bodyText.match(/Forfatter & SystemTænker/gi)||[]).length===2);
  ok(name+' no overflow', await p.evaluate(()=>document.documentElement.scrollWidth)===opts.viewport.width);
  await p.screenshot({path:OUT+`s3-${name}-header.png`,clip:{x:0,y:0,width:opts.viewport.width,height:300}});
  if(name==='mobile'){ await p.click('#burger'); await p.waitForTimeout(500); const d=await p.evaluate(()=>({txt:document.querySelector('#drawer').innerText,subVisible:document.querySelector('.mark-sub').getBoundingClientRect().height>0})); ok('drawer = Universer, Tankerne bag, Om (no Corporate)', /universer/i.test(d.txt) && /tankerne bag/i.test(d.txt) && /\bom\b/i.test(d.txt) && !/corporate/i.test(d.txt), d.txt); ok('descriptor visible while drawer open', d.subVisible); await p.screenshot({path:OUT+'s3-mobile-drawer.png',clip:{x:0,y:0,width:390,height:500}}); }
  // footer
  const f=await p.evaluate(()=>document.querySelector('footer').innerText); ok(name+' footer ok (no Corporate)', /Jon Bach/i.test(f) && !/corporate/i.test(f), f.slice(0,80));
  await ctx.close();
 }
 // BRAND object consistency in page
 const {ctx,p}=await open(b,'http://localhost:8123/',DESK,errs,'cfg');
 const cfg=await p.evaluate(()=>({d:BRAND.descriptor,st:BRAND.statement,a:BRAND.assets,h:document.querySelector('h1').innerText.replace(/\n/g,' ')}));
 ok('BRAND.descriptor matches title', html.includes(`— ${cfg.d.replace('&','&amp;')}</title>`)); ok('BRAND.statement = hero', cfg.st===cfg.h, cfg.h);
 ok('BRAND assets referenced in meta', html.includes(cfg.a.og.replace('assets/','https://jonbach.dk/assets/')) && html.includes(cfg.a.square.replace('assets/','https://jonbach.dk/assets/')));
 for(const f of Object.values(cfg.a)) ok('BRAND asset exists '+f, fs.existsSync(ROOT+f));
 await ctx.close();
 console.log('\nPASS',passes,'FAIL',fails.length,'\nERRORS:',errs.length?errs:'none'); await b.close(); })();
