# Arkitektur

Åben teknisk arkitektur. Beskyttet intellektuel udvikling: brandstrategi, interne arbejdsdokumenter og manuskripter hører ikke hjemme i dette repository.

## Principper

Én central navigation, én footer, ét designsystem, én autoritativ datakilde pr. bog, genererede sider der committes, permanente URL'er, ingen unødvendige afhængigheder, dokumenteret håndtering af gamle URL'er. Interne dokumenter må ikke indgå i sitemap.

## Faser

0. Kortlægning (afsluttet). 1. Fundament: generator i repo, README, derefter delt CSS, `nav.js`, `footer.js`. 2. Indholdsmodel (`content/*.json`). 3. Per-bog-sider og universer. 4. Tankerne bag og TEB Inside. 5. Redirects, SEO, tilgængelighed, QA.

Hver fase er separate commits. Funktionelle ændringer blandes ikke med arkitektonisk migration. Referencepunkt: `v10-pre-architecture`.

## Status

Fase 1, trin 1: generatoren ligger i `tools/build-pages.py`. Output er verificeret byte-identisk med v10.
