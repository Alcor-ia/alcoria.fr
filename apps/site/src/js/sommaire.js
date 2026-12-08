const sections = [...document.querySelectorAll('[data-sommaire]')];
if (sections.length > 2) {
  const nav = document.createElement('nav');
  nav.className = 'sommaire';
  nav.setAttribute('aria-label', 'Sections de la page');
  const liens = sections.map(s => {
    const a = document.createElement('a');
    a.href = `#${s.id || 'top'}`;
    a.innerHTML = `<span class="sommaire-nom"></span><span class="sommaire-trait" aria-hidden="true"></span>`;
    a.firstChild.textContent = s.dataset.sommaire;
    nav.append(a);
    return a;
  });
  document.body.append(nav);

  const sombre = s => {
    if (s.classList.contains('hero') && document.documentElement.classList.contains('plonge-claire')) return false;
    const m = getComputedStyle(s).backgroundColor.match(/[\d.]+/g);
    if (!m || (m[3] !== undefined && +m[3] === 0)) return false;
    return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] < 110;
  };
  let attente = false;
  const maj = () => {
    attente = false;
    const mi = innerHeight / 2;
    let i = 0;
    sections.forEach((s, k) => { if (s.getBoundingClientRect().top <= mi) i = k; });
    liens.forEach((a, k) => a.toggleAttribute('aria-current', k === i));
    const pile = document.elementsFromPoint(innerWidth - 20, mi);
    const sous = pile.find(e => e.matches?.('section, footer'));
    nav.classList.toggle('cache', pile.some(e => e.closest?.('.demo-outil, .demo-audit')));
    nav.classList.toggle('sombre', sous ? sombre(sous) : sombre(sections[i]));
  };
  const demande = () => { if (!attente) { attente = true; requestAnimationFrame(maj); } };
  addEventListener('scroll', demande, { passive: true });
  addEventListener('resize', demande);
  addEventListener('plonge', demande);
  maj();
}
