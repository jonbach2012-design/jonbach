/* ════════════════════════════════════════════════════════════
   DATA — her tilføjes brands, serier og bøger. Layoutkode skal ikke røres.

   BRANDS  (de fire litterære identiteter; rækkefølgen er visningsrækkefølgen)
     id, name, kind ('fiktion'|'non-fiktion'), identity [tre ord], statement (valgfri),
     accent      = grafik (streger, prikker)
     accentText  = tekst. SKAL give mindst 4,5:1 mod #0c0c0c og #141414
     accent2     = valgfri sekundær accent

   SERIES
     brand   : id fra BRANDS
     name, display (valgfri, blød orddeling ­), sub, blurb, genre, range
     face    : 'grot' (smal grotesk) | 'serif' | 'sans' (kraftig sans)  — seriens egen titeltypografi
     accent, accentText : valgfri accent for ét værk. Udeladt = arver brandets. accentText SKAL give mindst 4,5:1 mod #0c0c0c og #141414
     titleAccent : valgfri; de afsluttende bogstaver af titlen der farves med værkets accentText (kun hvis det er et suffiks af titlen)
     tema    : valgfri enkeltlinje om værkets gennemgående spørgsmål (vises i det tematiske kort på Tankerne bag)
     link    : valgfri {url, label} — diskret eksternt link under statuslinjen (åbner i samme fane)
     status  : {manuscript, cover, release} — udeladte felter vises ikke
                 manuscript: 'ide' | 'udvikling' | 'udkast' | 'faerdigt'
                 cover     : 'koncept' | 'endelig'
                 release   : 'planlagt' | 'udgivet'
               Sættes på serien; en bog kan overstyre enkelte felter med eget status-objekt.
               Visningen afledes automatisk (laveste trin blandt de synlige bøger).
     order   : valgfri sortering inden for brandet (ellers rækkefølgen i listen)
     module  : valgfri 'A' = tving hylde-layoutet (Modul A) også ved én bog; ellers vælges automatisk
     visible : false skjuler serien
     progression : valgfri liste [[titel, spørgsmål], …]

   BOOKS (i books)
     n (bindnummer, romertal), title, theme (nøgleord), text [linjer = synopsis],
     cover (filnavn i assets/covers/ — udelades der, vises et typografisk kort),
     ratio (kun hvis forsiden ikke er 2:3), alt, wip (true = 'Arbejdstitel'), visible (false skjuler bogen)

     BOGDIALOG — valgfrie felter på en bog. En handling vises KUN når feltet har reelt indhold:
       hook          kort fængende tekst (streng eller liste af linjer). Udeladt = text bruges
       synopsis      godkendt offentlig synopsis (streng eller liste af afsnit)  → knappen »Læs synopsis«
       excerpt       godkendt, autentisk uddrag fra manuskriptet (ca. 300–600 ord). Streng med tom linje mellem afsnit, eller liste af afsnit → knappen »Læs en forsmag«. Ingen opdigtede eller genererede tekster
       audioUrl      filnavn i assets/audio/   (kræver også audioDuration, fx '5 min.')   → »Lyt til essay · 5 min.«
       audioDuration den faktiske varighed som tekst
       mechanismQuestion  ét spørgsmål (tekst) → vises kun i bogdialogen, sidst, under overskriften »Mekanismen bag fortællingen« (non-fiktion: »Det centrale spørgsmål«), i TEB-amber. Ikke i kataloget.
                     Er tebUrl sat, står linket til TEB-mekanismen i samme blok.
       tebUrl        https-adresse til en konkret, eksisterende TEB-side  → »Udforsk mekanismen på TEB«
       tebLabel      valgfri tekst til TEB-linket

   Layout vælges automatisk: 1 synlig bog = Modul B (stor forside), flere = Modul A (hylde).
   ════════════════════════════════════════════════════════════ */
/* Moderbrand. Descriptoren sættes i headeren herfra (HTML'en har samme tekst som fallback).
   Metadata i <head> er statisk (crawlere kører ikke JS) og skal afspejle disse værdier. */
