// Playground: a pixel photo booth. Photos of me, cropped to the same head-and-
// shoulders framing and dithered at finer pixels than the rest of the site so
// they read clearly, with a sticker sheet along the bottom. Peel as many copies
// of a sticker off the sheet as you like (the corner curls up as it comes off),
// and drop one off the photo to throw it away. Googly pupils follow the pointer.
// The button in the corner cycles photos; each photo keeps its own stickers.
//
// The booth draws into its own canvas inside #play-slot (the main art canvas
// can't draw pixels this small), but it plugs into the shared engine like the
// other games for drawing and input.

// crop: the square of the source photo to show, [left, top, size] in source px,
// chosen so the face sits in the same place in every photo
const PHOTOS = [
  { src: 'mes/part1.webp', mirror: true, crop: [0, 303, 888] },
  { src: 'mes/part2.webp', crop: [245, 581, 830] },
  { src: 'mes/part3.webp', crop: [443, 537, 364] },
];

// Sticker art, one letter per pixel ('.' is clear). Each letter is a web-safe
// color as red, green, blue levels from 0 to 5.
const STICKER_INKS = {
  K: [0, 0, 0], W: [5, 5, 5], R: [5, 0, 0], Y: [5, 5, 0],
  P: [5, 2, 4], G: [5, 4, 0], B: [0, 3, 5], D: [1, 1, 1],
};
const STICKER_ART = {
  'googly eyes': googlyArt(),
  mustache: [
    '.KK..........KK.',
    'K...KKK..KKK...K',
    'K..KKKKKKKKKK..K',
    '.KKKKKKKKKKKKKK.',
    '...KKKK..KKKK...',
  ],
  sunglasses: [
    'KKKKKKKKKKKKKKKKKKKK',
    'KDDDDDDKKKKKKDDDDDDK',
    'KDWDDDDK....KDWDDDDK',
    '.KDDDDK......KDDDDK.',
    '..KKKK........KKKK..',
  ],
  nose: circleArt(3, 'R', 'K', [[2, 1]]),
  'party hat': [
    '.....W.....',
    '....WWW....',
    '.....K.....',
    '....KYK....',
    '....KYK....',
    '...KPPPK...',
    '...KPPPK...',
    '..KYYYYYK..',
    '..KYYYYYK..',
    '.KPPPPPPPK.',
    '.KPPPPPPPK.',
    'KYYYYYYYYYK',
    'KKKKKKKKKKK',
  ],
  crown: [
    'K.....K.....K',
    'KK...KGK...KK',
    'KGK.KGGGK.KGK',
    'KGGKGGRGGKGGK',
    'KGGGGGGGGGGGK',
    'KGRGGGBGGGRGK',
    'KGGGGGGGGGGGK',
    'KKKKKKKKKKKKK',
  ],
  'bow tie': [
    'KK.........KK',
    'KRK.......KRK',
    'KRRK.KKK.KRRK',
    'KRRRKRRRKRRRK',
    'KRRK.KKK.KRRK',
    'KRK.......KRK',
    'KK.........KK',
  ],
  heart: [
    '.KK.KK.',
    'KRRKRRK',
    'KRRRRRK',
    '.KRRRK.',
    '..KRK..',
    '...K...',
  ],
};
const SHEET_COLUMNS = 4;               // the sheet holds the stickers in rows of this many
const GOOGLY_EYES = [[5, 5], [17, 5]]; // eye centers in the googly sticker, border included
const PEEL_MS = 160;                   // how long a sticker takes to peel up
const PRESS_MS = 110;                  // and to press flat again when dropped
const PEEL_CURL = 0.45;                // how far the corner curls, as a share of the sticker

const stickers = {};                      // name -> { w, h, px } with its white sticker border
const photoImages = PHOTOS.map(() => null);
const placedStickers = PHOTOS.map(() => []); // per photo: [{ name, cx, cy }] back to front, centers as photo fractions
let photoNow = 0;
let booth = null;    // the booth's own canvas and buffers, sized to the slot
let held = null;     // { sticker, ox, oy, since } while dragging
let flattening = null; // { sticker, since } while a dropped sticker presses flat

