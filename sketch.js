// Placeholder content — swap these out
const NAME = 'Ozzie Lask';
const HANDLE = 'OZ';
const TAGLINE = 'Interaction designer who researches, designs, and builds playful interfaces.';
// The nav, in scroll order. Each is a section of index.html.
const LINKS = [
  { label: 'About', id: 'about' },
  { label: 'Work', id: 'work' },
  { label: 'Contact', id: 'contact' },
];

// Where letters and faces get sent, and the Contact page links
const EMAIL = 'ozzielask@utexas.edu';
const LINKEDIN = 'https://www.linkedin.com/in/ozzielask';
const FORMSPREE = 'https://formspree.io/f/xppqqrbg'; // letters and faces post here
const EXPORT_SCALE = 6; // screen px per art px in saved and mailed images

// Pixel-art button icons. Any element with data-icon="name" gets one, drawn in its
// text color so it inverts on hover like the text did. X = pixel, anything else = clear.
const ICONS = {
  mail: [
    'XXXXXXXXXXX',
    'XX.......XX',
    'X.X.....X.X',
    'X..X...X..X',
    'X...X.X...X',
    'X....X....X',
    'X.........X',
    'XXXXXXXXXXX',
  ],
  linkedin: [
    '.XXXXXXXXX.',
    'XXXXXXXXXXX',
    'XX.XXXXXXXX',
    'XXXXXXXXXXX',
    'XX.X...XXXX',
    'XX.X.XX.XXX',
    'XX.X.XX.XXX',
    'XX.X.XX.XXX',
    'XX.X.XX.XXX',
    'XXXXXXXXXXX',
    '.XXXXXXXXX.',
  ],
  back: [
    '....X......',
    '...XX......',
    '..XXX......',
    '.XXXXXXXXXX',
    'XXXXXXXXXXX',
    '.XXXXXXXXXX',
    '..XXX......',
    '...XX......',
    '....X......',
  ],
  clear: [
    'XX.....XX',
    'XXX...XXX',
    '.XXX.XXX.',
    '..XXXXX..',
    '...XXX...',
    '..XXXXX..',
    '.XXX.XXX.',
    'XXX...XXX',
    'XX.....XX',
  ],
  check: [
    '...........',
    '.X.......X.',
    '.X.......X.',
    '...........',
    '...........',
    '.X.......X.',
    '.XX.....XX.',
    '..XX...XX..',
    '...XXXXX...',
  ],
  reset: [
    '...XXXXX...',
    'X.XX...XX..',
    'XXX.....XXX',
    'XXXX.....XX',
    '.........XX',
    '.........XX',
    '.........XX',
    '.X.......X.',
    '.XX.....XX.',
    '..XX...XX..',
    '...XXXXX...',
  ],
  download: [
    '....XXX....',
    '....XXX....',
    '....XXX....',
    '....XXX....',
    '.XXXXXXXXX.',
    '..XXXXXXX..',
    '...XXXXX...',
    '....XXX....',
    'X....X....X',
    'X.........X',
    'XXXXXXXXXXX',
  ],
  copy: [
    'XXXXXXX....',
    'X.....X....',
    'X..XXXXXXXX',
    'X..X......X',
    'X..X......X',
    'X..X......X',
    'XXXX......X',
    '...X......X',
    '...X......X',
    '...XXXXXXXX',
  ],
  ink: [
    '........X..',
    '.......XX..',
    '......XX...',
    '.....XX....',
    '...XXXXX...',
    '...X.X.X...',
    '..XXXXXXX..',
    '.X.......X.',
    '.XXXXXXXXX.',
    '.XXXXXXXXX.',
    '..XXXXXXX..',
  ],
};
ICONS.down = [
  '...XXX...',
  '...XXX...',
  '...XXX...',
  '...XXX...',
  'XXXXXXXXX',
  '.XXXXXXX.',
  '..XXXXX..',
  '...XXX...',
  '....X....',
];
const ICON_SCALE = 3; // screen px per icon pixel

// Which page this is, from <html data-page="...">. Only the home page draws the big name.
const PAGE = document.documentElement.dataset.page || 'home';

// One brown, six shades, darkest to lightest. Every pixel is one of these;
// anything in between is dither. Mirrored as --c0..--c5 in style.css.
const PALETTE = [
  [42, 30, 21],    // #2A1E15 outlines, shadows
  [79, 53, 35],    // #4F3523 dots
  [94, 73, 58],    // #5E493A background
  [138, 111, 88],  // #8A6F58
  [194, 168, 143], // #C2A88F
  [241, 230, 218], // #F1E6DA text, glints
];
const DARKEST = 0;
const DOT = 1;
const BACKGROUND = 2;
const LIGHTEST = PALETTE.length - 1;

// The firework photos keep their own color, dithered onto the old 216-color
// web-safe palette (6 levels per channel). Those colors sit after the browns.
const PHOTO_LEVELS = 6;
const PHOTO_BASE = PALETTE.length;
const PHOTO_PALETTE = [];
for (let r = 0; r < PHOTO_LEVELS; r++) {
  for (let g = 0; g < PHOTO_LEVELS; g++) {
    for (let b = 0; b < PHOTO_LEVELS; b++) {
      PHOTO_PALETTE.push([r, g, b].map((v) => Math.round(v * 255 / (PHOTO_LEVELS - 1))));
    }
  }
}

// Fonts (Google Fonts, see index.html). Silkscreen is crisp at multiples of 8px.
const TITLE_FONT = 'Silkscreen';
const BODY_FONT = 'VT323';

