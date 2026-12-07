// The made-to-measure tool of the example: a mock screen of the report editor (one button per step)
// and the diagram of what it is connected to. Everything shown is invented.
window.Outil = (function () {
  const mock = document.getElementById('mock'), pas = [...document.querySelectorAll('.outil-pas li')];
  const boutons = [...mock.querySelectorAll('.mock-outils button')];
  const reseau = document.getElementById('reseau'), fils = reseau.querySelector('.reseau-fils');
  let aller = null, ici = 0;

  function etape(n) {
    ici = n;
    for (let e = 1; e <= 4; e++) mock.classList.toggle('e' + e, n >= e);
    boutons.forEach(b => { const e = +b.dataset.e; b.classList.toggle('fait', e <= n); b.classList.toggle('suivant', e === n + 1); b.setAttribute('aria-pressed', e <= n); });
    pas.forEach(li => { const e = +li.dataset.e; li.classList.toggle('on', e <= n); li.classList.toggle('ici', e === n); });
  }
  // curved lines between the lists and the editor; on a narrow screen the blocks stack and CSS draws the links
  function dessineFils() {
    const W = reseau.offsetWidth, H = reseau.offsetHeight; if (!W) return;
    if (getComputedStyle(fils).display === 'none') return;
    // position of an element inside the diagram, without the slide's own transition
    const boite = e => { let x = 0, y = 0, n = e; while (n && n !== reseau) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { g: x, d: x + e.offsetWidth, m: y + e.offsetHeight / 2 }; };
    const c = boite(reseau.querySelector('.reseau-coeur > div'));
    let h = '';
    const fil = (x1, y1, x2, y2, i) => { const m = (x1 + x2) / 2; h += `<path style="--i:${i}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}C${m.toFixed(1)} ${y1.toFixed(1)} ${m.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`; };
    reseau.querySelectorAll('.entre li').forEach((li, i, l) => { const r = boite(li); fil(r.d + 8, r.m, c.g - 6, c.m + (i - (l.length - 1) / 2) * 9, i); });
    reseau.querySelectorAll('.sort li').forEach((li, i, l) => { const r = boite(li); fil(c.d + 6, c.m + (i - (l.length - 1) / 2) * 9, r.g - 8, r.m, i + 4); });
    fils.setAttribute('viewBox', `0 0 ${W} ${H}`);
    fils.innerHTML = h;
  }
  new ResizeObserver(dessineFils).observe(reseau);

  return {
    monter(o) {
      aller = o.aller;
      boutons.forEach(b => b.addEventListener('click', () => { const e = +b.dataset.e; aller(e <= ici ? e - 1 : e); }));
      pas.forEach(li => li.addEventListener('click', () => aller(+li.dataset.e)));
      etape(0);
    },
    etape, fils: dessineFils,
  };
})();
