// Placeholder content — swap these out
const NAME = 'Ozzie Lask';
const HANDLE = 'OZ';
const TAGLINE = 'Creative Interaction Designer, AET @ UT ';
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

const DOT_PUSH_RADIUS = 320; // screen px

// The floating dots: 'metaballs' melt into each other as they pass,
// 'spheres' are separate shaded balls
const DOT_STYLE = 'metaballs';
const META_THRESHOLD = 0.25; // field strength where a blob's surface sits
// Each blob's field reaches this many times its visible radius, so a lone blob
// still shows at its own size: (1 - d²/R²)² hits the threshold at d = r
const META_REACH = 1 / Math.sqrt(1 - Math.sqrt(META_THRESHOLD));
const SPRITE_SIZE = 36;      // art px the photos are dithered and drawn at
const CURSOR_SCALE = 2;      // screen px per cursor pixel

// 4x4 dither thresholds: Bayer for shading, clustered-dot for halftone shadows
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const HALFTONE = [12, 5, 6, 13, 4, 0, 1, 7, 11, 3, 2, 8, 15, 10, 9, 14].map((v) => (v + 0.5) / 16);

// One key light from the top left, fixed in the world
const LIGHT = normalize3(-0.55, -0.65, 0.52);
const GLINT = normalize3(LIGHT[0], LIGHT[1], LIGHT[2] + 1);

// Hollow bubble outlines by radius
const RINGS = {
  1: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  2: [[2, 0], [2, 1], [1, 2], [0, 2], [-1, 2], [-2, 1], [-2, 0], [-2, -1], [-1, -2], [0, -2], [1, -2], [2, -1]],
};

// Old-computer cursors, drawn left-handed: X = darkest, o = lightest, space = transparent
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
let field;          // metaball field strength per art px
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
let dots = [];
let bubbles = [];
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
    buildHero();
    for (const game of games) game.build?.(); // the face game lays out around the tagline, which can move
  });
}

function buildPage() {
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
  artW = ceil(windowWidth / pix);
  artH = ceil(windowHeight / pix);
  resizeCanvas(artW, artH);
  cnv.elt.style.width = `${artW * pix}px`;
  cnv.elt.style.height = `${artH * pix}px`;

  buf = new Uint8Array(artW * artH);
  field = new Float32Array(artW * artH);
  frameImage = drawingContext.createImageData(artW, artH);
  frame32 = new Uint32Array(frameImage.data.buffer);
  palette32 = [...PALETTE, ...PHOTO_PALETTE].map(toPixel);

  margin = round(min(windowWidth * 0.08, 96) / pix) * pix;
  document.documentElement.style.setProperty('--margin', `${margin}px`);
  document.documentElement.style.setProperty('--px', `${pix}px`);
  document.documentElement.style.setProperty('--screen-h', `${windowHeight}px`);

  buildHero();
  createDots();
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
  const top = round(artH * (artW < artH ? 0.24 : 0.5)) - size;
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

  document.getElementById('tagline').style.top = `${(top + size + round(size * 0.4)) * pix}px`;
}

function draw() {
  buf.fill(BACKGROUND);
  updateDots();
  if (DOT_STYLE === 'metaballs') {
    drawMetaballs();
  } else {
    drawShadows();
    drawDots();
  }
  if (frameCount % 8 === 0) addBubble();
  updateBubbles();
  canvasCursor = '';
  for (const game of visibleGames()) game.draw?.();
  if (document.body.style.cursor !== canvasCursor) document.body.style.cursor = canvasCursor;
  drawHero();
  updateImageFireworks();
  blit();
}

// Input goes through pointer events, so mouse, touch and pen all work the same way
let pressing = false; // a press that started on the canvas or a game area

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
  pointer = { x: event.clientX / pix, y: event.clientY / pix };
  addBubble();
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

  for (const dot of dots) {
    const distanceX = (dot.x - x) * pix;
    const distanceY = (dot.y - y) * pix;
    const distance = sqrt(distanceX * distanceX + distanceY * distanceY);
    if (distance >= DOT_PUSH_RADIUS) continue;

    const strength = (1 - distance / DOT_PUSH_RADIUS) * 1.8 / pix;
    const directionX = distance === 0 ? 1 : distanceX / distance;
    const directionY = distance === 0 ? 0 : distanceY / distance;
    dot.pushX += directionX * strength;
    dot.pushY += directionY * strength;
  }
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