// The background: a perforated copper wall, after the one outside a UT Austin
// engineering building. Tall panels, small symbols cut through them, and warm
// light shining through the cutouts from behind.
const WALL_PANEL = 150;        // screen px, roughly, per panel
const WALL_CELL = 6;           // art px between cutout centers
const WALL_GLOW_RADIUS = 250;  // screen px the cursor's light reaches
const WALL_FLARE_MS = 700;     // how long a click's flare of light lasts
const WALL_EDGE = 0.75;        // light left on a hole's shadowed top-left edge
// A Robinson-projection world map hidden in the cutouts, across the whole wall.
// One character per cell: L land, g the 30° grid and the map's outline,
// o ocean, ' ' outside the map. Baked from Natural Earth (public domain).
const WALL_MAP = [
  '                          oggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggo                          ',
  '                       ogoooogooooogooooogLLLLLLLLLLLLLLLooggooooogooooogooooogLoooogooooogoooogo                       ',
  '                     gooooogoooooogooooLLLLLLLLLLLLLLLLLoooggooLoogooooogoooooogooLoogoooooogooooog                     ',
  '                   goooooogoooooLLLLoLLgLLoooogLLLLLLLLLoooggooooogoooooLgoooooLLLLLLLLgLooLLgoooooog                   ',
  '                 gooooLLgooooooLLLLLoLgLLLLoogoLLLLLLLLooooggoooooLgooooLogoLLLLLLLLLLLLLLLLLLLLLLoooog                 ',
  '               oLooLLLLLLLLLLLLLLLLLLLLLoLLLogoLLLLLLoooooooooooLLLLLLooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLo               ',
  '              gLLoLLLLLLLLLLLLLLLLLLLLLooLLLgoLLLLoogoLLoooooooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL              ',
  '            ogoooLLLLLLLLLLLLLLLLLLLgoooLooogooLLooogooooooggLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLgo            ',
  '           ogggggLLggggLLLLLLLLLLLLggggLLLLggggggggggggggggggLLLLgLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLggLggggo           ',
  '          gooooooogooooLLLLLLLLLLLLLoooLLLLgooooooogooooooLLgoLLooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLooogoLLoooog          ',
  '         gooooooogoooooLLLLLLLLLLLLLLoLLLLLLooooooogoooooLLLooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLoogoLooooog         ',
  '        gooooooogooooooLLLLLLLLLLLLLLLLLLLLLooooooogoooooooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLoogooooooog        ',
  '       gooooooogoooooooLLLLLLLLLLLLLLLLLLogLLoooooogoooooooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLooogooooooog       ',
  '      goooooooogoooooooLLLLLLLLLLLLLLLLLLLgoooooooogoooooooLLLLLLLLLLoLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLoLogoooooooog      ',
  '     goooooooogoooooooLLLLLLLLLLLLLLLLLoogoooooooogooooooLLLLooLLLLLLgLoLLLLLLLLLLLLLLLLLLLLLLLLLLLLooLLogoooooooog     ',
  '    ogooooooogooooooooLLLLLLLLLLLLLLLoooogoooooooogooooooLLLooLooLLoLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLoooLoogooooooogo    ',
  '    goooooooogooooooooLLLLLLLLLLLLLLLoooogoooooooogooooooLLLoLLoLooooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLoLoooLoogoooooooog    ',
  '   goooooooogoooooooooLLLLLLLLLLLLLLooooogoooooooogoooooooLLLLLLooooogoLLLLLLLLLLLLLLLLLLLLLLLLLLLoooLLLooogoooooooog   ',
  '  ogoooooooogoooooooogoLLLLLLLLLLLoooooogooooooooogooooooLLLLLLLLoLLLgoLLLLLLLLLLLLLLLLLLLLLLLLLLLLooLooooogoooooooogo  ',
  '  gggggggggggggggggggggLLLLLLLLggLgggggggggggggggggggggggLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLggggggggggggggggggg  ',
  '  goooooooogooooooooogoLLLLLLogooLoooooogooooooooogooooLLLLLLLLLLLLLLLLoLLLLoLLLLLLLLLLLLLLLLLLLLLLooooooooogoooooooog  ',
  ' gooooooooogoooooooogooooLLLoogooooooooogooooooooogooooLLLLLLLLLLLLLLLLLLLLLLLLgooLLLLLLLLLLLLLLLLoLoooooooogooooooooog ',
  ' gooooooooogoooooooogooooLLLoogLooLooooogooooooooogoooLLLLLLLLLLLLLLLLLLoLLLLLLgoooLLLLLLgLLLLLLLoogoooooooogooooooooog ',
  ' goooooooogooooooooogoooooLLLLLoooooLLoogooooooooogoooLLLLLLLLLLLLLLLLLLoLLLLLLgooooLLLLogoLLLLoooogooooooooogoooooooog ',
  'ogoooooooogooooooooogoooooooLLLLoooooooogooooooooogoooLLLLLLLLLLLLLLLLLLLoLLLoogooooLLLoogoLLLLLoooLooooooooogoooooooogo',
  'gooooooooogooooooooogoooooooooLLLooooooogooooooooogoooLLLLLLLLLLLLLLLLLLLLLLooogoooooLLoogooLLLLooogLoooooooogooooooooog',
  'gooooooooogooooooooogooooooooogLoooLLLLogooooooooogooooLLLLLLLLLLLLLLLLLLLLLLoogoooooLLoogooLoLLooogLLooooooogooooooooog',
  'gooooooooogooooooooogooooooooogoLLLLLLLLgooooooooogoooooLLLLLLLLLLLLLLLLLLLLLoogooooooLoogoooLooooogoLooooooogooooooooog',
  'gooooooooogooooooooogooooooooogoooLLLLLLLLoooooooogooooooLLLgoLLLLLLLLLLLLLLooogooooooooogoooLooooLLooooooooogooooooooog',
  'gooooooooogooooooooogooooooooogoooLLLLLLLLLooooooogooooooooggooLLLLLLLLLLLLoooogooooooooogoooLLooLLgooooooooogooooooooog',
  'gggggggggggggggggggggggggggggggggLLLLLLLLLLLgggggggggggggggggggLLLLLLLLLLLgggggggggggggggggggLLgLLLgLgLggggggggggggggggg',
  'gooooooooogooooooooogooooooooogooLLLLLLLLLLLLLLooogooooooooggooLLLLLLLLLLLooooogooooooooogooooLooLLLLoLoLLLoogooooooooog',
  'gooooooooogooooooooogooooooooogooLLLLLLLLLLLLLLLoogooooooooggoooLLLLLLLLLoooooogooooooooogooooooooogooooooLLLgooooooooog',
  'gooooooooogooooooooogooooooooogoooLLLLLLLLLLLLLLLogoooooooooooooLLLLLLLLLoooooogooooooooogooooooLLogLoooooLLLgooooooooog',
  'gooooooooogooooooooogooooooooogoooLLLLLLLLLLLLLLoogooooooooggoooLLLLLLLLLoooooogooooooooogooooooooogooooooooogooooooooog',
  'gooooooooogooooooooogooooooooogooooLLLLLLLLLLLLooogooooooooggoooLLLLLLLLLLooLoogooooooooogooooooooogoooLLooLogooooooooog',
  'ogoooooooogooooooooogooooooooogooooLLLLLLLLLLLLooogoooooooooooooLLLLLLLLLooLLoogooooooooogooooooooogoLLLLoLLogoooooooogo',
  ' goooooooogooooooooogooooooooogooooooLLLLLLLLLLooogooooooooggoooLLLLLLLLooLLooogooooooooogooooooooogLLLLLLLLogoooooooog ',
  ' gooooooooogoooooooogooooooooogooooooLLLLLLLLLLooogooooooooggoooLLLLLLLLooLLooogooooooooogooooooooLLLLLLLLLLLooooooooog ',
  ' gooooooooogoooooooogooooooooogooooooLLLLLLLLooooogoooooooooooooLLLLLLLLooLLooogooooooooogoooooooLLLLLLLLLLLLooooooooog ',
  '  goooooooogooooooooogoooooooogooooooLLLLLLLLooooogooooooooggooooLLLLLLoooooooogooooooooogooooooLLLLLLLLLLLLLLooooooog  ',
  '  gggggggggggggggggggggggggggggggggggLLLLLLLgggggggggggggggggggggLLLLLgggggggggggggggggggggggggggLLLLLLLLLLLLggggggggg  ',
  '  ogoooooooogoooooooogooooooooogoooooLLLLLLLoooooogooooooooggoooooLLLgooooooooogoooooooogooooooooLLLLLLLLLLLLooooooogo  ',
  '   goooooooogooooooooogoooooooogoooooLLLLLLooooooogooooooooggoooooLLogoooooooogooooooooogoooooooLLLooooLLLLLoooooooog   ',
  '    goooooooogoooooooogoooooooogoooooLLLLLoooooooogoooooooooooooooooogoooooooogooooooooogoooooooogoooooLLLLoooooooLg    ',
  '    ogooooooogooooooooogoooooooogooooLLLLgoooooooogoooooooooooooooooogoooooooogoooooooogoooooooogooooooooogooooooLLo    ',
  '     goooooooogoooooooogoooooooogooooLLLLgoooooooogoooooooooooooooooogoooooooogoooooooogoooooooogoooooooLgooooooLog     ',
  '      goooooooogoooooooogoooooooogooooLLoogoooooooogoooooooooooooooogoooooooogoooooooogoooooooogoooooooogoooooLoog      ',
  '       gooooooogoooooooogoooooooogooooLLLogoooooooogoooooooooooooooogoooooooogoooooooogoooooooogoooooooogooooooog       ',
  '        gooooooogoooooooogoooooooogoooLLoogoooooooogoooooooooooooooogoooooooogooooooogoooooooogoooooooogooooooog        ',
  '         gooooooogoooooooogooooooogooooLLoogooooooogoooooooooooooooogooooooogoooooooogooooooogoooooooogooooooog         ',
  '          gooooooogooooooogoooooooogooooooogooooooogoooooooggooooooogooooooogooooooogoooooooogooooooogooooooog          ',
  '           oggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggo           ',
  '            ogoooooogooooooogooooooogooooooogooooooogooooooggoooooogooooooogooooooogooooooogooooooogoooooogo            ',
  '              goooooogooooooogooooooogoooooogooooooogoooooooooooooogooooooogoooooogooooooogooooooogoooooog              ',
  '               ogoooooogoooooogoooooogoooooLogoooooogoooooooooooooogooLLLLLLLooLLLLLLLLLLLLLLLLLLoooooogo               ',
  '                 goooooogoooooogoooooogooooLLgoooooogoooooLLLLLLLLLLLLLLLLLLoLLLLLLLLLLLLLLLLLLLLLLLoog                 ',
  '                   goooooogoLLLLLLLLLLLLLLLLLLgoooooogooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLog                   ',
  '                     goooooLLLLLLLLLLLLLLLLLooogooLooLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLooog                     ',
  '                       ogoooogLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLoogo                       ',
  '                          oggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggo                          ',
];
const MAP_RANK = { ' ': 0, o: 1, g: 2, L: 3 };
const WALL_MAP_PITCH = 4; // art px between the map's holes
// Its holes: blocks for land, single pixels for the grid; the ocean stays solid metal
const MAP_SHAPES = {
  L: [[true, true], [true, true]],
  g: [[true]],
};
// Its ambient light at night: the land glows, the grid only faintly
const MAP_GLOW = { L: 0.62, g: 0.55 };
// The cutouts, smallest to largest; bigger ones go where the density is higher
const CUTOUTS = [
  [['X']],
  [['.X.', 'XXX', '.X.']],
  [
    ['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.'],
    ['..X..', '..X..', 'XXXXX', '..X..', '..X..'],
  ],
  [
    ['X.X.X', '.XXX.', 'XXXXX', '.XXX.', 'X.X.X'],
    ['..X..', '.XXX.', 'XXXXX', '.XXX.', '..X..'],
    ['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.'],
  ],
].map((sizes) => sizes.map((rows) => rows.map((row) => [...row].map((ch) => ch === 'X'))));
const SPRITE_SIZE = 36;      // art px the photos are dithered and drawn at
const CURSOR_SCALE = 2;      // screen px per cursor pixel

