# Indholdsmodel

**Én kilde:** `content/universes.json` og `content/books.json`. Alt andet er afledt.

| Fil | Indhold |
|---|---|
| `content/universes.json` | `brand` (moderbrand), `universes` (de 4 identiteter, i visningsrækkefølge), `footer` (kontekstspørgsmål) |
| `content/books.json` | `series[]`, hver med `books[]` |

`python3 tools/build-pages.py` genererer ud fra dem: `assets/js/data.js` (det browseren læser), forside, Om, Tankerne bag, alle bogsider og `sitemap.xml`. Redigér aldrig `data.js` eller de genererede sider i hånden. `--check` fejler, hvis noget er ude af trit.

## Nye felter (Fase 2–3)

- `slug` på serie og bog. Indgår i den permanente URL `/universer/<univers>/<serie-slug>/<bog-slug>/`, hvor `<univers>` er seriens `brand`.
- Slugs er a–z, 0–9 og bindestreg, og er **permanente**. De ændres ikke, selv om titlen ændres (fx har Anders bind I slug `skrobeligheden`, selv om titlen nu er forsidens spørgsmål).
- `id` (serie-id + bog-slug) er den ældre nøgle og bruges i `/?bog=<id>`. Må aldrig ændres, fordi delte links peger på den.
- Valgfrit `download: {file, label, note}` på en bog: viser en download-række i bogdialogen og et link på bogsiden uden JavaScript. `file` er et PDF-filnavn i `downloads/<brand-mappe>/`. Mappen er knyttet til univers i `DL_DIRS` (både `tools/build-pages.py` og `assets/js/catalog.js`; i dag kun `satire`). Ingen login, betaling eller e-mail. Brug `note` til status (fx foreløbig udgave).

## Tilføj en bog

1. Læg forsiden i `assets/covers/`.
2. Tilføj bogen i `content/books.json` under sin serie, med unik `id` og `slug`.
3. Tilføj dens URL til `tests/permanent-urls.txt`.
4. `python3 tools/build-pages.py`, derefter `bash tests/run.sh`.

Bogsiden og sitemap-linjen oprettes automatisk. Bøger med `hookDraft: true` kommer ikke i sitemap.

## Feltreference

```
   Feltreference (uændret fra den tidligere kommentarblok i data.js).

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
     id (stabilt bog-id: serie-id + titel-slug; titlen er matchnøgle). Bruges også i delingslink: /?bog=<id>
     n (bindnummer, romertal), title, theme (nøgleord), text [linjer = synopsis],
     cover (filnavn i assets/covers/ — udelades der, vises et typografisk kort),
     ratio (kun hvis forsiden ikke er 2:3), alt, wip (true = 'Arbejdstitel'), visible (false skjuler bogen)

     BOGDIALOG — valgfrie felter på en bog. En handling vises KUN når feltet har reelt indhold:
       hookDraft     true = foreløbig hook: vises IKKE i produktion, kun med ?kladde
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
   ════════════════════════════════════════════════════════════
```
