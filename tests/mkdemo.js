/* bygger t/demo.html: forsiden med TESTDATA på to bøger (ikke bogtekst, ikke i leverancen) */
const fs=require('fs');
const SITE=require('path').resolve(__dirname,'..')+'/';
let d=fs.readFileSync(SITE+'assets/js/data.js','utf8');
const T='TESTDATA — ikke bogtekst. ';
const para=n=>Array.from({length:n},(_,i)=>T+'Dette afsnit findes kun for at teste layout, linjelængde og rulning i læsevisningen. '.repeat(4)).join('\n\n');
const add={'oliver-belonningen':{hook:[T+'Kort testkrog, linje ét.',T+'Testkrog, linje to.'],excerpt:para(8),synopsis:[T+'Testsynopsis, afsnit ét. '.repeat(5),T+'Testsynopsis, afsnit to. '.repeat(5)],audioUrl:'test.wav',audioDuration:'20 sek.'},
 'oliver-tolerancen':{synopsis:[T+'Kun synopsis på denne bog.']},
 'oliver-kontrollen':{excerpt:para(2)}};
for(const [id,f] of Object.entries(add)){ const i0=d.indexOf('"id":"'+id+'",'); if(i0<0) throw new Error(id); const k='"mechanismQuestion":'; const i1=d.indexOf(k,i0); d=d.slice(0,i1)+Object.entries(f).map(([a,b])=>JSON.stringify(a)+':'+JSON.stringify(b)).join(',')+','+d.slice(i1); }
let h=fs.readFileSync(SITE+'index.html','utf8');
let c=fs.readFileSync(SITE+'assets/js/catalog.js','utf8').replace("'/assets/audio/'","'/test-audio/'");
h=h.replace('<script src="/assets/js/data.js"></script>','<script>\n'+d.replace(/<\/script>/g,'<\\/script>')+'\n</script>').replace('<script src="/assets/js/catalog.js"></script>','<script>\n'+c+'\n</script>');
h=h.replace('<body>','<body><div style="position:fixed;z-index:999;left:0;bottom:0;background:#8a1c1c;color:#fff;font:12px sans-serif;padding:3px 8px">TESTDATA — lokal testversion, ikke publiceret</div>');
fs.writeFileSync(__dirname+'/.demo/demo.html',h);console.log('demo ok');