// 4x4 dither thresholds: Bayer for shading, clustered-dot for halftone shadows
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const HALFTONE = [12, 5, 6, 13, 4, 0, 1, 7, 11, 3, 2, 8, 15, 10, 9, 14].map((v) => (v + 0.5) / 16);

const ARROW = [
  '           X',
  '          XX',
  '         XoX',
  '        XooX',
  '       XoooX',
  '      XooooX',
  '     XoooooX',
  '    XooooooX',
  '   XoooooooX',
  '  XooooooooX',
  ' XXXXXoooooX',
  '     XooXooX',
  '    XooX XoX',
  '    XooX  XX',
  '   XooX    X',
  '   XooX     ',
  '    XX      ',
];
const HAND = [
  '         XX      ',
  '        XooX     ',
  '        XooX     ',
  '        XooX     ',
  '      XXXooX     ',
  '   XXXooXooX     ',
  ' XXooXooXooX     ',
  'XoXooXooXooX XX  ',
  'XoXooooooooXXooX ',
  'XooooooooooXoooX ',
  'XooooooooooXooX  ',
  ' XoooooooooooX   ',
  ' XooooooooooX    ',
  '  XooooooooX     ',
  '  XooooooooX     ',
  '  XXXXXXXXXX     ',
];

// Quill for the letter paper; the nib (hotspot) is the bottom-right pixel
const QUILL = [
  'XXXX            ',
  'XoooXX          ',
  ' XooooX         ',
  ' XoooooX        ',
  '  XXooooX       ',
  '   XoXoooX      ',
  '    XoXoooX     ',
  '     XoXoooX    ',
  '      XoXooX    ',
  '       XoXooX   ',
  '        XXXoX   ',
  '          XXoX  ',
  '           XXX  ',
  '             XX ',
  '              XX',
  '               X',
];

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let cnv;
let pix;            // screen px per art px
let artW, artH;
let margin;
let buf;            // one palette index per art px
let frameImage, frame32, palette32;
let heroInk = [];   // art px indices of the name's letters
let heroHalo = [];  // hard drop shadow under the letters
let heroRect = { x: 0, y: 0, w: 0, h: 0 };
let HAND_CURSOR = '';

