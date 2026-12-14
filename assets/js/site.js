/* Fælles for alle sider: descriptor i headeren + mobilmenu */
document.querySelectorAll('[data-brand="descriptor"]').forEach(e => { e.textContent = BRAND.descriptor; });

/* burger */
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
