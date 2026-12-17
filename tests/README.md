# Tests

Regressionstests for jonbach.dk. De er et udviklerværktøj og ikke en del af produktionssitet (ingen build eller afhængigheder i produktion).

## Kør alt

```
bash tests/run.sh
```

Kræver `node`, `python3` med Pillow og Chromium til Playwright (`npx playwright install chromium`). Første kørsel henter `playwright 1.63.0` og tre fontsource-pakker (låst i `package-lock.json`). Skrifttyper serveres lokalt, så testene ikke afhænger af Google Fonts.

`run.sh` kører i rækkefølge: generator-check, linkcheck, mkdemo (testsider med syntetisk indhold i `.demo/`), og suite 1, 2, 3, 5 og 6. Hver suite afslutter med `PASS n FAIL 0` eller `ok/fail`. Intet må fejle. Porte: 8123 (sitet) og 8124 (testsider).

| Fil | Dækker |
|---|---|
| `suite1.js` | Forside, bogdialog, navigation, drawer, corporate-titel, tilgængelighed |
| `suite2.js` | Datadrevet adfærd med syntetiske serier (lange titler, tomme felter, flere bind) |
| `suite3.js` | Metadata, OG-billeder (mål og URL'er), sitemap/robots |
| `suite6.js` | Indholdsmodel, permanente bog-URL'er (`permanent-urls.txt` må kun vokse), genererede bogsider, sitemap, delingslinks (`/?bog=` og permanent), visning uden JavaScript |
| `suite5.js` | Produktionsindhold (23 spørgsmål, Om-tekst, HOW THE FUCK-download), dialog, demo-funktioner |

Når indhold ændres bevidst, skal de tilsvarende forventninger i suiten ændres i samme commit. En rød test er enten en fejl eller en forældet forventning, og det skal afgøres, ikke omgås.

## Visuel baseline (skærmbilleder)

Baseline-PNG'er committes ikke. De genereres fra et tag eller en commit:

```
git worktree add /tmp/base <tag-eller-commit>
node tests/shoot.js /tmp/base 8130 /tmp/shots/base
node tests/shoot.js "$(pwd)" 8131 /tmp/shots/new
python3 tests/cmpshots.py /tmp/shots/base /tmp/shots/new
```

`shoot.js` tager 17 skærmbilleder (3 bredder) med reduced motion og tvungen billedindlæsning, så to kørsler på samme kode er pixelidentiske. Brug sammenligningen ved ren refaktorering: der må ikke være forskelle. Ved indholdsændringer er forskelle forventede og gennemses manuelt.

Reference for Fase 1 (arkitekturmigrering uden indholdsændring): tagget `v10-pre-architecture` (c86b552) mod `main` på merge 3730787.

## Kendt usikkerhed

- **Pixel-sammenligning kan give enkeltstående falske forskelle.** Ved sammenligning af en permanent bogside med `/?bog=` (8 par, 1280 og 390 px) afveg ét par (`oliver-belonningen`, 1280 px) i én kørsel og var pixelidentisk i to gentagelser og i en direkte diff. Årsagen er ikke fastslået; mest sandsynligt timing i billedindlæsning eller animation. Behandling: gentag målingen, og undersøg kun, hvis forskellen er reproducerbar. Den blokerer ikke merge. De 17 baseline-billeder har været deterministiske (to kørsler, 0 forskelle).
- Testene kontrollerer ikke live-deployment og kan ikke nå Google Fonts fra sandboxen (skrifttyper serveres lokalt).

## Afgrænsning

Testene kontrollerer ikke live-deployment. Efter merge: åbn sitet, kontrollér `/robots.txt`, `/sitemap.xml`, burger-menu og en bogdialog manuelt.
