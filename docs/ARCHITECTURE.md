# Arkitektur

Åben teknisk arkitektur. Beskyttet intellektuel udvikling: brandstrategi, interne arbejdsdokumenter og manuskripter hører ikke hjemme i dette repository.

## Principper

Én central navigation, én footer, ét designsystem, én autoritativ datakilde pr. bog, genererede sider der committes, permanente URL'er, ingen unødvendige afhængigheder, dokumenteret håndtering af gamle URL'er. Interne dokumenter må ikke indgå i sitemap.

## Faser

0. Kortlægning. 1. Fundament: generator, delt CSS, `nav.js`, `footer.js`. 2. Indholdsmodel (`content/*.json`). 3. Permanente bog-URL'er og genererede bogsider. Fase 0–3 er gennemført. Fase 4–5 (Tankerne bag/TEB Inside, redirects/SEO/tilgængelighed) udgår som selvstændige udviklingsfaser. Arkitekturprojektet på jonbach.dk er afsluttet efter Fase 3 og godkendt produktionskontrol (beslutning 17. dec 2026). Ingen yderligere arkitekturudvikling; fremtidige ændringer er almindelig vedligeholdelse efter `docs/CONTRIBUTING.md`.

Hver fase er separate commits. Funktionelle ændringer blandes ikke med arkitektonisk migration. Referencepunkt: `v10-pre-architecture`.

## Struktur

```
index.html  om/  tankerne-bag/  corporate/   (de tre første genereres)
nav.js  footer.js  robots.txt  sitemap.xml  CNAME  README.md
assets/css/   tokens  base  layout  nav  components
assets/js/    data.js (GENERERET)  catalog.js (filtre, bogdialog)
content/      universes.json  books.json   (den ene indholdskilde)
universer/    <univers>/<serie>/<bog>/index.html   (genereret, 1 pr. bog)
assets/covers/  assets/brand/
tools/        build-pages.py  check-links.py
tests/        regressionstest (Playwright), se tests/README.md
downloads/    gratis PDF'er (satire/)
docs/         ARCHITECTURE  CONTENT-SCHEMA  URL-MIGRATION  CONTRIBUTING
```

Header, drawer og footer er markup i ÉN skabelon (generatoren) og virker uden JavaScript. `nav.js` og `footer.js` er adfærden. Sidens CSS-rækkefølge: tokens → base → layout → nav → components.

## Status

Fase 0–3 gennemført. Flow: `content/*.json` → `tools/build-pages.py` → `assets/js/data.js`, HTML-sider, bogsider og `sitemap.xml` (alt committet) → `tests/run.sh`. Produktion er ren statisk HTML/CSS/JS uden build.
