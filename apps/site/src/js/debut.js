// A slot with data-debut starts its scene once most of it is on screen, so its first image is seen, without waiting
// for the whole slot. SEUILS are the observer's thresholds that let entier() see that moment.
export const SEUILS = Array.from({ length: 21 }, (_, i) => i / 20);
export const entier = e => e.isIntersecting && (e.intersectionRatio >= .55 || e.intersectionRect.height >= (e.rootBounds?.height ?? innerHeight) * .45);
