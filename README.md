# jonbach.dk

Forfatter & SystemTænker. Statisk site på GitHub Pages — almindelig HTML, CSS og JavaScript. Ingen frameworks, ingen runtime-build.

## Struktur (nu)

- `content/` — indholdet (én kilde): `universes.json`, `books.json`
- `index.html`, `om/`, `tankerne-bag/`, `universer/<univers>/<serie>/<bog>/`, `assets/js/data.js`, `sitemap.xml` — genereres af `tools/build-pages.py` og committes
- `tests/` — regressionstest (`bash tests/run.sh`)
- `corporate/index.html` — selvstændig professionel profil, må ikke ændres uden særlig aftale
- `assets/` — CSS, JS (`data.js` = genereret, `catalog.js`), `nav.js` og `footer.js` i roden, forsider og brandbilleder

## Arbejdsgang

```
python3 tools/build-pages.py          # generér sider
python3 tools/build-pages.py --check  # kontrollér at de committede sider matcher generatoren
```

Redigér aldrig de genererede sider i hånden uden også at ændre generatoren.

## Arkitekturmigration

Målarkitektur og faseplan: `docs/ARCHITECTURE.md`. Referencepunkt før migrationen: tagget `v10-pre-architecture`.
