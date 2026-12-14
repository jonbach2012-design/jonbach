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
     id (stabilt bog-id: serie-id + titel-slug; titlen er matchnøgle)
     n (bindnummer, romertal), title, theme (nøgleord), text [linjer = synopsis],
     cover (filnavn i assets/covers/ — udelades der, vises et typografisk kort),
     ratio (kun hvis forsiden ikke er 2:3), alt, wip (true = 'Arbejdstitel'), visible (false skjuler bogen)

     BOGDIALOG — valgfrie felter på en bog. En handling vises KUN når feltet har reelt indhold:
       hook          kort fængende tekst (streng eller liste af linjer). Udeladt = text bruges
       synopsisDraft true = foreløbig synopsis: vises IKKE i produktion, kun med ?kladde. Fjern feltet efter godkendelse
       synopsis      godkendt offentlig synopsis (streng eller liste af afsnit)  → knappen »Læs synopsis«
       excerpt       godkendt, autentisk uddrag fra manuskriptet (ca. 300–600 ord). Streng med tom linje mellem afsnit, eller liste af afsnit → knappen »Læs en forsmag«. Ingen opdigtede eller genererede tekster
       audioUrl      filnavn i assets/audio/   (kræver også audioDuration, fx '5 min.')   → »Lyt til essay · 5 min.«
       audioDuration den faktiske varighed som tekst
       mechanismQuestion  ét spørgsmål (tekst) → vises kun i bogdialogen, sidst, under overskriften »Mekanismen bag fortællingen« (satire: »Mekanismen bag satiren«, non-fiktion: »Det centrale spørgsmål«), i TEB-amber. Ikke i kataloget.
                     Linket i samme blok går som standard til TEB's forside (»THE ENGINES BEHIND ↗«); er tebUrl sat (verificeret dybt link), bruges den i stedet.
       mechanismDraft true = foreløbigt spørgsmål: vises IKKE i produktion, kun med ?kladde i adressen (gennemsyn). Fjern feltet når spørgsmålet er godkendt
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
      {n:'I',  id:'familien-kjaer-bundfaldet', synopsis:["Dan Kjær er kommunal gartner i Aalborg. Han passer byens grønne områder, går tur med sin labrador Charlie og rydder op efter andre. Der er også mennesker, han mener, byen ville være bedre tjent uden. Når de forsvinder, er der næsten ingen, der spørger efter dem.", "Men en søster nægter at opgive sin forsvundne bror, og en nærpolitibetjent ligger inde med oplysninger, ingen har taget alvorligt. Da en ung kvinde fra Hasseris forsvinder, sætter byen pludselig alt ind på at finde hende.", "I en velanset nordjysk familie begynder det at gå op for nogen, at Dan måske har lyttet lidt for godt efter ved søndagsmiddagen."], title:'Bundfaldet', mechanismQuestion:"Hvem bestemmer, hvilke mennesker der tæller?",  theme:'Usynlighed',   cover:'bundfaldet.jpg',  alt:'Mand og gul labrador på kanten af et gammelt grusgravslandskab ved solnedgang'},
      {n:'II', id:'familien-kjaer-vedbenden', synopsis:["Katrine Kjær er den, man ringer til, når noget går galt. Efter Dans anholdelse forsøger hun at holde sammen på både familien og dens VVS-virksomhed. Hun sørger for, at regningerne bliver betalt, konflikterne løst, og at ingen står alene med deres problemer.", "Det er svært ikke at være taknemmelig. Det er endnu sværere at sige nej.", "Efterhånden bliver hendes hjælp en forudsætning for, at andre kan få deres liv til at fungere. Men hvad sker der med dem, der forsøger at klare sig uden hende? En psykologisk krimi om den form for magt, der sjældent ligner en forbrydelse."], title:'Vedbenden', mechanismQuestion:"Hvornår bliver hjælpsomhed en form for magt?",   theme:'Afhængighed',  cover:'vedbenden.jpg',   alt:'Hvid villa overgroet af vedbend med afskallet puds'},
      {n:'III',id:'familien-kjaer-tarantellen', synopsis:["Dan Kjær har lært at vente. Hvor han tidligere handlede på sine impulser, er han begyndt at iagttage andre mennesker og lade dem træffe deres egne beslutninger. Eller i hvert fald lade dem tro, at de gør det.", "Katrine er vant til at have overblik og kontrollere de relationer, hendes familie og forretninger afhænger af. Da en økonomisk sag omkring virksomheden Nordgrid tager form, møder hun modstand, hun ikke længere kan organisere sig ud af.", "I familien Kjær er det ikke nødvendigvis den, der handler, som har den største magt. Og det er heller ikke altid den, der handler, som har valgt."], title:'Tarantellen', mechanismQuestion:"Hvem bærer ansvaret, når vi former andres valg?", theme:'Indflydelse',  cover:'tarantellen.jpg', alt:'Tarantel i et glasterrarium bag et underskrevet gældsbrev'},
      {n:'IV', id:'familien-kjaer-hosten', synopsis:["Dan og Ludovic deler en interesse for æbler, håndværk og et liv, hvor de selv bestemmer. En mostvirksomhed kunne blive begyndelsen på noget andet end det, de hidtil har kendt.", "Men et nyt liv er ikke det samme som en ny fortid. Gamle forbindelser til kriminelle miljøer trækker dem ind i konflikter, hvor loyalitet og egeninteresse ikke længere peger i samme retning.", "For første gang har Dan måske noget, han ikke vil miste. Spørgsmålet er, om det er muligt at bygge et anstændigt liv sammen med et andet menneske, når man begge har gjort ting, der ikke kan gøres om."], title:'Høsten', mechanismQuestion:"Kan vi skabe et nyt liv uden at arve konsekvenserne af det gamle?",      theme:'Moral · fællesskab', cover:'hosten.jpg', alt:'To mænd skåler i uklar æblemost foran en gammel æblepresse'}
    ]},
  { id:'menneskearkitekten', brand:'system-noir', name:'Menneskearkitekten', display:'Menneske­arkitekten', genre:'Krimi', face:'serif', tema:'Hvordan systemer former mennesket.',
    blurb:'Monumental og systemisk. Institutioner, magt og systemer. Mennesket underordnet systemet.',
    status:{cover:'koncept'}, range:'Bind I–V',
    books:[
      {n:'I',  id:'menneskearkitekten-stutteriet', synopsis:["Camilla Gammelgaard er controller. Da hun får til opgave at gennemgå regnskaberne hos den succesfulde landskabsarkitekt Niels Ólafur Lindholm, finder hun en faktura, hun ikke kan få til at passe. Det burde være en banal afvigelse.", "Niels er en mand med blik for skønhed, orden og menneskets muligheder. På hans families stutteri møder Camilla en verden, hvor selv det mindste har sin rette plads. Også mennesker.", "Mens en stor virksomhedshandel nærmer sig, vokser uroen bag de smukke facader. Camilla må afgøre, hvor langt hun vil gå for at forstå den mand, hun både beundrer og har grund til at frygte."], title:'Stutteriet', mechanismQuestion:"Hvornår bliver omsorg til kontrol?",  theme:'Dressur',      cover:'stutteriet.jpg',   alt:'Mørk staldgang med redskaber og en fjern figur'},
      {n:'II', id:'menneskearkitekten-kuren', synopsis:["Midt i det islandske lavalandskab åbner HRAUN, et eksklusivt kursted, hvor gæsterne finder ro, søvn og en vej tilbage til livet. Niels Ólafur Lindholms idé om menneskelig udvikling har fået nye rammer, og Camilla er med til at gøre den til en forretning.", "Behandlingen virker overbevisende. Men bag de smukke bygninger og den faglige autoritet foregår et forsøg, som gæsterne ikke nødvendigvis forstår rækkevidden af.", "Da en medarbejder dør, begynder gamle spørgsmål at vende tilbage. Hvad er det egentlig, patienterne bliver befriet for? Og hvem har retten til at beslutte, hvilken del af et menneske der bør fjernes?"], title:'Kuren', mechanismQuestion:"Hvem bestemmer, hvornår et menneske er raskt?",       theme:'Behandling',   cover:'kuren.jpg',        alt:'Moderne institution i islandsk lavalandskab under nordlys'},
      {n:'III',id:'menneskearkitekten-foraedlingen', synopsis:["Med sin bog Menneskearkitekten bliver Niels Ólafur Lindholm en offentlig stemme for menneskelig dannelse. Hans tanker tiltrækker mennesker, der længes efter retning, og institutioner, der efterspørger resultater. Det, der begyndte som en personlig filosofi, kan nu nå langt flere.", "Camilla Gammelgaard ser mulighederne i at gøre idéerne til en organisation og en teknologi, der ikke er afhængig af én mand. Niels ser noget andet: en verden, der omsider har forstået ham.", "Mens en kreds af hengivne tilhængere vokser, bliver spørgsmålet om ansvar stadig vanskeligere at besvare. Hvem ejer en idé, når andre begynder at handle på den?"], title:'Forædlingen', mechanismQuestion:"Hvem har retten til at definere det ideelle menneske?", theme:'Formgivning',  cover:'foraedlingen.jpg', alt:'Kvindefigur klippet i en hæk foran en oplyst villa'},
      {n:'IV', id:'menneskearkitekten-renselsen', synopsis:["Niels Ólafur Lindholm står foran et politisk gennembrud. Hans bevægelse lover et samfund, der tør tage menneskelig udvikling alvorligt, og hans tilhængere ser i ham en mulighed for forandring.", "Samtidig samler efterforskeren Jakob Styrishave og hans kollega spor fra et årelangt forløb, hvor økonomiske interesser, dødsfald og en tilsyneladende respektabel familiehistorie er filtret sammen. Et gammelt stutteri bliver igen centralt.", "Camilla har sine egne grunde til at beskytte det, hun har bygget. Men jo større organisationen bliver, desto vanskeligere bliver det at finde et menneske, der vil tage ansvaret for, hvad den har gjort."], title:'Renselsen', mechanismQuestion:"Hvem stilles til ansvar, når systemet beskytter sig selv?",   theme:'Legitimering', cover:'renselsen.jpg',    alt:'Tom talerstol under et banner foran en menneskemængde med lysende telefoner'},
      {n:'V',  id:'menneskearkitekten-skabelsen', synopsis:["Den svenske industrimand Axel Vinter har en vision om teknologi, der ikke blot hjælper mennesker, men forandrer deres muligheder for at leve. Neurologiske behandlinger giver patienter funktioner tilbage, som de frygtede at have mistet for altid. Resultaterne er svære at argumentere imod.", "Camilla Gammelgaard ser et lovende partnerskab. Men i takt med at teknologien breder sig, vokser også tvivlen om, hvad den egentlig ændrer. For hvem bestemmer, hvornår en forbedring er en forbedring?", "I et samfund, der bliver stadig mere afhængigt af en virksomheds succes, bliver det vanskeligere at sætte grænser for den. Det er ikke længere nok at spørge, hvem der skaber mennesket. Vi må også spørge, hvem der skaber dets ønsker."], title:'Skabelsen', mechanismQuestion:"Hvad sker der, når systemet ikke længere har brug for sin skaber?",   theme:'Det unødvendige menneske', cover:'skabelsen.jpg', alt:'Svømmehal om natten med en grøn performance-skærm'}
    ]},
  { id:'de-ensomme', brand:'system-noir', name:'De Ensomme', genre:'Krimi', face:'serif', module:'A', tema:'Menneskelig sårbarhed som forretningsmodel.',
    sub:'Absurd kriminalitet. Troværdige mennesker. Alvorlige konsekvenser.',
    blurb:'Brutal og grænseoverskridende. Ensomhed, tilhørsforhold og organiseret kriminalitet. Mennesket som handelsvare.',
    status:{manuscript:'faerdigt'}, range:'Bind I',
    books:[ {n:'I', id:'de-ensomme-kyllingefangeren', synopsis:["René fanger kyllinger om natten og dyrker roser om dagen. Han har lagt sin fortid som narkohandler bag sig og skabt et liv uden unødige forpligtelser. Hans unge kollega Kasper drømmer om at blive lastbilchauffør og berømt på TikTok med kanalen »Kyllinger og Kællinger«.", "Da fugleinfluenzaen rammer Danmark, bliver Renés branchekendskab pludselig værdifuldt for mennesker, der har helt andre interesser end fjerkræ. En vognmand findes død, og et netværk af økonomisk kriminalitet begynder at vise sig.", "René har altid været god til at se en mulighed. Denne gang risikerer han at miste de få mennesker, han faktisk holder af."], title:'Kyllingefangeren', mechanismQuestion:"Hvad sker der, når kriminaliteten tilbyder det fællesskab, samfundet ikke formår at skabe?", theme:'Tilhørsforhold',
      text:['Da fugleinfluenzaen rammer Nordjylland, ser kyllingefangeren René en forretningsmulighed. Men i mødet med international organiseret kriminalitet opdager han, at frihed har en pris.','En samfundskritisk kriminalroman om grådighed, ensomhed og behovet for at være nogen for nogen. Fortalt med nordjysk tørhed og kulsort humor.'],
      cover:'de-ensomme-kyllingefangeren.jpg', alt:'Kyllingefangeren, De Ensomme bind I — en sammenkrøbet kylling i en lysstribe, skyggen af en mand bag den'} ]},
  { id:'oliver', brand:'romaner', name:'Oliver fra Lyngby', sub:'Den Kognitive Gæld', genre:'Romantrilogi', face:'serif',
    tema:'Prisen for komfort.',
    blurb:'Eksistentiel og teknologisk. Ambition, komfort og afhængighed. Når succes bliver frihedens største trussel.', status:{manuscript:'udvikling'}, range:'Bind I–III',
    books:[
      {n:'I',   id:'oliver-belonningen', synopsis:["Oliver har et godt liv i Lyngby og en karriere i finansverdenen. Da han opdager, hvad kunstig intelligens kan gøre for hans arbejde, begynder tingene for alvor at gå stærkt. Opgaver, der tidligere tog måneder, kan nu løses på få dage. Hans kolleger er imponerede, og ledelsen ser nye muligheder.", "Oliver bruger den samme tilgang på resten af sit liv: økonomien, kroppen og hverdagen med Lise. Hvorfor acceptere besvær, når det kan fjernes?", "For Oliver er teknologien ikke en trussel. Den er det bedste, der er sket for ham. Og netop derfor er der så lidt, der får ham til at overveje, hvad han er ved at give afkald på."], title:'Belønningen', mechanismQuestion:"Hvornår bliver større kapacitet til mindre frihed?", theme:'Acceleration', cover:'oliver-belonningen.jpg', alt:'Belønningen, Oliver fra Lyngby bind I — mand set bagfra på en villavej i skumringen, oplyst kontor i vinduet'},
      {n:'II',  id:'oliver-tolerancen', synopsis:["Oliver er blevet den, organisationen ikke kan undvære. Det, han før leverede som en ekstraordinær præstation, forventes nu hver uge. Afdelingen er blevet mindre, systemerne mere avancerede, og hans egne ambitioner større.", "Han investerer, automatiserer og effektiviserer. Alligevel er der stadig mindre plads til det langsomme, det upræcise og det, der ikke kan beregnes. Også i hans liv med Lise.", "Oliver har gode grunde til at fortsætte. De værktøjer, han har taget i brug, giver ham stadig en reel fordel. Men han er begyndt at bygge et liv, hvor det ikke længere er en realistisk mulighed at undvære dem."], title:'Tolerancen', mechanismQuestion:"Hvad mister vi, når vi ikke længere kan undvære det, der gør os stærkere?", theme:'Afhængighed', cover:'oliver-tolerancen.jpg',  alt:'Tolerancen, Oliver fra Lyngby bind II — udmattet mand i en kontorstol bag glasvæg'},
      {n:'III', id:'oliver-kontrollen', synopsis:["Oliver vil være fri. Fri af arbejdet, af bureaukratiet og af den tid, andre mennesker lægger beslag på. Med automatiserede investeringer og intelligente systemer synes han endelig at have fundet vejen til selv at bestemme.", "Hans teknologiske løsninger kan nu handle på hans vegne. De kender hans mål, overvåger mulighederne og træffer beslutninger hurtigere, end han selv kan. Det er den logiske forlængelse af alt det, der hidtil har gjort ham succesfuld.", "Men da hans forestilling om frihed bliver sat på prøve, må Oliver konfrontere en ubehagelig forskel: at have adgang til en enorm kapacitet er ikke nødvendigvis det samme som selv at have kontrollen."], title:'Kontrollen', mechanismQuestion:"Hvem træffer egentlig beslutningen, når vi har automatiseret vores valg?", theme:'Handlefrihed', cover:'oliver-kontrollen.jpg',  alt:'Kontrollen, Oliver fra Lyngby bind III — mand der sidder på en bådebro ved en sø i tusmørke'}
    ]},
  { id:'anders', brand:'romaner', name:'Anders', genre:'Roman', face:'serif',
    tema:'Prisen for kompleksitet.',
    blurb:'Hverdagsnær og samfundskritisk. Effektivisering, absurditet og afmagt. Menneskets kamp for at genvinde handlekraft.', status:{manuscript:'udvikling'}, range:'Del I–III',
    books:[
      {n:'I',   id:'anders-skrobeligheden', synopsis:["Anders forsøger bare at få tingene til at fungere. På arbejdet er systemerne blevet mere avancerede, kravene flere og de gamle løsninger sværere at finde. Derhjemme kan selv en pære kræve en vejledning.", "Han har efterhånden en god idé om, hvem der er skyld i det hele. Reglerne, IT-afdelingen, ledelsen og alle dem, der har glemt, hvordan virkeligheden ser ud. Men hver gang han undersøger en forklaring nærmere, opdager han, at den ikke helt holder.", "En hverdagsroman om arbejde, familie og den mærkelige oplevelse af at leve i en verden, hvor alle forsøger at gøre tingene smartere, mens det hele bliver mere besværligt."], title:'Skrøbeligheden', mechanismQuestion:"Hvordan kan fornuftige beslutninger tilsammen skabe et ufornuftigt system?", theme:'Kompleksitet', cover:'anders-besvaerligt.jpg', alt:'Forside: Hvorfor er alt blevet så besværligt? — mand på en stige med en smart-pære og en manual'},
      {n:'II',  id:'anders-sporet', synopsis:["Anders har fået nok af problemer, der bliver forklaret, men aldrig løst. Nu vil han selv gøre noget. Han arbejder for bedre koordinering, standardisering og automatisering, og løsningerne begynder faktisk at virke.", "Robotten er hurtigere. Regnearket viser besparelser. Organisationen har fået præcis det, den bad om. Alligevel opstår der problemer, som de nye systemer ikke kan håndtere, og som de mennesker, man før havde brug for, kunne løse uden at tænke nærmere over det.", "Anders må lære at skelne mellem det unødvendige arbejde, han gerne vil fjerne, og den menneskelige kunnen, han måske samtidig er ved at miste."], title:'Sporet', mechanismQuestion:"Hvad mister vi, når vi gør alting mere effektivt?", theme:'Effektivisering', cover:'anders-effektivt.jpg',   alt:'Forside: Hvorfor skal alt være så effektivt? — tomt kontor foran en industrirobot'},
      {n:'III', id:'anders-exit', synopsis:["Anders har erfaret, hvor svært det er at ændre systemer indefra. Uden for virksomheden møder han den samme frustration: mennesker, der føler sig magtesløse, og politikere, der lover at give dem kontrollen tilbage.", "I en offentlig debat, hvor de enkle svar får opmærksomheden, opdager han også, hvor fristende det er selv at levere dem. Marianne holder ham fast på et mere jordnært spørgsmål: Hjælper det egentlig nogen?", "Anders må finde ud af, om forandring kræver, at nogen tager magten, eller at flere mennesker bliver i stand til selv at handle. En samfundsroman om vrede, fællesskab og den vanskelige vej fra kritik til reel indflydelse."], title:'Exit', mechanismQuestion:"Hvordan genvinder vi handlekraft uden blot at give magten til andre?", theme:'Demokrati', cover:'anders-noget.jpg',       alt:'Forside: Hvorfor gør de ikke bare noget? — tomt mødebord med en lærredsstol for bordenden'}
    ]},
  { id:'how-the-fuck', brand:'satire', name:'How the Fuck', sub:'En international satirerejse i magtens bizarre virkelighed', genre:'Satire · små fortællinger', face:'grot', tema:'Magtens og institutionernes absurditet.',
    blurb:'Når fornuften producerer vanvid. Magt, tillid og institutionel absurditet. Virkeligheden som sin egen satire.',
    status:{manuscript:'udvikling'}, range:'',
    books:[ {n:'', id:'how-the-fuck-how-the-fuck', synopsis:["En almindelig medarbejder skal dokumentere sine kompetencer, overholde procedurer og stå til ansvar for sine fejl. Højere oppe i systemet synes reglerne undertiden at være nogle helt andre.", "Med den fiktive Henrik som jordnær indgang til en international række af bizarre institutionelle paradokser undersøger HOW THE FUCK, hvordan magt tildeles, tillid fordeles og ansvar forsvinder. Her møder politisk og økonomisk virkelighed en hverdagslogik, der sjældent får det hele til at give mening.", "Det er fristende at grine af de mennesker, der sidder ved roret. Men det mest interessante er måske, hvordan de kom derop — og hvorfor systemerne omkring dem fortsætter med at belønne dem."], title:'How the Fuck', mechanismQuestion:"Hvorfor skal mennesker med mindst magt bevise mest, mens mennesker med størst magt slipper med mindst?", cover:'how-the-fuck.jpg', ratio:'977 / 1609', alt:'How the Fuck — en international satirerejse i magtens bizarre virkelighed. Skråtstillet cyan titel på sort baggrund'} ]},
  { id:'the-choice-trilogy', brand:'non-fiktion', name:'The Choice Trilogy', genre:'Trilogi', face:'serif', tema:'Arv, valgfrihed og genopbygning.',
    blurb:'', status:{cover:'koncept'}, range:'Bind I–III',
    progression:[['The Field','Hvem arver mulighederne?'],['The Switch','Hvem kontrollerer vores valgmuligheder?'],['The Rebuild','Hvordan genskaber vi reel valgfrihed?']],
    books:[
      {n:'I',   id:'the-choice-trilogy-the-field', synopsis:["Ingen af os begynder på en tom spilleplade. Vi fødes ind i en verden, hvor jord, kapital, viden, institutioner og rettigheder allerede er fordelt. Det, én generation bygger, bliver den næste generations muligheder — eller begrænsninger.", "THE FIELD undersøger, hvordan historiske fordele kan vokse til varige magtpositioner, og hvorfor formelt lige adgang ikke nødvendigvis giver mennesker lige muligheder for at forme fremtiden.", "Bogen flytter opmærksomheden fra det enkelte valg til de betingelser, der gør valget muligt. For før vi kan tale om frihed, må vi forstå, hvem der har arvet muligheden for at bruge den."], title:'The Field', mechanismQuestion:"Hvem arver muligheden for at forme fremtiden?",   text:['Arv, ejerskab og ulige muligheder.','Fortidens fordeling former fremtidens vindere.','Hvem får retten til at bygge videre?'], cover:'the-field.jpg',   alt:'The Field — Who Gets to Inherit the Future? Egetræ og gård på en pløjet mark i solnedgang, en lysende DNA-streng på himlen'},
      {n:'II',  id:'the-choice-trilogy-the-switch', synopsis:["Vi har aldrig haft adgang til så kraftfulde værktøjer. Digital infrastruktur, software og kunstig intelligens gør mennesker og virksomheder i stand til at løse opgaver, de tidligere ikke kunne forestille sig.", "Men hvem har hånden på kontakten? Hvad sker der med vores viden, vores handlemuligheder og vores alternativer, når vores succes bygger på systemer, andre kontrollerer?", "THE SWITCH undersøger succesfælden: hvordan fremragende løsninger kan gøre os mere kapable og samtidig mindre uafhængige. Bogen handler ikke om at afvise teknologien, men om at høste dens fordele uden at miste muligheden for at vælge anderledes."], title:'The Switch', mechanismQuestion:"Hvordan kan teknologisk succes gøre os mere kapable, men mindre frie?",  text:['Teknologi, afhængighed og kontrol.','Adgang erstatter ejerskab, og bekvemmelighed skaber magt.','Frihed kræver muligheden for at vælge fra.'], cover:'the-switch.jpg',  alt:'The Switch — How to Stay Free in a World You Have to Rent. Gylden tænd/sluk-knap med printbane-linjer på mørk baggrund'},
      {n:'III', id:'the-choice-trilogy-the-rebuild', synopsis:["Det er ikke nok, at et alternativ eksisterer på papiret. Det skal også kunne bruges. Det kræver kompetencer, tid, fælles institutioner og en infrastruktur, der gør det muligt for mennesker at handle sammen.", "THE REBUILD undersøger, hvordan vi kan genopbygge de muligheder, der er forsvundet, når viden, ejerskab og koordinering er blevet koncentreret hos få aktører. Gennem konkrete eksempler på samarbejde, fælles standarder og alternative måder at organisere os på udforsker bogen, hvad der skal til for at skabe varige, delte handlemuligheder.", "Frihed er ikke kun noget, vi skal beskytte. Det er også noget, vi skal bygge."], title:'The Rebuild', mechanismQuestion:"Hvordan skaber vi reelle valgmuligheder igen?", text:['Institutioner, handlekraft og fælles løsninger.','Fra koncentreret magt til reel valgfrihed.','Fremtiden skal kunne formes af flere.'], cover:'the-rebuild.jpg', alt:'The Rebuild — How We Make Choice Possible Again. En hånd bærer en lysende gylden bygning foran en mørk skyline'}
    ]},
  { id:'the-engines-behind', brand:'non-fiktion', name:'The Engines Behind', genre:'Trilogi', face:'serif', tema:'Mekanismerne bag handlekraft og magt.',
    blurb:'', status:{cover:'koncept'}, range:'Bind I–III',
    link:{ url:'https://theenginesbehind.com/', label:'Udforsk The Engines Behind' },
    progression:[['Fragility','Hvorfor producerer styrken sin egen svaghed?'],['The Trace','Hvordan bygger vi os til uafhængighed?'],['Exit','Hvem vogter porten?']],
    books:[
      {n:'I',   id:'the-engines-behind-fragility', synopsis:["Et system kan blive mere effektivt, mere avanceret og mere succesfuldt, samtidig med at det bliver vanskeligere at reparere, korrigere eller erstatte.", "FRAGILITY undersøger de mekanismer, der får viden, teknologi og økonomiske fordele til at akkumulere. Hvorfor kan den samme adgang til teknologi skabe vidt forskellige udviklingsbaner? Og hvorfor kan koncentration af styrke ende med at gøre både vinderen og omgivelserne sårbare?", "Bogen udvikler en forståelsesramme for forholdet mellem kapabilitet, afhængighed og skrøbelighed. Den undersøger, hvordan lokale fordele kan skabe systemiske problemer, og hvor vi bør lede efter de tegn på svaghed, som succes ofte skjuler."], title:'Fragility', mechanismQuestion:"Hvorfor producerer styrken sin egen svaghed?",  text:['Effektivitet, afhængighed og sårbarhed.'], cover:'engines-fragility.jpg', alt:'Fragility — første bind af The Engines Behind'},
      {n:'II',  id:'the-engines-behind-the-trace', synopsis:["Organisationer træffer hver dag beslutninger, løser problemer og gør erfaringer. Men hvor meget af det, de lærer, bliver faktisk bevaret, delt og omsat til større handlekraft?", "THE TRACE undersøger, hvordan observationer kan blive til fælles læring, og hvordan læring kan blive til varig kapabilitet. Bogen udvikler en praktisk metode baseret på spor, koordinering, feedback og afprøvning. Målet er at gøre det muligt at forstå, ændre og videreudvikle de systemer, vi er afhængige af.", "Det handler ikke om at samle mest mulig viden, men om at skabe de betingelser, hvor viden kan bruges, udfordres og bygges videre på af andre."], title:'The Trace', mechanismQuestion:"Hvordan bygger vi os til uafhængighed?",  text:['Læring, koordination og kapabilitet.'],    cover:'engines-trace.jpg',     alt:'The Trace — andet bind af The Engines Behind'},
      {n:'III', id:'the-engines-behind-exit', synopsis:["Du kan have ret til at forlade et system uden reelt at have mulighed for at gøre det. Dine data, dine relationer, din viden og dine arbejdsprocesser kan alle være afhængige af en infrastruktur, du ikke kontrollerer.", "EXIT undersøger, hvor magten befinder sig, når adgang, ejerskab og koordinering ikke længere ligger hos den samme aktør. Bogen udvikler redskaber til at undersøge, hvem der beholder værdien af det, vi bygger, og hvad det i praksis kræver at vælge et alternativ.", "Det centrale spørgsmål er ikke blot, om porten er åben, men om vi stadig har kapaciteten til at gå igennem den."], title:'Exit', mechanismQuestion:"Hvem vogter porten?",       text:['Ejerskab, magt og handlefrihed.'],         cover:'engines-exit.jpg',      alt:'Exit — tredje bind af The Engines Behind'}
    ]},
  { id:'paavirket', brand:'non-fiktion', name:'Påvirket', face:'sans', tema:'Menneskets påvirkelighed.', titleAccent:'et', accent:'#A99BDF', accentText:'#A99BDF',
    sub:'Rus. Mennesker. Mekanismer.',
    blurb:'Når belønning bliver til afhængighed. Når små beslutninger får store konsekvenser. Når mennesket mister kontrollen over egne valg. Bogen undersøger de menneskelige mekanismer bag afhængighed, påvirkning og selvbestemmelse.',
    status:{manuscript:'udvikling'},
    books:[ {n:'', id:'paavirket-paavirket', synopsis:["Alkohol er sjældent kun alkohol. Den kan få en funktion i et menneskes liv: at skabe ro, lette en svær aften eller gøre det nemmere at være sammen med andre. Men med tiden kan prisen for den lettelse blive større, og det, der før var et valg, kan blive en vane, der er vanskelig at bryde.", "PÅVIRKET undersøger afhængighed gennem et andet perspektiv end skyld og skam. Hvilke behov opfylder alkoholen? Hvad koster det på længere sigt? Og hvordan kan vi opbygge andre måder at møde de samme behov på?", "En undersøgelse af afhængighed, indlæring og muligheden for gradvist at genvinde handlefrihed."], synopsisDraft:true, title:'Påvirket', mechanismQuestion:"Hvor meget af det, vi opfatter som vores egne valg, er egentlig vores?", mechanismDraft:true, cover:'paavirket.jpg', ratio:'408 / 579', alt:'PÅVIRKET — Rus. Mennesker. Mekanismer. Kraftig sans-titel, PÅVIRK i elfenben og ET i lilla'} ]}
];

