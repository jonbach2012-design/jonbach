# Bidrag og arbejdsgang

- `index.html`, `om/`, `tankerne-bag/`, `universer/**`, `assets/js/data.js` og `sitemap.xml` genereres. Ret generatoren (`tools/build-pages.py`) eller indholdet (`content/*.json`) — aldrig de genererede filer direkte. Se `docs/CONTENT-SCHEMA.md`.
- Før merge: `bash tests/run.sh` (se `tests/README.md`).
- Efter ændringer: `python3 tools/build-pages.py`, derefter `python3 tools/check-links.py`. `--check` på generatoren fejler, hvis committet HTML afviger.
- `corporate/index.html` ændres ikke uden særlig aftale.
- Ét formål pr. commit. Funktionelle ændringer blandes ikke med arkitektonisk migration.
- Ingen frameworks, ingen runtime-build, ingen nye afhængigheder uden aftale.
- Interne arbejdsdokumenter, brandstrategi og manuskripter hører ikke hjemme i dette repository.