// Calls fn for every art pixel inside a disc, with its normalized offset
function forDisc(cx, cy, r, fn) {
  const y0 = max(0, floor(cy - r));
  const y1 = min(artH - 1, ceil(cy + r));
  const x0 = max(0, floor(cx - r));
  const x1 = min(artW - 1, ceil(cx + r));
  for (let y = y0; y <= y1; y++) {
    const dy = (y + 0.5 - cy) / r;
    for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5 - cx) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) fn(x, y, d2, dx, dy);
    }
  }
}

function createDots() {
  dots = [];
  const dotCount = max(6, floor(windowWidth * windowHeight / 110000));
  for (let i = 0; i < dotCount; i++) {
    dots.push({
      x: random(artW),
      y: random(artH),
      r: random(45, 110) / pix,
      driftX: random(-0.18, 0.18) / pix,
      driftY: random(-0.12, 0.12) / pix,
      pushX: 0,
      pushY: 0,
    });
  }
}

function updateDots() {
  for (const dot of dots) {
    dot.x += dot.driftX + dot.pushX;
    dot.y += dot.driftY + dot.pushY;
    dot.pushX *= 0.97;
    dot.pushY *= 0.97;
    const pad = dot.r * 2;
    if (dot.x < -pad) dot.x = artW + pad;
    if (dot.x > artW + pad) dot.x = -pad;
    if (dot.y < -pad) dot.y = artH + pad;
    if (dot.y > artH + pad) dot.y = -pad;
  }
}

// Halftone shadows, offset down and right, away from the light
function drawShadows() {
  for (const dot of dots) {
    const cx = round(dot.x + dot.r * 0.3);
    const cy = round(dot.y + dot.r * 0.4);
    forDisc(cx, cy, dot.r, (x, y, d2) => {
      if (HALFTONE[(y & 3) * 4 + (x & 3)] < 0.6 * (1 - d2)) buf[y * artW + x] = DOT;
    });
  }
}

// Picks a palette index for a continuous shade, dithered between the two nearest
function dither(shade, x, y) {
  return constrain(floor(shade + BAYER[(y & 3) * 4 + (x & 3)]), 0, LIGHTEST);
}

// Each dot is a real sphere shaded per pixel, darker than the background
function drawDots() {
  for (const dot of dots) {
    const r = dot.r;
    const outline = (1 - 1.5 / r) ** 2;
    forDisc(round(dot.x), round(dot.y), r, (x, y, d2, dx, dy) => {
      let tone = DARKEST;
      if (d2 <= outline) {
        const dz = sqrt(1 - d2);
        if (dx * GLINT[0] + dy * GLINT[1] + dz * GLINT[2] > 0.98) {
          tone = LIGHTEST - 1;
        } else {
          let shade = 0.4 + 2.2 * max(0, dx * LIGHT[0] + dy * LIGHT[1] + dz * LIGHT[2]);
          // Faint rim light on the lower right, bounced off the background
          if (d2 > 0.7 && dx * 0.6 + dy * 0.8 > 0.55) shade += 0.8;
          tone = dither(shade, x, y);
        }
      }
      buf[y * artW + x] = tone;
    });
  }
}