const BRAND = {
  name:'Jon Bach',
  descriptor:'Forfatter & SystemTænker',
  statement:'Det, vi skaber. Det, der former os.',
  assets:{ master:'assets/brand/jonbach-brand-v3.jpg', og:'assets/brand/jonbach-brand-og-v4.jpg', square:'assets/brand/jonbach-brand-square-v3.jpg' }
};

const BRANDS = [
  { id:'system-noir', name:'System Noir', kind:'fiktion', identity:['Præcis','Uundgåelig','Nådesløs'],
    statement:'Forbrydelsen er symptomet. Systemet er historien.',
    accent:'#B94F60', accentText:'#DE5B69' },
  { id:'romaner', name:'Romaner', kind:'fiktion', identity:['Menneskelig','Reflekterende','Samfundsorienteret'],
    accent:'#8C9CA8', accentText:'#8C9CA8' },
  { id:'satire', name:'Satire', kind:'fiktion', identity:['Provokerende','Absurd','Respektløs'],
    accent:'#29C7C4', accentText:'#29C7C4', accent2:'#ED3992' },
  { id:'non-fiktion', name:'Non-fiktion', kind:'non-fiktion', identity:['Analytisk','Intellektuel','Visionær'],
    accent:'#9294CE', accentText:'#9294CE' }
];