// Each interactive piece (the face game, the playground, the honeycomb, the
// letter) registers itself with registerGame(sectionId, { setup, build, draw,
// pressed, dragged, released, claimsTouch }). build() runs on every resize;
// draw() runs every frame, but only while its section is on screen;
// pressed(x, y, pointerType) returns true when it took the press (art px,
// viewport coordinates); claimsTouch(x, y, fingers) returns true to stop a
// touch from scrolling the page. A game can set canvasCursor while drawing.
const games = [];
let pressedGame = null;
let canvasCursor = '';

function registerGame(section, game) {
  game.section = section;
  games.push(game);
}

// Is a section on screen right now? Pages without that section count as yes.
function sectionVisible(id) {
  const el = document.getElementById(id);
  if (!el) return true;
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
}

function visibleGames() {
  return games.filter((game) => sectionVisible(game.section));
}

// A section's top edge in art px (negative once it scrolls up past the viewport)
function sectionTop(id) {
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect().top / pix : 0;
}
let pointer = null; // mouse position in art px, null when outside the window
let mesImages = [];
let sprites = [];
let imageFireworks = [];
let jitter = 0;

function preload() {
  for (let i = 1; i <= 10; i++) {
    mesImages.push(loadImage(`mes/${i}.webp`));
  }
}

function setup() {
  pixelDensity(1);
  cnv = createCanvas(16, 16);
  // p5 puts the canvas inside the page's <main>; keep it a direct child of body, behind everything
  document.body.prepend(cnv.elt);
  sprites = mesImages.map(ditherSprite);
  buildPage();
  applyIcons();
  for (const game of games) game.setup?.();
  layout();
  lastSize = { w: windowWidth, h: windowHeight };
  setupPointer();
  setupScroll();
  document.addEventListener('mouseout', (event) => {
    if (!event.relatedTarget) pointer = null;
  });
  // Redraw the name once the pixel font has loaded
  Promise.all([
    document.fonts.load(`16px ${TITLE_FONT}`),
    document.fonts.load(`16px ${BODY_FONT}`),
  ]).then(() => {
    if (tinyWindow) return;
    buildHero();
    for (const game of games) game.build?.(); // the face game lays out around the tagline, which can move
  });
}

function buildPage() {
  buildWallSwitch();
  const onePage = PAGE === 'home';
  const handle = document.getElementById('handle');
  handle.textContent = HANDLE;
  if (onePage) handle.href = '#home';
  if (document.getElementById('name')) {
    document.getElementById('name').textContent = NAME;
    document.getElementById('tagline-text').textContent = TAGLINE;
  }
  const nav = document.getElementById('nav');
  for (const { label, id } of LINKS) {
    const link = document.createElement('a');
    link.className = 'btn';
    link.href = onePage ? `#${id}` : `index.html#${id}`;
    link.dataset.section = id;
    link.textContent = label;
    // A project page belongs to Work
    if (PAGE === 'project' && id === 'work') link.setAttribute('aria-current', 'page');
    nav.append(link);
  }
}

// One-page scrolling: light up the nav button for the section in view, keep
// the address bar's #section in step, and retire the scroll hint once used
function setupScroll() {
  if (PAGE !== 'home') return;
  let current = null;
  let queued = false;
  const update = () => {
    queued = false;
    if (scrollY > 40) document.documentElement.classList.add('has-scrolled');
    const middle = innerHeight / 2;
    let id = 'home';
    for (const section of document.querySelectorAll('main > section[id]')) {
      const r = section.getBoundingClientRect();
      if (r.top <= middle && r.bottom > middle) id = section.id;
    }
    if (id === current) return;
    current = id;
    for (const link of document.querySelectorAll('#nav a')) {
      if (link.dataset.section === id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    history.replaceState(null, '', id === 'home' ? location.pathname : `#${id}`);
  };
  addEventListener('scroll', () => {
    if (!queued) requestAnimationFrame(update);
    queued = true;
  }, { passive: true });
  update();
}

function setCursors() {
  const style = document.createElement('style');
  HAND_CURSOR = `${cursorCss(HAND, 10, 0)}, pointer`;
  style.textContent = `
    html, body, canvas { cursor: ${cursorCss(ARROW, 11, 0)}, default; }
    a, button { cursor: ${HAND_CURSOR}; }
    .letter-slot { cursor: ${cursorCss(QUILL, 15, 15)}, crosshair; }
  `;
  document.head.append(style);
}

function applyIcons() {
  for (const el of document.querySelectorAll('[data-icon]')) setIcon(el, el.dataset.icon);
}

// Put a pixel icon at the start of an element (replacing any it had); the label
// becomes its tooltip and what screen readers announce
function setIcon(el, name, label = el.getAttribute('aria-label')) {
  const rows = ICONS[name];
  const s = ICON_SCALE;
  const c = document.createElement('canvas');
  c.width = rows[0].length * s;
  c.height = rows.length * s;
  const ctx = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === 'X') ctx.fillRect(x * s, y * s, s, s);
  }));

  let icon = el.querySelector(':scope > .icon');
  if (!icon) {
    icon = document.createElement('span');
    icon.className = 'icon';
    icon.setAttribute('aria-hidden', 'true');
    el.prepend(icon);
  }
  icon.style.width = `${c.width}px`;
  icon.style.height = `${c.height}px`;
  icon.style.setProperty('--icon', `url(${c.toDataURL()})`);
  el.dataset.icon = name;
  if (label) {
    el.setAttribute('aria-label', label);
    el.title = label;
  }
}

