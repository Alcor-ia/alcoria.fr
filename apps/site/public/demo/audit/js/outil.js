// The made-to-measure tool of the example: the Carnet demo, loaded when its slide first shows,
// and the diagram of what it is connected to. Everything shown is invented.
window.Outil = (function () {
  const carnet = document.querySelector('.carnet iframe');
  const reseau = document.getElementById('reseau'), fils = reseau.querySelector('.reseau-fils');

  function charge() { if (!carnet.src) carnet.src = carnet.dataset.src; }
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

  return { charge, fils: dessineFils };
})();