registerGame('about', {
  setup() {
    for (const [name, rows] of Object.entries(STICKER_ART)) stickers[name] = buildSticker(rows);
    PHOTOS.forEach((photo, i) => {
      const img = new Image();
      img.onload = () => {
        photoImages[i] = img;
        if (booth) booth.baseKey = null;
      };
      img.src = photo.src;
    });
    const canvas = document.createElement('canvas');
    canvas.className = 'booth-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.getElementById('play-slot').prepend(canvas);
    booth = { canvas, ctx: canvas.getContext('2d'), w: 0, h: 0, baseKey: null };

    const button = document.getElementById('play-cycle');
    button.addEventListener('click', () => {
      photoNow = (photoNow + 1) % PHOTOS.length;
      held = null;
      flattening = null;
      booth.baseKey = null;
      button.setAttribute('aria-label', `Next photo (showing ${photoNow + 1} of ${PHOTOS.length})`);
      button.title = button.getAttribute('aria-label');
    });
  },

  build() {},

  draw() {
    sizeBooth();
    if (!booth.w || !booth.h) return;
    if (booth.baseKey !== `${photoNow}|${booth.w}|${booth.h}`) buildBase();
    booth.buf.set(booth.base);

    const now = millis();
    const hand = boothPointer();
    let hover = false;
    for (const slot of booth.sheet) {
      drawSticker(slot.name, slot.left, slot.top, 0);
      if (hand && hitSticker(slot.name, slot.left, slot.top, hand.x, hand.y)) hover = true;
    }
    for (const s of placedStickers[photoNow]) {
      if (held && held.sticker === s) continue;
      const { left, top } = placedBox(s);
      let peel = 0;
      if (flattening && flattening.sticker === s) {
        peel = 1 - (now - flattening.since) / PRESS_MS;
        if (peel <= 0) flattening = null;
      }
      drawSticker(s.name, left, top, max(0, peel));
      if (hand && hitSticker(s.name, left, top, hand.x, hand.y)) hover = true;
    }
    if (held) {
      const { left, top } = placedBox(held.sticker);
      const peel = min(1, (now - held.since) / PEEL_MS);
      drawSticker(held.sticker.name, left + booth.s, top + booth.s, peel, DARKEST); // lift shadow
      drawSticker(held.sticker.name, left, top, peel);
    }
    if (hover || held) canvasCursor = HAND_CURSOR;

    for (let i = 0; i < booth.buf.length; i++) booth.out[i] = palette32[booth.buf[i]];
    booth.ctx.putImageData(booth.image, 0, 0);
  },

  // Anywhere in the booth keeps the photo fireworks out; a sticker starts a drag
  pressed(x, y, pointerType) {
    const p = toBooth(x, y);
    if (!p) return false;
    // A finger covers what it holds, so a touched sticker rides a little above it
    const lift = pointerType === 'mouse' ? 0 : 30 / booth.fine;
    const placed = placedStickers[photoNow];
    for (let k = placed.length - 1; k >= 0; k--) {
      const s = placed[k];
      const { left, top } = placedBox(s);
      if (!hitSticker(s.name, left, top, p.x, p.y)) continue;
      placed.splice(k, 1);
      placed.push(s); // to the top of the pile
      held = { sticker: s, ox: p.x - left, oy: p.y - top + lift, since: millis() };
      return true;
    }
    // Peel a fresh copy off the sheet
    for (const slot of booth.sheet) {
      if (!hitSticker(slot.name, slot.left, slot.top, p.x, p.y)) continue;
      const st = stickers[slot.name];
      const s = {
        name: slot.name,
        cx: (slot.left + st.w * booth.s / 2) / booth.photo.w,
        cy: (slot.top + st.h * booth.s / 2) / booth.photo.h,
      };
      placed.push(s);
      held = { sticker: s, ox: p.x - slot.left, oy: p.y - slot.top + lift, since: millis() };
      return true;
    }
    return true;
  },

  dragged(x, y) {
    if (!held) return;
    const r = booth.canvas.getBoundingClientRect();
    const bx = (x * pix - r.left) / booth.fine;
    const by = (y * pix - r.top) / booth.fine;
    const st = stickers[held.sticker.name];
    held.sticker.cx = (bx - held.ox + st.w * booth.s / 2) / booth.photo.w;
    held.sticker.cy = (by - held.oy + st.h * booth.s / 2) / booth.photo.h;
  },

  // Dropped on the photo, it presses flat; dropped anywhere else, it's thrown away
  released() {
    if (!held) return;
    const s = held.sticker;
    if (s.cx >= 0 && s.cx <= 1 && s.cy >= 0 && s.cy <= 1) {
      flattening = { sticker: s, since: millis() };
    } else {
      const placed = placedStickers[photoNow];
      placed.splice(placed.indexOf(s), 1);
    }
    held = null;
  },

  // A finger on a sticker (or the sheet) drags it instead of scrolling the page
  claimsTouch(x, y) {
    const p = toBooth(x, y);
    if (!p) return false;
    const onPlaced = placedStickers[photoNow].some((s) => {
      const { left, top } = placedBox(s);
      return hitSticker(s.name, left, top, p.x, p.y);
    });
    return onPlaced || booth.sheet.some((slot) => hitSticker(slot.name, slot.left, slot.top, p.x, p.y));
  },
});

