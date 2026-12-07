// The menu of the top bar. The panels are native popovers (they open, close on Escape and on a click outside
// without this file). Added here: opening on hover with a mouse, the arrow keys, closing after a link.
const nav = document.querySelector('.nav');
const boutons = nav && 'popover' in HTMLElement.prototype ? [...nav.querySelectorAll('[popovertarget]')] : [];
const ouvert = p => p.matches(':popover-open');
const fermer = () => boutons.forEach(b => ouvert(b.cible) && b.cible.hidePopover());
let attente, survol = 0;
const fermerBientot = () => { clearTimeout(attente); attente = setTimeout(fermer, 240); };

for (const b of boutons) {
  const p = b.cible = document.getElementById(b.getAttribute('popovertarget'));
  const liens = [...p.querySelectorAll('a')];
  b.setAttribute('aria-expanded', 'false');
  b.setAttribute('aria-controls', p.id);
  p.addEventListener('toggle', e => b.setAttribute('aria-expanded', String(e.newState === 'open')));
  p.addEventListener('click', e => e.target.closest('a') && p.hidePopover());
  p.addEventListener('keydown', e => {
    const pas = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], i = liens.indexOf(document.activeElement);
    const vers = e.key === 'Home' ? 0 : e.key === 'End' ? liens.length - 1 : pas && i + pas;
    if (vers === undefined || vers === false) return;
    e.preventDefault();
    if (vers < 0) b.focus(); else liens[Math.min(vers, liens.length - 1)].focus();
  });
  b.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (!ouvert(p)) p.showPopover();
    liens[0]?.focus();
  });
  if (!b.classList.contains('nav-bouton')) continue;
  b.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(attente);
    if (!ouvert(p)) { p.showPopover(); survol = performance.now(); }
  });
  // a click just after the hover opened the panel keeps it open
  b.addEventListener('click', e => {
    e.preventDefault();
    if (!ouvert(p)) p.showPopover(); else if (performance.now() - survol > 500) p.hidePopover();
  });
}
if (boutons.length) {
  nav.addEventListener('pointerleave', e => e.pointerType === 'mouse' && fermerBientot());
  nav.addEventListener('pointerenter', () => clearTimeout(attente));
  nav.querySelectorAll('.nav-droite > a').forEach(a => a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && fermerBientot()));
  matchMedia('(min-width: 861px)').addEventListener('change', fermer);
}
