# Indholdsmodel (nuværende)

Indhold ligger i `assets/js/data.js` (JS-konstanter). Selve skemaet er dokumenteret i kommentarblokken øverst i filen — den er den autoritative beskrivelse af felter, status-model og dialogfelter.

Overblik: `BRAND` (moderbrand), `BRANDS` (4 identiteter), `SERIES` (9 serier med `books[]`), `FOOTER` (kontekstspørgsmål).

Bog-id er stabilt: serie-id + titel-slug, og bruges i delingslinket `/?bog=<id>`. Et id må aldrig ændres uden alias.

**Planlagt (Fase 2):** flyttes til `content/books.json` og `content/universes.json`, med gamle id'er som `aliases`. Dette dokument opdateres da.