// Size the booth canvas to the slot. Its pixels are about half the size of the
// site's (at least 2x the detail); stickers are drawn at the site's own pixel size.
function sizeBooth() {
  const r = document.getElementById('play-slot').getBoundingClientRect();
  const fine = max(1, floor(pix / 2));
  const w = floor(r.width / fine);
  const h = floor(r.height / fine);
  // Hidden or collapsed: draw nothing rather than make a zero-sized image
  if (!w || !h) {
    booth.w = 0;
    booth.h = 0;
    return;
  }
  if (w === booth.w && h === booth.h && fine === booth.fine) return;
  Object.assign(booth, { w, h, fine, s: max(1, round(pix / fine)), baseKey: null });
  booth.canvas.width = w;
  booth.canvas.height = h;
  booth.canvas.style.width = `${w * fine}px`;
  booth.canvas.style.height = `${h * fine}px`;
  booth.image = booth.ctx.createImageData(w, h);
  booth.out = new Uint32Array(booth.image.data.buffer);
  booth.buf = new Uint8Array(w * h);
  booth.base = new Uint8Array(w * h);
  // The photo is a square across the top; the sticker sheet fills the rest
  booth.photo = { w, h: min(w, h) };
  layoutSheet();
}

// Sticker sheet slots, centered in a grid of cells along the bottom
function layoutSheet() {
  const names = Object.keys(STICKER_ART);
  const rows = Math.ceil(names.length / SHEET_COLUMNS);
  const top = booth.photo.h;
  const cellW = booth.w / SHEET_COLUMNS;
  const cellH = (booth.h - top) / rows;
  booth.sheet = names.map((name, i) => {
    const st = stickers[name];
    const col = i % SHEET_COLUMNS;
    const row = floor(i / SHEET_COLUMNS);
    return {
      name,
      left: round(col * cellW + (cellW - st.w * booth.s) / 2),
      top: round(top + row * cellH + (cellH - st.h * booth.s) / 2),
    };
  });
  booth.cells = { rows, cellW, cellH, top };
}