function cursorCss(rows, hotX, hotY) {
  const s = CURSOR_SCALE;
  const c = document.createElement('canvas');
  c.width = rows[0].length * s;
  c.height = rows.length * s;
  const ctx = c.getContext('2d');
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === ' ') return;
      ctx.fillStyle = `rgb(${PALETTE[ch === 'X' ? DARKEST : LIGHTEST]})`;
      ctx.fillRect(x * s, y * s, s, s);
    });
  });
  return `url(${c.toDataURL()}) ${hotX * s} ${hotY * s}`;
}

// Size everything off the art pixel, so all positions land on the pixel grid
function layout() {
  pix = constrain(round(min(windowWidth, windowHeight) / 260), 2, 4);
  // A hidden or collapsed window can report 0; keep at least one art pixel so
  // nothing below has to divide by or allocate zero
  artW = max(1, ceil(windowWidth / pix));
  artH = max(1, ceil(windowHeight / pix));
  resizeCanvas(artW, artH);
  cnv.elt.style.width = `${artW * pix}px`;
  cnv.elt.style.height = `${artH * pix}px`;

  buf = new Uint8Array(artW * artH);
  frameImage = drawingContext.createImageData(artW, artH);
  frame32 = new Uint32Array(frameImage.data.buffer);
  palette32 = [...PALETTE, ...PHOTO_PALETTE].map(toPixel);

  margin = round(min(windowWidth * 0.08, 96) / pix) * pix;
  document.documentElement.style.setProperty('--margin', `${margin}px`);
  document.documentElement.style.setProperty('--px', `${pix}px`);
  document.documentElement.style.setProperty('--screen-h', `${windowHeight}px`);

  // Too small to lay anything out (a hidden or collapsed window): show only the
  // wall until it grows, rather than let the games measure a zero-sized page
  tinyWindow = windowWidth < 64 || windowHeight < 64;
  if (!tinyWindow) buildHero();
  buildWall();
  if (tinyWindow) return;
  for (const game of games) game.build?.();
}

// Render the name once into a 1-bit mask at art resolution (home page only)
function buildHero() {
  if (!document.getElementById('name')) return;
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  ctx.canvas.width = artW;
  ctx.canvas.height = artH;
  const left = margin / pix;

  // Largest multiple of 8 that fits the target size and the screen width
  let size = max(8, floor(constrain(windowWidth * 0.1, 48, 200) / pix / 8) * 8);
  ctx.font = `${size}px ${TITLE_FONT}`;
  while (size > 8 && ctx.measureText(NAME).width > artW - left * 2) {
    size -= 8;
    ctx.font = `${size}px ${TITLE_FONT}`;
  }
  // On tall phone screens the name sits higher, leaving the bottom for the face game
  const top = round(artH * (artW < artH ? 0.22 : 0.42)) - size;
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#fff';
  ctx.fillText(NAME, left, top);
  heroRect = { x: left, y: top, w: ctx.measureText(NAME).width, h: size };

  const alpha = ctx.getImageData(0, 0, artW, artH).data;
  const letters = new Uint8Array(artW * artH);
  for (let i = 0; i < letters.length; i++) letters[i] = alpha[i * 4 + 3] > 127 ? 1 : 0;

  heroInk = [];
  heroHalo = [];
  for (let y = 0; y < artH; y++) {
    for (let x = 0; x < artW; x++) {
      const i = y * artW + x;
      if (letters[i]) heroInk.push(i);
      else if (x > 0 && y > 0 && letters[i - artW - 1]) heroHalo.push(i);
    }
  }

  const tagline = document.getElementById('tagline');
  tagline.style.top = `${(top + size + round(size * 0.4)) * pix}px`;
  // The first links sit just under the tagline box
  document.getElementById('hero-actions').style.top = `${tagline.offsetTop + tagline.offsetHeight + 14}px`;
}

function draw() {
  drawWall();
  if (tinyWindow) {
    blit();
    return;
  }
  canvasCursor = '';
  for (const game of visibleGames()) game.draw?.();
  if (document.body.style.cursor !== canvasCursor) document.body.style.cursor = canvasCursor;
  drawHero();
  updateImageFireworks();
  blit();
}

// Input goes through pointer events, so mouse, touch and pen all work the same way
let tinyWindow = false; // see layout()
let pressing = false; // a press that started on the canvas or a game area
let pointerType = 'mouse';

function setupPointer() {
  addEventListener('pointermove', onPointerMove);
  addEventListener('pointerdown', onPointerDown);
  addEventListener('pointerup', onPointerUp);
  addEventListener('pointercancel', onPointerUp);
  // A finger on something draggable (a face part, two fingers on the honeycomb)
  // shouldn't scroll the page; everywhere else, swipes scroll as usual
  addEventListener('touchstart', (event) => {
    if (!pix) return;
    const t = event.touches[0];
    const x = t.clientX / pix;
    const y = t.clientY / pix;
    if (visibleGames().some((game) => game.claimsTouch?.(x, y, event.touches.length))) event.preventDefault();
  }, { passive: false });
}

function onPointerMove(event) {
  if (!pix) return;
  pointer = { x: event.clientX / pix, y: event.clientY / pix };
  pointerType = event.pointerType;
  if (pressing) pressedGame?.dragged?.(pointer.x, pointer.y);
}

function onPointerDown(event) {
  if (!pix || (event.pointerType === 'mouse' && event.button !== 0)) return;
  // Links, buttons, fields and reading areas (anything marked data-no-fx) keep their clicks
  if (event.target.closest?.('a, button, input, [data-no-fx]')) return;

  const x = event.clientX / pix;
  const y = event.clientY / pix;
  pointer = { x, y };
  pressing = true;
  for (const game of visibleGames()) {
    if (game.pressed?.(x, y, event.pointerType)) {
      pressedGame = game;
      return;
    }
  }
  launchImageFirework(x, y);
  jitter = 8;
  // The light behind the wall flares where you clicked, and a tap pulls the glow there
  wall.flares.push({ x, y, since: millis() });
  if (event.pointerType !== 'mouse') wall.tap = { x, y, since: millis() };
}

function onPointerUp(event) {
  if (pressing) pressedGame?.released?.();
  pressing = false;
  pressedGame = null;
  // A finger leaves no hover behind
  if (event.pointerType !== 'mouse') pointer = null;
}

