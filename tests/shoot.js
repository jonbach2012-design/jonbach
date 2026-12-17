// usage: node shoot.js <rootDir> <port> <outDir>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,port,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.json':'application/json','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('nf');}else{r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d);}});}).listen(port);
(async()=>{const b=await chromium.launch();const log={};
for(const w of[1280,820,390]){const pg=await (await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'})).newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load resource/.test(m.text()))errs.push(m.text())});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 const base='http://localhost:'+port;
 for(const [n,u] of [['home','/'],['om','/om/'],['tb','/tankerne-bag/'],['bog','/?bog=oliver-belonningen'],['hash','/#oplev']]){
  await pg.goto(base+u);await pg.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>{i.loading='eager'});await Promise.all([...document.querySelectorAll('img')].map(i=>i.decode().catch(()=>0)));await document.fonts.ready;});await pg.waitForTimeout(2000);
  await pg.screenshot({path:`${out}/${n}-${w}.png`,fullPage:true,animations:'disabled'});
  log[n+w]=await pg.evaluate(()=>({links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),dialog:!!document.querySelector('dialog[open], .lb.open, #lb.open'),t:document.title}));
 }
 if(w<=820){await pg.goto(base+'/om/');await pg.waitForTimeout(600);await pg.click('#burger');await pg.waitForTimeout(800);await pg.screenshot({path:`${out}/drawer-${w}.png`,animations:'disabled'});}
 log['errs'+w]=errs;await pg.close();}
fs.writeFileSync(out+'/log.json',JSON.stringify(log,null,1));await b.close();srv.close();})();
