# URL'er og migration

## Gældende URL'er (uændrede i Fase 1)

`/`, `/om/`, `/tankerne-bag/`, `/corporate/`, `/?bog=<bog-id>`, `/#oplev`, `/#u-<brand>`, `/#<serie-id>`, `/#serier`.

Billeder (`/assets/brand/*`, `/assets/covers/*`) bevares på de nuværende stier, fordi OG-previews er cachet af delingstjenester. Flyttes først ved en bevidst afgørelse.

## Planlagt (Fase 3+)

Per-bog-sider under `/universer/<univers>/<serie>/<bog>/`. GitHub Pages har ingen server-redirects, så gamle adresser håndteres med meta-refresh-stubs, `rel=canonical` og JS-redirect fra `/?bog=`. Endelig mapping fastlægges og dokumenteres her før Fase 3 gennemføres.