function blit() {
  for (let i = 0; i < buf.length; i++) frame32[i] = palette32[buf[i]];
  drawingContext.putImageData(frameImage, 0, 0);

  // A click knocks the whole screen around by one art pixel
  if (jitter > 0 && !reducedMotion) {
    cnv.elt.style.transform = `translate(${random([-1, 0, 1]) * pix}px, ${random([-1, 0, 1]) * pix}px)`;
  } else {
    cnv.elt.style.transform = '';
  }
  if (jitter > 0) jitter--;
}





// Picks a palette index for a continuous shade, dithered between the two nearest
function dither(shade, x, y) {
  return constrain(floor(shade + BAYER[(y & 3) * 4 + (x & 3)]), 0, LIGHTEST);
}






// ---------- The copper wall ----------
//
// Everything that doesn't move (the metal, the seams, and each cutout lit by the
// ambient glow alone) is drawn once into wall.base on resize. Each frame copies
// that in, then relights only the cutouts near the cursor's light.

const wall = {
  night: true,   // night: the whole wall glows; day: only near the cursor
  base: null,    // palette index per art px, ambient light only
  cut: null,     // per art px: 0 metal, 1 cutout, 2 cutout edge in the metal's shadow
  ambient: null, // per art px: light behind that cutout before the cursor, 0 to 1
  glow: null,    // where the cursor's light is, eased toward its target
  flares: [],    // clicks: { x, y, since }
  tap: null,     // last touch: { x, y, since }
};

// Web-safe color index from red, green, blue levels 0 to 5
const wallInk = ([r, g, b]) => PHOTO_BASE + (r * PHOTO_LEVELS + g) * PHOTO_LEVELS + b;
// Matte copper, dithered from the site's own browns up into rust and copper
const WALL_METAL = [DOT, BACKGROUND, wallInk([2, 1, 0]), wallInk([3, 2, 1])];
// Light through a cutout, from unlit (darker than the metal) to white-hot amber
const WALL_LIGHT = [DARKEST, wallInk([1, 0, 0]), wallInk([3, 1, 0]), wallInk([4, 2, 0]),
  wallInk([5, 3, 0]), wallInk([5, 4, 1]), wallInk([5, 5, 3])];

ICONS.sun = [
  '.....X.....',
  '.X...X...X.',
  '..X.....X..',
  '....XXX....',
  '...XXXXX...',
  'XX.XXXXX.XX',
  '...XXXXX...',
  '....XXX....',
  '..X.....X..',
  '.X...X...X.',
  '.....X.....',
];
ICONS.moon = [
  '...XXXX....',
  '..XXX......',
  '.XXX.......',
  'XXX........',
  'XXX........',
  'XXX........',
  'XXX........',
  'XXXX.......',
  '.XXXX....X.',
  '..XXXXXXXX.',
  '...XXXXXX..',
];

// A value from 0 to 1 dithered across a ramp of palette indices
function rampIndex(ramp, v, x, y) {
  const t = v * (ramp.length - 1) + BAYER[(y & 3) * 4 + (x & 3)];
  return ramp[t < 0 ? 0 : t >= ramp.length ? ramp.length - 1 : floor(t)];
}

function buildWall() {
  const n = artW * artH;
  wall.base = new Uint8Array(n);
  wall.cut = new Uint8Array(n);
  wall.ambient = new Float32Array(n);
  noiseSeed(7);

  // Tall panels with a dark seam and a bright bevel, and one horizontal seam
  const panels = max(1, round(artW * pix / WALL_PANEL));
  const panelW = artW / panels;
  const seamX = new Uint8Array(artW); // 1 on a seam, 2 on the bevel beside it
  for (let k = 1; k < panels; k++) {
    const x = round(k * panelW);
    seamX[x] = 1;
    if (x + 1 < artW) seamX[x + 1] = 2;
  }
  const seamY = round(artH * 0.58);
  const metalLevel = wall.night ? 0.22 : 0.5;
  for (let y = 0; y < artH; y++) {
    for (let x = 0; x < artW; x++) {
      const i = y * artW + x;
      if (seamX[x] === 1 || y === seamY) {
        wall.base[i] = DARKEST;
      } else if (seamX[x] === 2 || y === seamY + 1) {
        wall.base[i] = WALL_METAL[wall.night ? 2 : 3];
      } else {
        // Each panel weathered a little differently, with faint vertical streaks
        const panel = floor(x / panelW);
        const tone = (noise(panel * 3.7, 9) - 0.5) * 0.18 + (noise(x * 0.05, y * 0.006) - 0.5) * 0.22;
        wall.base[i] = rampIndex(WALL_METAL, metalLevel + tone, x, y);
      }
    }
  }

  // Cut a shape into the metal; the seams stay solid, clipping any cutout that meets one
  const cut = (shape, left, top, ambient) => {
    const size = shape.length;
    if (left < 1 || top < 1 || left + size >= artW - 1 || top + size >= artH - 1) return;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!shape[y][x] || seamX[left + x] || abs(top + y - seamY) <= 1) continue;
        const i = (top + y) * artW + left + x;
        wall.cut[i] = 1;
        wall.ambient[i] = ambient;
      }
    }
  };
  const map = mapBox();

  // The open wall: small symbols on the cell grid, bigger where the density is higher
  const cols = floor(artW / WALL_CELL);
  const rows = floor(artH / WALL_CELL);
  const ox = floor((artW - cols * WALL_CELL) / 2 + WALL_CELL / 2);
  const oy = floor((artH - rows * WALL_CELL) / 2 + WALL_CELL / 2);
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      const px = ox + cx * WALL_CELL;
      const py = oy + cy * WALL_CELL;
      if (mapAt(map, px, py, 4) !== ' ') continue; // the map has its own holes
      const d = constrain((noise(cx * 0.09, cy * 0.09 + 50) - 0.28) * 1.6, 0, 0.75);
      if (d < 0.2) continue;
      const variants = CUTOUTS[d < 0.4 ? 0 : d < 0.58 ? 1 : 2];
      const pick = variants[(((cx * 73856093) ^ (cy * 19349663)) >>> 0) % variants.length];
      const ambient = wall.night ? 0.32 + 0.3 * noise(cx * 0.06 + 100, cy * 0.06) : 0.05;
      cut(pick, px - floor(pick.length / 2), py - floor(pick.length / 2), ambient);
    }
  }

  // The map on its own finer grid, so the coasts stay readable
  if (map) {
    const pitch = WALL_MAP_PITCH;
    for (let py = map.top; py < map.top + map.h; py += pitch) {
      for (let px = map.left; px < map.left + map.w; px += pitch) {
        const mark = mapAt(map, px, py, pitch);
        const shape = MAP_SHAPES[mark];
        if (!shape) continue;
        const ambient = wall.night ? MAP_GLOW[mark] : 0.05;
        cut(shape, px, py, ambient);
      }
    }
  }

  // The metal has thickness: the top and left inner edges of each hole sit in shadow
  for (let i = artW; i < n; i++) {
    if (wall.cut[i] && (!wall.cut[i - artW] || !wall.cut[i - 1])) wall.cut[i] = 2;
  }
  for (let i = 0; i < n; i++) {
    if (!wall.cut[i]) continue;
    const x = i % artW;
    const y = floor(i / artW);
    // With reduced motion there's no moving light, so the wall stays softly lit
    const v = reducedMotion && !wall.night ? 0.2 : wall.ambient[i];
    wall.base[i] = rampIndex(WALL_LIGHT, v * (wall.cut[i] === 2 ? WALL_EDGE : 1), x, y);
  }
}

