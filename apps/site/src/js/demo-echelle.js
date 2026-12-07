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
