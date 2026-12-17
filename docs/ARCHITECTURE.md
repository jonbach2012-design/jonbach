# Arkitektur

Åben teknisk arkitektur. Beskyttet intellektuel udvikling: brandstrategi, interne arbejdsdokumenter og manuskripter hører ikke hjemme i dette repository.

## Principper

Én central navigation, én footer, ét designsystem, én autoritativ datakilde pr. bog, genererede sider der committes, permanente URL'er, ingen unødvendige afhængigheder, dokumenteret håndtering af gamle URL'er. Interne dokumenter må ikke indgå i sitemap.

## Faser

0. Kortlægning (afsluttet). 1. Fundament: generator i repo, README, derefter delt CSS, `nav.js`, `footer.js`. 2. Indholdsmodel (`content/*.json`). 3. Per-bog-sider og universer. 4. Tankerne bag og TEB Inside. 5. Redirects, SEO, tilgængelighed, QA.

Hver fase er separate commits. Funktionelle ændringer blandes ikke med arkitektonisk migration. Referencepunkt: `v10-pre-architecture`.

## Struktur efter Fase 1

```
index.html  om/  tankerne-bag/  corporate/   (de tre første genereres)
nav.js  footer.js  robots.txt  sitemap.xml  CNAME  README.md
assets/css/   tokens  base  layout  nav  components
assets/js/    data.js (indhold)  catalog.js (filtre, bogdialog)
assets/covers/  assets/brand/
tools/        build-pages.py  check-links.py
tests/        regressionstest (Playwright), se tests/README.md
downloads/    gratis PDF'er (satire/)
docs/         ARCHITECTURE  CONTENT-SCHEMA  URL-MIGRATION  CONTRIBUTING
```

Header, drawer og footer er markup i ÉN skabelon (generatoren) og virker uden JavaScript. `nav.js` og `footer.js` er adfærden. Sidens CSS-rækkefølge: tokens → base → layout → nav → components.

## Status

Fase 1 gennemført på branch `arkitektur-fase1`; afventer samlet godkendelse før merge.
