// A slot with data-debut starts its scene only once the whole of it is on screen (or, when it is taller than the
// screen, once it fills most of it). SEUILS are the observer's thresholds that let entier() see that moment.
export const SEUILS = Array.from({ length: 21 }, (_, i) => i / 20);
export const entier = e => e.isIntersecting && (e.intersectionRatio >= .98 || e.intersectionRect.height >= (e.rootBounds?.height ?? innerHeight) * .8);
