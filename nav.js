/* nav.js — den centrale navigation: headerens descriptor, mobilmenu (burger + drawer).
   Markup (header + drawer) genereres af ÉN skabelon i tools/build-pages.py og ligger i HTML'en, så navigationen virker uden JavaScript.
   Kræver BRAND fra assets/js/data.js (indlæses først). Eksponerer globalt setMenu(open) — bruges af catalog.js (Escape i bogdialogen). */
document.querySelectorAll('[data-brand="descriptor"]').forEach(e => { e.textContent = BRAND.descriptor; });

const burger = document.querySelector('#burger'), drawer = document.querySelector('#drawer');
function setMenu(open){
  burger.classList.toggle('open', open); drawer.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Luk menu' : 'Åbn menu');
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => setMenu(!drawer.classList.contains('open')));
drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
matchMedia('(min-width:821px)').addEventListener('change', e => { if(e.matches) setMenu(false); });

document.addEventListener('keydown', e => { if(e.key === 'Escape') setMenu(false); });
