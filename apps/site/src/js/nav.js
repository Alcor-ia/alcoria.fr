// The menu of the top bar. The panels are native popovers (they open, close on Escape and on a click outside
// without this file). Added here: opening on hover with a mouse, the arrow keys, closing after a link. A click on
// a button pins its panel: it stays open when the mouse leaves, until a second click, Escape or a click outside.
// « L'offre » is a link with its button next to it (.nav-duo): hovering either opens the panel, the link itself
// goes to its page.
const nav = document.querySelector('.nav');
const boutons = nav && 'popover' in HTMLElement.prototype ? [...nav.querySelectorAll('[popovertarget]')] : [];
const ouvert = p => p.matches(':popover-open');
const epingles = new Set();
const fermer = (tous = true) => boutons.forEach(b => ouvert(b.cible) && (tous || !epingles.has(b.cible)) && b.cible.hidePopover());
let attente;
const fermerBientot = () => { clearTimeout(attente); attente = setTimeout(() => fermer(false), 240); };

for (const b of boutons) {
  const p = b.cible = document.getElementById(b.getAttribute('popovertarget'));
  const liens = [...p.querySelectorAll('a')];
  b.setAttribute('aria-expanded', 'false');
  b.setAttribute('aria-controls', p.id);
  p.addEventListener('toggle', e => {
    b.setAttribute('aria-expanded', String(e.newState === 'open'));
    if (e.newState !== 'open') epingles.delete(p);
  });
  p.addEventListener('click', e => e.target.closest('a') && p.hidePopover());
  p.addEventListener('keydown', e => {
    const pas = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], i = liens.indexOf(document.activeElement);
    const vers = e.key === 'Home' ? 0 : e.key === 'End' ? liens.length - 1 : pas && i + pas;
    if (vers === undefined || vers === false) return;
    e.preventDefault();
    if (vers < 0) b.focus(); else liens[Math.min(vers, liens.length - 1)].focus();
  });
  const duo = b.closest('.nav-duo') || b;
  duo.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (!ouvert(p)) p.showPopover();
    liens[0]?.focus();
  });
  if (!b.classList.contains('nav-bouton')) continue;
  duo.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(attente);
    if (!ouvert(p)) p.showPopover();
  });
  b.addEventListener('click', e => {
    e.preventDefault();
    if (!ouvert(p)) p.showPopover();
    if (epingles.has(p)) p.hidePopover(); else epingles.add(p);
  });
}
if (boutons.length) {
  nav.addEventListener('pointerleave', e => e.pointerType === 'mouse' && fermerBientot());
  nav.addEventListener('pointerenter', () => clearTimeout(attente));
  nav.querySelectorAll('.nav-droite > a').forEach(a => a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && fermerBientot()));
  matchMedia('(min-width: 861px)').addEventListener('change', fermer);
}