// Where the map sits, in art px: as wide as the wall allows, centered (lower
// on tall screens, where the face game fills the bottom). null when too small.
function mapBox() {
  const nh = WALL_MAP.length;
  const nw = WALL_MAP[0].length;
  const tall = artW < artH;
  const w = floor(min(artW * 0.98, artH * 0.96 * nw / nh));
  const h = round(w * nh / nw);
  if (w < 120) return null; // too small to read
  const top = constrain(round(artH * (tall ? 0.6 : 0.5) - h / 2), 0, artH - h);
  return { left: round((artW - w) / 2), top, w, h };
}

// The strongest map mark in the patch of art px at (px, py), size x size:
// L land, g grid, o ocean, ' ' outside the map
function mapAt(box, px, py, size) {
  if (!box || px + size <= box.left || py + size <= box.top || px >= box.left + box.w || py >= box.top + box.h) return ' ';
  const nh = WALL_MAP.length;
  const nw = WALL_MAP[0].length;
  const sx0 = max(0, floor((px - box.left) * nw / box.w));
  const sy0 = max(0, floor((py - box.top) * nh / box.h));
  const sx1 = min(nw, max(sx0 + 1, ceil((px + size - box.left) * nw / box.w)));
  const sy1 = min(nh, max(sy0 + 1, ceil((py + size - box.top) * nh / box.h)));
  let best = ' ';
  for (let sy = sy0; sy < sy1; sy++) {
    for (let sx = sx0; sx < sx1; sx++) {
      const ch = WALL_MAP[sy][sx];
      if (MAP_RANK[ch] > MAP_RANK[best]) best = ch;
    }
  }
  return best;
}

function drawWall() {
  buf.set(wall.base);
  if (reducedMotion) return;
  const now = millis();

  // The light follows the mouse; on touch it drifts, and jumps to a tap for a while
  let target;
  if (pointer && pointerType === 'mouse') {
    target = pointer;
  } else if (wall.tap && now - wall.tap.since < 2500) {
    target = wall.tap;
  } else {
    const t = now * 0.001;
    target = { x: artW * (0.5 + 0.34 * sin(t * 0.13)), y: artH * (0.5 + 0.3 * sin(t * 0.21 + 1)) };
  }
  if (!wall.glow) wall.glow = { x: target.x, y: target.y };
  wall.glow.x += (target.x - wall.glow.x) * 0.14;
  wall.glow.y += (target.y - wall.glow.y) * 0.14;

  const sources = [{ x: wall.glow.x, y: wall.glow.y, r: WALL_GLOW_RADIUS / pix, power: wall.night ? 0.5 : 0.8 }];
  wall.flares = wall.flares.filter((f) => now - f.since < WALL_FLARE_MS);
  for (const f of wall.flares) {
    const age = (now - f.since) / WALL_FLARE_MS;
    sources.push({ x: f.x, y: f.y, r: (60 + 260 * age) / pix, power: 0.7 * (1 - age) });
  }

  // Relight only the cutouts inside the lights' reach
  let x0 = artW;
  let y0 = artH;
  let x1 = 0;
  let y1 = 0;
  for (const s of sources) {
    x0 = min(x0, floor(s.x - s.r));
    y0 = min(y0, floor(s.y - s.r));
    x1 = max(x1, ceil(s.x + s.r));
    y1 = max(y1, ceil(s.y + s.r));
  }
  x0 = max(0, x0);
  y0 = max(0, y0);
  x1 = min(artW - 1, x1);
  y1 = min(artH - 1, y1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * artW + x;
      const cut = wall.cut[i];
      if (!cut) continue;
      let v = wall.ambient[i];
      for (const s of sources) {
        const dx = (x + 0.5 - s.x) / s.r;
        const dy = (y + 0.5 - s.y) / s.r;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1) v += s.power * (1 - d2) * (1 - d2);
      }
      buf[i] = rampIndex(WALL_LIGHT, cut === 2 ? v * WALL_EDGE : v, x, y);
    }
  }
}

// The small sun/moon switch beside OZ: night lights up the whole wall
function buildWallSwitch() {
  try {
    wall.night = localStorage.getItem('oz-wall') !== 'day';
  } catch {
    // Storage blocked: stay with night
  }
  const button = document.createElement('button');
  button.className = 'btn btn-icon wall-switch';
  button.type = 'button';
  const sync = () => {
    setIcon(button, wall.night ? 'moon' : 'sun', wall.night ? 'Night: the wall is lit. Switch to day' : 'Day: switch to night');
    button.setAttribute('aria-pressed', String(wall.night));
  };
  button.addEventListener('click', () => {
    wall.night = !wall.night;
    try {
      localStorage.setItem('oz-wall', wall.night ? 'night' : 'day');
    } catch {
      // Storage blocked: the choice lasts until the page closes
    }
    if (buf) buildWall();
    sync();
  });
  sync();
  // In the header, beside the OZ button
  document.getElementById('handle').after(button);
}

function drawHero() {
  if (!heroInk.length || !sectionVisible('home')) return;
  const shift = Math.round(sectionTop('home')) * artW; // whole rows, so pixels stay put
  for (const i of heroHalo) {
    const j = i + shift;
    if (j >= 0 && j < buf.length) buf[j] = DARKEST;
  }
  for (const i of heroInk) {
    const j = i + shift;
    if (j >= 0 && j < buf.length) buf[j] = LIGHTEST;
  }
}

