# Indholdsmodel (nuværende)

Indhold ligger i `assets/js/data.js` (JS-konstanter). Selve skemaet er dokumenteret i kommentarblokken øverst i filen — den er den autoritative beskrivelse af felter, status-model og dialogfelter.

Overblik: `BRAND` (moderbrand), `BRANDS` (4 identiteter), `SERIES` (9 serier med `books[]`), `FOOTER` (kontekstspørgsmål).

Valgfrit bogfelt `download: {file, label, note}`: viser en download-række i bogdialogen. `file` er et PDF-filnavn i `downloads/<brand-mappe>/` (i dag kun `satire`; mappen er knyttet til brand i `DL_DIRS` i `catalog.js`). Ingen login, betaling eller e-mail. Brug `note` til status (fx foreløbig udgave).

Bog-id er stabilt: serie-id + titel-slug, og bruges i delingslinket `/?bog=<id>`. Et id må aldrig ændres uden alias.

**Planlagt (Fase 2):** flyttes til `content/books.json` og `content/universes.json`, med gamle id'er som `aliases`. Dette dokument opdateres da.