/* KONTEKSTFOOTER — ét spørgsmål pr. kontekst. Vælges af setFooterContext() (site.js).
   Prioritet: valgt univers (serie-id) > aktivt genrefilter (brand-id) > default. Sider: tankerne / om.
   Aldrig scroll, tilfældighed eller rotation. Åben bogdialog viser bogens eget mechanismQuestion i stedet. */
const FOOTER = {
  default:'Ejer du motoren?',
  tankerne:'Hvem ejer egentlig de systemer, der former vores virkelighed?',
  om:'Ejer du motoren?',
  brand:{
    'system-noir':'Hvem former de regler, vi lever efter?',
    'romaner':'Hvad sker der med os, når verden ændrer sig omkring os?',
    'satire':'Hvem kontrollerer dem, der kontrollerer os?',
    'non-fiktion':'Hvem ejer mulighederne for at vælge anderledes?'
  },
  series:{
    'familien-kjaer':'Hvornår bliver omsorg til magt?',
    'menneskearkitekten':'Former du systemet, eller former systemet dig?',
    'de-ensomme':'Hvem tjener på vores ensomhed?',
    'anders':'Hvem ejer egentlig løsningen på dit problem?',
    'oliver':'Er du blevet friere – eller blot mere effektiv?',
    'how-the-fuck':'Hvem kontrollerer dem, der kontrollerer os?',
    'the-choice-trilogy':'Har du et valg, hvis du ikke har et alternativ?',
    'the-engines-behind':'Hvem ejer de systemer, vi er afhængige af?',
    'paavirket':'Hvem former dine valg?'
  },
  tebUrl:'https://theenginesbehind.com/'
};
/* ═══════════════════════ slut på data ═══════════════════════ */
