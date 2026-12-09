// The audit deck is laid out for a laptop screen; in the page it keeps that size and is scaled down whole,
// so no slide ever reflows into a cramped frame.
const L = 1440, H = 900;
const cadres = document.querySelectorAll('.demo-audit');
if (cadres.length) {
  const regler = c => c.style.setProperty('--s', Math.min(c.clientWidth / L, innerHeight * 0.8 / H).toFixed(4));
  const ro = new ResizeObserver(es => es.forEach(e => regler(e.target)));
  cadres.forEach(c => { regler(c); ro.observe(c); });
  addEventListener('resize', () => cadres.forEach(regler));
}

// a demo frame gets its address when it comes within one screen: a hidden frame (phones) never loads
const differes = document.querySelectorAll('iframe[data-src]');
if (differes.length) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.src = e.target.dataset.src; io.unobserve(e.target); } }), { rootMargin: '100% 0px' });
  differes.forEach(f => io.observe(f));
}

// arrow keys on the page turn the deck's slides while it is on screen, without clicking into it first
let vue = null;
if (cadres.length) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio >= 0.6) vue = e.target; else if (vue === e.target) vue = null; }), { threshold: [0, 0.6, 1] });
  cadres.forEach(c => io.observe(c));
  addEventListener('keydown', ev => {
    if (!vue || ev.metaKey || ev.ctrlKey || ev.altKey || ev.defaultPrevented) return;
    if (ev.target.closest && ev.target.closest('input, textarea, select, [contenteditable]')) return;
    const sens = ev.key === 'ArrowRight' ? 'suiv' : ev.key === 'ArrowLeft' ? 'prec' : null;
    const f = vue.querySelector('iframe');
    if (!sens || !f || !f.contentWindow) return;
    ev.preventDefault();
    f.contentWindow.postMessage('deck:' + sens, location.origin);
  });
}