const SERIES = [
  { id:'familien-kjaer', brand:'system-noir', name:'Familien Kjær', genre:'Krimi', face:'grot', tema:'Magt og afhængighed i nære relationer.',
    blurb:'Intim og psykologisk. Relationer og hverdagsmiljøer. Det skjulte i det almindelige.',
    status:{cover:'koncept'}, range:'Bind I–IV',
    books:[
      {n:'I',  title:'Bundfaldet',  theme:'Usynlighed',   cover:'bundfaldet.jpg',  alt:'Mand og gul labrador på kanten af et gammelt grusgravslandskab ved solnedgang'},
      {n:'II', title:'Vedbenden',   theme:'Afhængighed',  cover:'vedbenden.jpg',   alt:'Hvid villa overgroet af vedbend med afskallet puds'},
      {n:'III',title:'Tarantellen', theme:'Indflydelse',  cover:'tarantellen.jpg', alt:'Tarantel i et glasterrarium bag et underskrevet gældsbrev'},
      {n:'IV', title:'Høsten',      theme:'Moral · fællesskab', cover:'hosten.jpg', alt:'To mænd skåler i uklar æblemost foran en gammel æblepresse'}
    ]},
  { id:'menneskearkitekten', brand:'system-noir', name:'Menneskearkitekten', display:'Menneske­arkitekten', genre:'Krimi', face:'serif', tema:'Hvordan systemer former mennesket.',
    blurb:'Monumental og systemisk. Institutioner, magt og systemer. Mennesket underordnet systemet.',
    status:{cover:'koncept'}, range:'Bind I–V',
    books:[
      {n:'I',  title:'Stutteriet',  theme:'Dressur',      cover:'stutteriet.jpg',   alt:'Mørk staldgang med redskaber og en fjern figur'},
      {n:'II', title:'Kuren',       theme:'Behandling',   cover:'kuren.jpg',        alt:'Moderne institution i islandsk lavalandskab under nordlys'},
      {n:'III',title:'Forædlingen', theme:'Formgivning',  cover:'foraedlingen.jpg', alt:'Kvindefigur klippet i en hæk foran en oplyst villa'},
      {n:'IV', title:'Renselsen',   theme:'Legitimering', cover:'renselsen.jpg',    alt:'Tom talerstol under et banner foran en menneskemængde med lysende telefoner'},
      {n:'V',  title:'Skabelsen',   theme:'Det unødvendige menneske', cover:'skabelsen.jpg', alt:'Svømmehal om natten med en grøn performance-skærm'}
    ]},
  { id:'de-ensomme', brand:'system-noir', name:'De Ensomme', genre:'Krimi', face:'serif', module:'A', tema:'Menneskelig sårbarhed som forretningsmodel.',
    sub:'Absurd kriminalitet. Troværdige mennesker. Alvorlige konsekvenser.',
    blurb:'Brutal og grænseoverskridende. Ensomhed, tilhørsforhold og organiseret kriminalitet. Mennesket som handelsvare.',
    status:{manuscript:'faerdigt'}, range:'Bind I',
    books:[ {n:'I', title:'Kyllingefangeren', theme:'Tilhørsforhold',
      text:['Da fugleinfluenzaen rammer Nordjylland, ser kyllingefangeren René en forretningsmulighed. Men i mødet med international organiseret kriminalitet opdager han, at frihed har en pris.','En samfundskritisk kriminalroman om grådighed, ensomhed og behovet for at være nogen for nogen. Fortalt med nordjysk tørhed og kulsort humor.'],
      cover:'de-ensomme-kyllingefangeren.jpg', alt:'Kyllingefangeren, De Ensomme bind I — en sammenkrøbet kylling i en lysstribe, skyggen af en mand bag den'} ]},
  { id:'oliver', brand:'romaner', name:'Oliver fra Lyngby', sub:'Den Kognitive Gæld', genre:'Romantrilogi', face:'serif',
    tema:'Prisen for komfort.',
    blurb:'Eksistentiel og teknologisk. Ambition, komfort og afhængighed. Når succes bliver frihedens største trussel.', status:{manuscript:'udvikling'}, range:'Bind I–III',
    books:[
      {n:'I',   title:'Belønningen', theme:'Acceleration', cover:'oliver-belonningen.jpg', alt:'Belønningen, Oliver fra Lyngby bind I — mand set bagfra på en villavej i skumringen, oplyst kontor i vinduet'},
      {n:'II',  title:'Tolerancen', theme:'Afhængighed', cover:'oliver-tolerancen.jpg',  alt:'Tolerancen, Oliver fra Lyngby bind II — udmattet mand i en kontorstol bag glasvæg'},
      {n:'III', title:'Kontrollen', theme:'Handlefrihed', cover:'oliver-kontrollen.jpg',  alt:'Kontrollen, Oliver fra Lyngby bind III — mand der sidder på en bådebro ved en sø i tusmørke'}
    ]},
  { id:'anders', brand:'romaner', name:'Anders', genre:'Roman', face:'serif',
    tema:'Prisen for kompleksitet.',
    blurb:'Hverdagsnær og samfundskritisk. Effektivisering, absurditet og afmagt. Menneskets kamp for at genvinde handlekraft.', status:{manuscript:'udvikling'}, range:'Del I–III',
    books:[
      {n:'I',   title:'Skrøbeligheden', theme:'Kompleksitet', cover:'anders-besvaerligt.jpg', alt:'Forside: Hvorfor er alt blevet så besværligt? — mand på en stige med en smart-pære og en manual'},
      {n:'II',  title:'Sporet', theme:'Effektivisering', cover:'anders-effektivt.jpg',   alt:'Forside: Hvorfor skal alt være så effektivt? — tomt kontor foran en industrirobot'},
      {n:'III', title:'Exit', theme:'Demokrati', cover:'anders-noget.jpg',       alt:'Forside: Hvorfor gør de ikke bare noget? — tomt mødebord med en lærredsstol for bordenden'}
    ]},
  { id:'how-the-fuck', brand:'satire', name:'How the Fuck', sub:'En international satirerejse i magtens bizarre virkelighed', genre:'Satire · små fortællinger', face:'grot', tema:'Institutionel absurditet.',
    blurb:'Skarp og respektløs samfundssatire. Magt, tillid og institutionelt vanvid. Når virkeligheden overgår satiren. Om magt, tillid og kollektiv idioti.',
    status:{manuscript:'udvikling'}, range:'',
    books:[ {n:'', title:'How the Fuck', cover:'how-the-fuck.jpg', ratio:'977 / 1609', alt:'How the Fuck — en international satirerejse i magtens bizarre virkelighed. Skråtstillet cyan titel på sort baggrund'} ]},
  { id:'the-choice-trilogy', brand:'non-fiktion', name:'The Choice Trilogy', genre:'Trilogi', face:'serif', tema:'Tab og genvinding af valgfrihed.',
    blurb:'', status:{cover:'koncept'}, range:'Bind I–III',
    progression:[['The Field','Hvem arver mulighederne?'],['The Switch','Hvem kontrollerer vores valgmuligheder?'],['The Rebuild','Hvordan genskaber vi reel valgfrihed?']],
    books:[
      {n:'I',   title:'The Field',   text:['Arv, ejerskab og ulige muligheder.','Fortidens fordeling former fremtidens vindere.','Hvem får retten til at bygge videre?'], cover:'the-field.jpg',   alt:'The Field — Who Gets to Inherit the Future? Egetræ og gård på en pløjet mark i solnedgang, en lysende DNA-streng på himlen'},
      {n:'II',  title:'The Switch',  text:['Teknologi, afhængighed og kontrol.','Adgang erstatter ejerskab, og bekvemmelighed skaber magt.','Frihed kræver muligheden for at vælge fra.'], cover:'the-switch.jpg',  alt:'The Switch — How to Stay Free in a World You Have to Rent. Gylden tænd/sluk-knap med printbane-linjer på mørk baggrund'},
      {n:'III', title:'The Rebuild', text:['Institutioner, handlekraft og fælles løsninger.','Fra koncentreret magt til reel valgfrihed.','Fremtiden skal kunne formes af flere.'], cover:'the-rebuild.jpg', alt:'The Rebuild — How We Make Choice Possible Again. En hånd bærer en lysende gylden bygning foran en mørk skyline'}
    ]},
  { id:'the-engines-behind', brand:'non-fiktion', name:'The Engines Behind', genre:'Trilogi', face:'serif', tema:'Mekanismerne bag kapabilitet og magt.',
    blurb:'', status:{cover:'koncept'}, range:'Bind I–III',
    link:{ url:'https://theenginesbehind.com/', label:'Udforsk The Engines Behind' },
    progression:[['Fragility','Hvorfor producerer styrken sin egen svaghed?'],['The Trace','Hvordan bygger vi os til uafhængighed?'],['Exit','Hvem vogter porten?']],
    books:[
      {n:'I',   title:'Fragility',  text:['Effektivitet, afhængighed og sårbarhed.'], cover:'engines-fragility.jpg', alt:'Fragility — første bind af The Engines Behind'},
      {n:'II',  title:'The Trace',  text:['Læring, koordination og kapabilitet.'],    cover:'engines-trace.jpg',     alt:'The Trace — andet bind af The Engines Behind'},
      {n:'III', title:'Exit',       text:['Ejerskab, magt og handlefrihed.'],         cover:'engines-exit.jpg',      alt:'Exit — tredje bind af The Engines Behind'}
    ]},
  { id:'paavirket', brand:'non-fiktion', name:'Påvirket', face:'sans', tema:'Menneskets påvirkelighed.', titleAccent:'et', accent:'#A99BDF', accentText:'#A99BDF',
    sub:'Rus. Mennesker. Mekanismer.',
    blurb:'Når belønning bliver til afhængighed. Når små beslutninger får store konsekvenser. Når mennesket mister kontrollen over egne valg. Bogen undersøger de menneskelige mekanismer bag afhængighed, påvirkning og selvbestemmelse.',
    status:{manuscript:'udvikling'},
    books:[ {n:'', title:'Påvirket', cover:'paavirket.jpg', ratio:'408 / 579', alt:'PÅVIRKET — Rus. Mennesker. Mekanismer. Kraftig sans-titel, PÅVIRK i elfenben og ET i lilla'} ]}
];
/* ═══════════════════════ slut på data ═══════════════════════ */
