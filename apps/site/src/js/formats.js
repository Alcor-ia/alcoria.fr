// The slots of a scene that are not 16:9 on a computer (the header of the offer pages, the tall columns of the
// home page) get their own image, video and loop, rendered at that shape (tools/rendu-scene.js --format): a 16:9
// image cut down to such a slot showed only its middle, enlarged. Phones keep the 16:9 ones, their slots are 16:10.
// r: width / height. w × h: the video. pw × ph: the poster, sharp on a 2x screen.
export const FORMATS = {
  carre: { r: 1, w: 1080, h: 1080, pw: 1600, ph: 1600 },
  haut: { r: 3 / 4, w: 810, h: 1080, pw: 1200, ph: 1600 },
};
export const ORDINATEUR = '(min-width: 901px)';
export const formatDe = el => (el.dataset.format && FORMATS[el.dataset.format] && matchMedia(ORDINATEUR).matches) ? el.dataset.format : null;
