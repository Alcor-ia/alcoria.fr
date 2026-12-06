// Alcoria brand constants. Source of truth: the identity in use
// (https://claude.ai/artifact/UteEiCUzMeksZUdeGqB2as). Do not invent new brand colours here;
// add scene-specific tints inside your scene file instead.

export const palette = {
  encre:   '#151514', // ink: main blade colour on light grounds
  gris:    '#8a8984', // grey: second blade colour on light grounds
  grisInv: '#9b9a95', // grey used on dark grounds
  papier:  '#efede8', // paper: light background, blade colour on dark grounds
  nuit:    '#0e1733', // night: dark background
  or:      '#e9c46a', // gold: symbol on night, one accent per screen
  orPale:  '#f6e7bd', // pale gold
};

// The symbol, exactly as drawn in the 100x100 SVG of the charte:
// four quarter-discs of radius 38, right-angle corners on the corners of a square
// (16,16) (84,16) (84,84) (16,84), each turned by 14 degrees. Blade k sits on blade k-1,
// and blade 0 sits on blade 3 (cyclic overlap). The concave four-point star in the
// middle is negative space.
export const symbol = {
  viewBox: 100,
  center: [50, 50],
  corners: [[16, 16], [84, 16], [84, 84], [16, 84]],
  radius: 38,
  turnDeg: 14,
  // two-tone order on light grounds: blade 0 and 2 ink, 1 and 3 grey
  tones: ['encre', 'gris', 'encre', 'gris'],
};

export const fonts = {
  wordmark: 'Sora', // "Alcoria" with a capital A, weight 500, letter-spacing -0.035em (Tom, 6 December 2026)
};