// Metaballs: every dot adds a smooth bump to one shared field, and the blobs are
// wherever the field is strong enough. Near each other the bumps add up, so the
// blobs reach out, bridge and merge. Shading treats the field as a height map,
// lit from the same top-left light as the spheres.
function drawMetaballs() {
  field.fill(0);
  let radiusSum = 0;
  for (const dot of dots) {
    addBlob(dot.x, dot.y, dot.r);
    radiusSum += dot.r;
  }
  const r0 = radiusSum / dots.length; // typical radius, scales the slopes
  const shadowX = round(r0 * 0.3);
  const shadowY = round(r0 * 0.4);
  const T = META_THRESHOLD;
  const height = (i) => sqrt(max(0, (field[i] - T) / (1 - T)));

  for (let y = 0; y < artH; y++) {
    for (let x = 0; x < artW; x++) {
      const i = y * artW + x;
      const f = field[i];

      if (f < T) {
        // Halftone shadow: the same blobs, offset down and right
        const sx = x - shadowX;
        const sy = y - shadowY;
        if (sx < 0 || sy < 0 || sx >= artW || sy >= artH) continue;
        const shade = field[sy * artW + sx];
        if (shade > T * 0.4 && HALFTONE[(y & 3) * 4 + (x & 3)] < min(0.6, (shade - T * 0.4) * 1.5)) {
          buf[i] = DOT;
        }
        continue;
      }

      // Dark outline wherever a neighbour is outside the blob
      if (x === 0 || y === 0 || x === artW - 1 || y === artH - 1
        || field[i - 1] < T || field[i + 1] < T || field[i - artW] < T || field[i + artW] < T) {
        buf[i] = DARKEST;
        continue;
      }

      // Normal from the slope of the height map
      const nx = -(height(i + 1) - height(i - 1)) / 2 * r0;
      const ny = -(height(i + artW) - height(i - artW)) / 2 * r0;
      const length = Math.hypot(nx, ny, 1);
      const dx = nx / length;
      const dy = ny / length;
      const dz = 1 / length;
      if (dx * GLINT[0] + dy * GLINT[1] + dz * GLINT[2] > 0.98) {
        buf[i] = LIGHTEST - 1;
        continue;
      }
      let shade = 0.4 + 2.2 * max(0, dx * LIGHT[0] + dy * LIGHT[1] + dz * LIGHT[2]);
      // Faint rim light where the surface turns away on the lower right
      if (dz < 0.55 && dx * 0.6 + dy * 0.8 > 0.55) shade += 0.8;
      buf[i] = dither(shade, x, y);
    }
  }
}

// One dot's bump: (1 - d²/R²)², smooth and zero past its reach R
function addBlob(cx, cy, r) {
  const reach = r * META_REACH;
  const y0 = max(0, floor(cy - reach));
  const y1 = min(artH - 1, ceil(cy + reach));
  const x0 = max(0, floor(cx - reach));
  const x1 = min(artW - 1, ceil(cx + reach));
  const inv = 1 / (reach * reach);
  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const d2 = (dx * dx + dy * dy) * inv;
      if (d2 < 1) field[y * artW + x] += (1 - d2) * (1 - d2);
    }
  }
}

function addBubble() {
  if (!pointer) return;
  bubbles.push({
    x: pointer.x + random(-1, 1),
    y: pointer.y + random(-1, 1),
    r: random() < 0.7 ? 1 : 2,
    drift: random(-0.1, 0.1),
    rise: random(0.15, 0.4),
    life: 50,
  });
}

// Bubbles are dark on the background and light over dark dots
function updateBubbles() {
  for (const bubble of bubbles) {
    bubble.x += bubble.drift;
    bubble.y -= bubble.rise;
    bubble.life -= 1;
    const fade = bubble.life / 50;
    const bx = round(bubble.x);
    const by = round(bubble.y);
    for (const [ox, oy] of RINGS[bubble.r]) {
      const x = bx + ox;
      const y = by + oy;
      if (x < 0 || x >= artW || y < 0 || y >= artH) continue;
      if (BAYER[(y & 3) * 4 + (x & 3)] > fade) continue;
      const i = y * artW + x;
      buf[i] = buf[i] >= BACKGROUND ? DOT : BACKGROUND + 1;
    }
  }
  bubbles = bubbles.filter((bubble) => bubble.life > 0);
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
  // Phone address bars grow and shrink while scrolling; only re-layout for a real change
  if (windowWidth === lastSize.w && Math.abs(windowHeight - lastSize.h) < 120) return;
  lastSize = { w: windowWidth, h: windowHeight };
  layout();
}

// Install the cursors as soon as this script loads, without waiting for p5 or the
// photos to finish loading, so the custom cursors show from the very first moment
setCursors();
