/* footer.js — den centrale footer: kontekstspørgsmålet (#fq) og synligheden af signaturen (#fsig).
   Markup genereres af ÉN skabelon i tools/build-pages.py. Spørgsmålene ligger i FOOTER (assets/js/data.js).
   Sider uden katalog sætter deres kontekst via <body data-footer="tankerne|om">. Eksponerer setFooterQuestion/setFooterVisible til catalog.js. */
function setFooterQuestion(q){ const el = document.querySelector('#fq'); if(el && q) el.textContent = q; }
function setFooterVisible(v){ const el = document.querySelector('#fsig'); if(el) el.hidden = !v; }
(function(){ const k = document.body.dataset.footer; if(k && FOOTER[k] && typeof FOOTER[k] === 'string') setFooterQuestion(FOOTER[k]); })();
