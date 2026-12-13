// What part of the page is on screen, in page pixels. Usually the window itself; but a page shown in a frame as
// tall as the page (the claude.ai preview on a phone) never scrolls: its window is the whole page and only the
// outer page moves. There, strips laid down the page say which of them are on screen, in page pixels: one that
// stays on screen sends no news, so each keeps where it was seen.
const abonnes = new Set();
let cadre = false, haut = 0, hauteur = 0;
const vus = new Map();

const lis = () => {
  let a = Infinity, b = -Infinity;
  for (const [x, y] of vus.values()) { a = Math.min(a, x); b = Math.max(b, y); }
  if (a < b) { haut = a; hauteur = b - a; }
  for (const f of abonnes) f();
};

let observe = null, bandes = [], posees = 0;
const pose = () => {
  if (Math.abs(document.documentElement.scrollHeight - posees) < 60) return;
  posees = document.documentElement.scrollHeight;
  for (const b of bandes) b.remove();
  observe?.disconnect();
  vus.clear();
  const H = document.documentElement.scrollHeight, pas = 60;
  observe = new IntersectionObserver(es => {
    for (const e of es) {
      const debut = e.target.offsetTop + e.intersectionRect.top - e.boundingClientRect.top;
      e.isIntersecting ? vus.set(e.target, [debut, debut + e.intersectionRect.height]) : vus.delete(e.target);
    }
    lis();
  }, { threshold: [0, .25, .5, .75, 1] });
  bandes = Array.from({ length: Math.ceil(H / pas) }, (_, i) => {
    const b = document.createElement('div');
    b.setAttribute('aria-hidden', 'true');
    b.style.cssText = `position:absolute;left:0;width:1px;top:${i * pas}px;height:${pas}px;pointer-events:none;visibility:hidden`;
    document.body.append(b);
    observe.observe(b);
    return b;
  });
};

const verifie = () => {
  const avant = cadre;
  cadre = self !== top && (document.documentElement.scrollHeight <= innerHeight + 4 || innerHeight > (screen.height || 900) * 1.5);
  if (cadre) pose();
  else if (avant) { for (const b of bandes) b.remove(); bandes = []; posees = 0; observe?.disconnect(); }
};
if (self !== top && 'IntersectionObserver' in window) {
  addEventListener('load', verifie);
  addEventListener('resize', verifie);
  new ResizeObserver(() => verifie()).observe(document.documentElement);
}

/** the part of the page on screen: { haut, hauteur } in page pixels */
export const vue = () => cadre && hauteur ? { haut, hauteur } : { haut: scrollY, hauteur: innerHeight };
/** f runs each time the part on screen changes inside a frame (the window's own scroll is not reported) */
export const suit = f => abonnes.add(f);