function launchImageFirework(originX, originY) {
  for (const sprite of sprites) {
    const angle = random(TWO_PI);
    const speed = random(2.2, 5.2) / pix;
    imageFireworks.push({
      sprite,
      x: originX,
      y: originY,
      velocityX: cos(angle) * speed,
      velocityY: sin(angle) * speed - 1.2 / pix,
      // Drawn 1:1 with a 1px frame and only a slight tilt, so the dither stays readable
      rotation: random(-0.3, 0.3),
      rotationSpeed: random(-0.012, 0.012),
      size: SPRITE_SIZE + 2,
      life: random(70, 100),
    });
  }
}

// Photos fly out as full-color dithered snapshots in a dark frame and dissolve away
function updateImageFireworks() {
  for (const particle of imageFireworks) {
    particle.x += particle.velocityX;
    particle.y += particle.velocityY;
    particle.velocityY += 0.055 / pix;
    particle.velocityX *= 0.985;
    particle.rotation += particle.rotationSpeed;
    particle.life -= 1;

    const half = particle.size / 2;
    const reach = ceil(half * 1.42);
    const c = cos(-particle.rotation);
    const s = sin(-particle.rotation);
    const fade = min(1, particle.life / 30);
    const cx = round(particle.x);
    const cy = round(particle.y);
    for (let y = max(0, cy - reach); y <= min(artH - 1, cy + reach); y++) {
      for (let x = max(0, cx - reach); x <= min(artW - 1, cx + reach); x++) {
        if (BAYER[(y & 3) * 4 + (x & 3)] > fade) continue;
        const rx = x + 0.5 - cx;
        const ry = y + 0.5 - cy;
        const u = rx * c - ry * s;
        const v = rx * s + ry * c;
        if (abs(u) >= half || abs(v) >= half) continue;
        let tone = DARKEST;
        if (abs(u) < half - 1 && abs(v) < half - 1) {
          const inner = half - 1;
          const sx = min(SPRITE_SIZE - 1, floor((u / inner + 1) / 2 * SPRITE_SIZE));
          const sy = min(SPRITE_SIZE - 1, floor((v / inner + 1) / 2 * SPRITE_SIZE));
          tone = particle.sprite[sy * SPRITE_SIZE + sx];
        }
        buf[y * artW + x] = tone;
      }
    }
  }
  imageFireworks = imageFireworks.filter((particle) => particle.life > 0);
}

// Center-crop an image, shrink it to SPRITE_SIZE and dither each channel onto the photo palette
function ditherSprite(img) {
  const n = SPRITE_SIZE;
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  ctx.canvas.width = n;
  ctx.canvas.height = n;
  ctx.imageSmoothingQuality = 'high';
  const side = min(img.width, img.height);
  ctx.drawImage(img.canvas, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, n, n);
  const data = ctx.getImageData(0, 0, n, n).data;

  const sprite = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) sprite[i] = photoIndex(data, i, i % n, floor(i / n));
  return sprite;
}

// Dithers pixel i of RGBA data onto the photo palette; transparent reads as white
function photoIndex(data, i, x, y) {
  const a = data[i * 4 + 3] / 255;
  const over = (c) => 255 * (1 - a) + data[i * 4 + c] * a;
  return rgbIndex(over(0), over(1), over(2), x, y);
}

// Dithers one color (0-255 channels) at art px x, y onto the photo palette
function rgbIndex(r, g, b, x, y) {
  const top = PHOTO_LEVELS - 1;
  const threshold = BAYER[(y & 3) * 4 + (x & 3)];
  const level = (v) => min(top, floor(v / 255 * top + threshold));
  return PHOTO_BASE + (level(r) * PHOTO_LEVELS + level(g)) * PHOTO_LEVELS + level(b);
}

function canvas2d(w, h) {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  ctx.canvas.width = w;
  ctx.canvas.height = h;
  return ctx;
}

// Palette indices (w x h art px) to a canvas, each art px scaled up crisply
function renderPixels(pixels, w, h, scale = EXPORT_SCALE) {
  const small = document.createElement('canvas');
  small.width = w;
  small.height = h;
  const ctx = small.getContext('2d');
  const image = ctx.createImageData(w, h);
  const out = new Uint32Array(image.data.buffer);
  for (let i = 0; i < pixels.length; i++) out[i] = palette32[pixels[i]];
  ctx.putImageData(image, 0, 0);

  const big = document.createElement('canvas');
  big.width = w * scale;
  big.height = h * scale;
  const bigCtx = big.getContext('2d');
  bigCtx.imageSmoothingEnabled = false;
  bigCtx.drawImage(small, 0, 0, big.width, big.height);
  return big;
}

// Save a drawing as a PNG on the visitor's computer
function downloadArt(pixels, w, h, filename) {
  renderPixels(pixels, w, h).toBlob((blob) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }, 'image/png');
}

// Send a drawing to my inbox through Formspree. Returns true when it went through.
// Free Formspree plans drop attachments, so the picture travels inside a link to
// view.html on this site: the PNG rides in the link itself (after the #), and
// that page shows it. One click from the email.
async function mailArt(pixels, w, h, { kind, subject, message, replyTo }) {
  const png = renderPixels(pixels, w, h, 1).toDataURL('image/png').split(',')[1];
  const base64url = png.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const link = new URL(`view.html#${kind}/${base64url}`, location.href).href;

  const form = new FormData();
  form.append('_subject', subject);
  form.append('message', `${message}\n\nSee it here: ${link}`);
  if (replyTo) form.append('email', replyTo);
  return fetch(FORMSPREE, { method: 'POST', body: form, headers: { Accept: 'application/json' } })
    .then((response) => response.ok)
    .catch(() => false);
}

// A DOM element's box in art px (pass the element or its id)
function domRect(target) {
  const el = typeof target === 'string' ? document.getElementById(target) : target;
  const r = el.getBoundingClientRect();
  return { x: r.left / pix, y: r.top / pix, w: r.width / pix, h: r.height / pix };
}

function toPixel([r, g, b]) {
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

function normalize3(x, y, z) {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

let lastSize = { w: 0, h: 0 };
function windowResized() {
  if (!cnv) return; // p5 can call this before setup() has made the canvas
  // Phone address bars grow and shrink while scrolling; only re-layout for a real change
  if (windowWidth === lastSize.w && Math.abs(windowHeight - lastSize.h) < 120) return;
  lastSize = { w: windowWidth, h: windowHeight };
  layout();
}

// Install the cursors as soon as this script loads, without waiting for p5 or the
// photos to finish loading, so the custom cursors show from the very first moment
setCursors();
