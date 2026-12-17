const { chromium } = require('playwright'); const fs=require('fs');
const FD=require('path').join(__dirname,'node_modules','@fontsource')+'/';
const faces=[['Bebas Neue','bebas-neue','400','normal'],['Cormorant Garamond','cormorant-garamond','400','normal'],['Cormorant Garamond','cormorant-garamond','500','normal'],['Cormorant Garamond','cormorant-garamond','600','normal'],['Cormorant Garamond','cormorant-garamond','400','italic'],['Cormorant Garamond','cormorant-garamond','500','italic'],['IBM Plex Sans','ibm-plex-sans','300','normal'],['IBM Plex Sans','ibm-plex-sans','400','normal'],['IBM Plex Sans','ibm-plex-sans','500','normal'],['IBM Plex Sans','ibm-plex-sans','700','normal']];
const css=faces.map(([fam,slug,w,st])=>`@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};src:url(https://fonts.gstatic.com/local/${slug}-latin-${w}-${st}.woff2) format('woff2')}`).join('\n');
async function wire(ctx){
  await ctx.route('https://fonts.googleapis.com/**', r=>r.fulfill({status:200,contentType:'text/css',body:css}));
  await ctx.route('https://fonts.gstatic.com/local/**', r=>{ const f=r.request().url().split('/local/')[1]; const slug=f.replace(/-latin-.*/,''); r.fulfill({status:200,contentType:'font/woff2',body:fs.readFileSync(FD+slug+'/files/'+f)}); });
}
const MOBILE={viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true};
const DESK={viewport:{width:1440,height:900}};
async function open(b, url, opts, errs, tag){
  const ctx = await b.newContext({reducedMotion:'reduce',...opts}); await wire(ctx); const p = await ctx.newPage();
  p.on('console', m => { if(m.type()==='error') errs.push(tag+': '+m.text()); });
  p.on('pageerror', e => errs.push(tag+' pageerror: '+e.message));
  p.on('requestfailed', r => errs.push(tag+' reqfail: '+r.url().slice(0,90)));
  await p.goto(url, {waitUntil:'networkidle', timeout:30000}).catch(e=>errs.push('goto '+e.message));
  await p.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')));
  return {ctx,p};
}
module.exports={chromium,open,MOBILE,DESK,OUT:(()=>{const d=__dirname+'/out/';require('fs').mkdirSync(d,{recursive:true});return d})()};