// The parts that don't move: the dithered photo and the sheet's paper
function buildBase() {
  const { w, h, photo, base } = booth;
  const img = photoImages[photoNow];
  if (img) {
    const [sx, sy, size] = PHOTOS[photoNow].crop;
    const ctx = canvas2d(photo.w, photo.h);
    ctx.imageSmoothingQuality = 'high';
    if (PHOTOS[photoNow].mirror) {
      ctx.translate(photo.w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, sx, sy, size, size, 0, 0, photo.w, photo.h);
    const data = ctx.getImageData(0, 0, photo.w, photo.h).data;
    for (let i = 0; i < photo.w * photo.h; i++) base[i] = photoIndex(data, i, i % photo.w, floor(i / photo.w));
  } else {
    // Still loading: a switched-on, empty screen
    for (let y = 0; y < photo.h; y++) base.fill(y % 2 ? DARKEST : DOT, y * w, (y + 1) * w);
  }

  // The sheet: backing paper with dotted cut lines between the stickers
  const { rows, cellW, cellH, top } = booth.cells;
  base.fill(LIGHTEST - 1, top * w, h * w);
  base.fill(DARKEST, top * w, min(h, top + booth.s) * w);
  for (let y = top + booth.s; y < h; y++) {
    for (let c = 1; c < SHEET_COLUMNS; c++) {
      const x = round(c * cellW);
      if (y % 4 < 2) base[y * w + x] = BACKGROUND + 1;
    }
  }
  for (let r = 1; r < rows; r++) {
    const y = round(top + r * cellH);
    for (let x = 0; x < w; x++) if (x % 4 < 2) base[y * w + x] = BACKGROUND + 1;
  }
  booth.baseKey = `${photoNow}|${w}|${h}`;
}

// A placed sticker's top-left in booth px, from its center stored as a photo fraction
function placedBox(s) {
  const st = stickers[s.name];
  return {
    left: round(s.cx * booth.photo.w - st.w * booth.s / 2),
    top: round(s.cy * booth.photo.h - st.h * booth.s / 2),
  };
}

// Art px (screen) to booth px, or null when outside the booth
function toBooth(x, y) {
  if (!booth || !booth.w) return null;
  const r = booth.canvas.getBoundingClientRect();
  const bx = (x * pix - r.left) / booth.fine;
  const by = (y * pix - r.top) / booth.fine;
  return bx >= 0 && by >= 0 && bx < booth.w && by < booth.h ? { x: bx, y: by } : null;
}

function boothPointer() {
  if (!pointer) return null;
  const r = booth.canvas.getBoundingClientRect();
  return { x: (pointer.x * pix - r.left) / booth.fine, y: (pointer.y * pix - r.top) / booth.fine };
}

// Is there a sticker pixel (border included) under a booth point?
function hitSticker(name, left, top, bx, by) {
  const st = stickers[name];
  const lx = floor((bx - left) / booth.s);
  const ly = floor((by - top) / booth.s);
  return lx >= 0 && ly >= 0 && lx < st.w && ly < st.h && st.px[ly * st.w + lx] >= 0;
}

// Draw a sticker at booth px, each of its pixels a booth.s square. peel (0 to 1)
// curls its top-right corner up, showing the white backing; with tone, only its
// silhouette is drawn (the lift shadow).
function drawSticker(name, left, top, peel, tone) {
  const st = stickers[name];
  const curl = round(peel * min(st.w, st.h) * PEEL_CURL);
  const put = (x, y, v) => {
    const X0 = left + x * booth.s;
    const Y0 = top + y * booth.s;
    for (let Y = max(0, Y0); Y < min(booth.h, Y0 + booth.s); Y++) {
      for (let X = max(0, X0); X < min(booth.w, X0 + booth.s); X++) booth.buf[Y * booth.w + X] = v;
    }
  };
  for (let y = 0; y < st.h; y++) {
    for (let x = 0; x < st.w; x++) {
      const d = (st.w - 1 - x) + y; // distance in from the top-right corner
      if (curl && d < curl) continue; // that corner has lifted away
      // The curled flap: the corner folded back over the sticker, white side up
      const flap = curl && x >= st.w - 1 - curl && y <= curl && d >= curl;
      if (flap) {
        if (tone === undefined) {
          const edge = d === curl || x === st.w - 1 - curl || y === curl;
          put(x, y, edge ? DARKEST : LIGHTEST);
        }
        continue;
      }
      const v = st.px[y * st.w + x];
      if (v >= 0) put(x, y, tone ?? v);
    }
  }
  if (name === 'googly eyes' && tone === undefined) drawPupils(left, top, curl);
}

// Googly pupils roll toward the pointer, and drop to the bottom when it's away
function drawPupils(left, top, curl) {
  const black = webSafe([0, 0, 0]);
  const hand = boothPointer();
  const st = stickers['googly eyes'];
  for (const [ex, ey] of GOOGLY_EYES) {
    let dx = 0;
    let dy = 1.6;
    if (hand) {
      const vx = hand.x - (left + (ex + 0.5) * booth.s);
      const vy = hand.y - (top + (ey + 0.5) * booth.s);
      const d = Math.hypot(vx, vy);
      if (d > booth.s) {
        dx = vx / d * 1.6;
        dy = vy / d * 1.6;
      }
    }
    const px = round(ex + dx - 0.5);
    const py = round(ey + dy - 0.5);
    for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const x = px + ox;
      const y = py + oy;
      if (curl && (st.w - 1 - x) + y < curl * 2) continue; // under the peeled corner
      const X0 = left + x * booth.s;
      const Y0 = top + y * booth.s;
      for (let Y = max(0, Y0); Y < min(booth.h, Y0 + booth.s); Y++) {
        for (let X = max(0, X0); X < min(booth.w, X0 + booth.s); X++) booth.buf[Y * booth.w + X] = black;
      }
    }
  }
}

// Turn art rows into palette pixels with a 1 px white sticker border all round
function buildSticker(rows) {
  const w = rows[0].length + 2;
  const h = rows.length + 2;
  const px = new Int16Array(w * h).fill(-1);
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '.') px[(y + 1) * w + x + 1] = webSafe(STICKER_INKS[ch]);
  }));
  const art = px.slice();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (art[y * w + x] >= 0) continue;
      let near = false;
      for (let oy = -1; oy <= 1 && !near; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const nx = x + ox;
          const ny = y + oy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h && art[ny * w + nx] >= 0) {
            near = true;
            break;
          }
        }
      }
      if (near) px[y * w + x] = LIGHTEST;
    }
  }
  return { w, h, px };
}

// One web-safe palette entry from red, green, blue levels (0 to 5)
function webSafe([r, g, b]) {
  return PHOTO_BASE + (r * PHOTO_LEVELS + g) * PHOTO_LEVELS + b;
}

// A filled pixel circle of radius r, with an outline and optional highlight pixels
function circleArt(r, fill, line, shine = []) {
  const size = r * 2 + 1;
  const rows = [];
  for (let y = 0; y < size; y++) {
    let row = '';
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - r, y - r);
      row += d > r + 0.4 ? '.' : d > r - 0.6 ? line : fill;
    }
    rows.push(row);
  }
  for (const [x, y] of shine) rows[y] = rows[y].slice(0, x) + 'W' + rows[y].slice(x + 1);
  return rows;
}

// Two white eyes side by side; the pupils are drawn live
function googlyArt() {
  const eye = circleArt(4, 'W', 'K');
  return eye.map((row, y) => `${row}...${eye[y]}`);
}
