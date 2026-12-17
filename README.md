# jonbach.dk

Forfatter & SystemTænker. Statisk site på GitHub Pages — almindelig HTML, CSS og JavaScript. Ingen frameworks, ingen runtime-build.

## Struktur (nu)

- `index.html`, `om/`, `tankerne-bag/` — genereres af `tools/build-pages.py` og committes som HTML
- `corporate/index.html` — selvstændig professionel profil, må ikke ændres uden særlig aftale
- `assets/` — CSS, JS (`data.js` = indhold, `catalog.js`), `nav.js` og `footer.js` i roden, forsider og brandbilleder

## Arbejdsgang

```
python3 tools/build-pages.py          # generér sider
python3 tools/build-pages.py --check  # kontrollér at de committede sider matcher generatoren
```

Redigér aldrig de genererede sider i hånden uden også at ændre generatoren.

## Arkitekturmigration

Målarkitektur og faseplan: `docs/ARCHITECTURE.md`. Referencepunkt før migrationen: tagget `v10-pre-architecture`.
