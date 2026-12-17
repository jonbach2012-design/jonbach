# URL'er og migration

## Permanente URL'er (fra Fase 3)

| URL | Indhold |
|---|---|
| `/` | Forside |
| `/om/` · `/tankerne-bag/` | Om, Tankerne bag |
| `/universer/<univers>/<serie>/<bog>/` | Bogside. Genereret. Åbner bogdialogen (samme oplevelse som før) og har egen titel, beskrivelse, canonical og delingsbillede |
| `/corporate/` | Selvstændig profil. Ikke i nav eller sitemap |

Eksempel: `/universer/romaner/anders/exit/`. Listen over alle bog-URL'er står i `tests/permanent-urls.txt`. Testen fejler, hvis en URL fjernes eller ændres. Der må kun tilføjes.

## Gamle delingslinks

`/?bog=<bog-id>` virker uændret og åbner den samme dialog. GitHub Pages har ingen server-redirects, og der er ikke indført nogen: linket behøver ikke flyttes, og delinger fra før Fase 3 bryder ikke. "Kopiér link" i dialogen giver nu den permanente URL (øvrige parametre som `?kladde` bevares).

Ankre `/#oplev`, `/#u-<brand>`, `/#<serie-id>` og `/#serier` er uændrede.

## Billeder

`/assets/brand/*` og `/assets/covers/*` bevares på nuværende stier, fordi delingstjenesters previews er cachet. Bogsidernes `og:image` er forsiden på dens nuværende sti.

## Hvis en bog skal flyttes eller omdøbes

Slug og URL ændres ikke. Hvis det alligevel bliver nødvendigt: behold den gamle side som en stub med `<meta http-equiv="refresh">` og `rel=canonical` til den nye, og dokumentér det her. Generatoren melder (og `--check` fejler på) sider i `universer/`, der ikke længere har en post i `content/books.json`.
