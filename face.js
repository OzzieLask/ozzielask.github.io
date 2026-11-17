// Frankenstein face: drag the pixelated parts of my face onto the blank one,
// then Submit to develop every piece into color.
//
// Every PNG in mes/faceproj is the same full frame with transparency, and each
// part already sits where it belongs on the face. So a part's spot in its own
// image is its target on the blank face.
//
// It lives in the #home section. Positions are kept in section coordinates (art
// px from the section's top-left), and faceOY shifts them to the screen as the
// page scrolls.

const FACE_DIR = 'mes/faceproj';
const FACE_BASE = 'emptyface';
// Draw order, back to front
const FACE_PARTS = [
  'leftear', 'right ear',
  'left eyebrow', 'right eyebrow',
  'left eye', 'right eye',
  'nose', 'lips', 'hair',
];
const SNAP_DISTANCE = 4; // art px from the target that counts as placed
const TOUCH_SLOP = 22;   // screen px: a fingertip grabs the nearest part this close
const TOUCH_LIFT = 44;   // screen px: a part held by a finger rides above it, in view
const REVEAL_MS = 900;

let faceImages = null; // name -> HTMLImageElement, full-size originals
let faceCrop = null;   // region of the originals shown in the panel, source px
let face = null;       // the blank face, fixed in place
let parts = [];        // draggable parts, back to front
let dragging = null;   // { part, dx, dy }
let hoverPart = null;
let faceRevealed = false;
let revealStart = 0;
let faceScale = 1;     // panel height in art px, the unit part offsets are stored in
let faceOY = 0;        // the home section's top on screen, art px

// Plain images, not p5 ones: p5 would keep a full 4032px canvas copy of each
function loadFaceImages() {
  const names = [FACE_BASE, ...FACE_PARTS];
  Promise.all(names.map((name) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve([name, img]);
    img.onerror = () => reject(new Error(`Could not load ${name}.png`));
    img.src = `${FACE_DIR}/${encodeURIComponent(name)}.png`;
  }))).then((entries) => {
    faceImages = Object.fromEntries(entries);
    faceCrop = findFaceCrop();
    buildFace();
  }).catch((error) => console.error(error));
}

registerGame('home', {
  setup() {
    document.getElementById('face-submit').addEventListener('click', toggleFace);
    document.getElementById('face-download').addEventListener('click', () => {
      const { pixels, w, h } = faceSnapshot();
      downloadArt(pixels, w, h, 'face-by-me.png');
    });
    document.getElementById('face-mail').addEventListener('click', mailFace);
    loadFaceImages();
  },
  build: buildFace,
  draw: drawFace,
  pressed: facePressed,
  dragged: faceDragged,
  released: faceReleased,
  // A finger on (or right beside) a part drags it instead of scrolling the page
  claimsTouch: (x, y) => !!(pickPart(x, y) || nearestPart(x, y, TOUCH_SLOP / pix)),
});

// A DOM element's box in home-section coordinates
function localRect(id) {
  const r = domRect(id);
  return { ...r, y: r.y - sectionTop('home') };
}

function toggleFace() {
  faceRevealed = !faceRevealed;
  if (faceRevealed) {
    revealStart = millis();
    jitter = 8;
  } else {
    scatterParts();
  }
  const submit = document.getElementById('face-submit');
  setIcon(submit, faceRevealed ? 'reset' : 'check', faceRevealed ? 'Start over' : 'Done');
  document.getElementById('face-download').hidden = !faceRevealed;
  document.getElementById('face-mail').hidden = !faceRevealed;
  setFaceHint(faceRevealed ? '' : 'drag the parts onto the face');
}

// A clean render of the face and every part as placed, without the background
function faceSnapshot() {
  const pieces = [face, ...parts];
  const box = grow(pieces.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h })).reduce(union), 4);
  const x0 = max(0, floor(box.x));
  const y0 = max(0, floor(box.y));
  const w = min(artW, ceil(box.x + box.w)) - x0;
  const h = min(artH, ceil(box.y + box.h)) - y0;

  const screen = buf;
  const screenOY = faceOY;
  faceOY = 0;
  buf = new Uint8Array(artW * artH).fill(BACKGROUND);
  for (const piece of pieces) drawPiece(piece, 1, DARKEST, DOT);
  faceOY = screenOY;
  const pixels = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) pixels.set(buf.subarray((y0 + y) * artW + x0, (y0 + y) * artW + x0 + w), y * w);
  buf = screen;
  return { pixels, w, h };
}

async function mailFace() {
  const button = document.getElementById('face-mail');
  button.disabled = true;
  setFaceHint('sending...');
  const { pixels, w, h } = faceSnapshot();
  const sent = await mailArt(pixels, w, h, {
    kind: 'face',
    subject: 'Someone put your face back together',
    message: 'A visitor assembled your face on the home page.',
  });
  setFaceHint(sent ? 'sent to Oz!' : "couldn't send, try the download");
  button.disabled = false;
}

function setFaceHint(text) {
  const hint = document.getElementById('face-hint');
  hint.textContent = text;
  hint.hidden = !text;
}

// Crop the originals to the head plus some shoulder, found from the parts' alpha
function findFaceCrop() {
  const base = faceImages[FACE_BASE];
  const sourceW = base.naturalWidth;
  const sourceH = base.naturalHeight;
  const probe = 8;
  const w = ceil(sourceW / probe);
  const h = ceil(sourceH / probe);
  const ctx = canvas2d(w, h);
  let head = null;
  for (const name of FACE_PARTS) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(faceImages[name], 0, 0, w, h);
    const box = maskBounds(cleanMask(alphaMask(ctx.getImageData(0, 0, w, h).data), w, h), w, h);
    if (box) head = head ? union(head, box) : box;
  }
  if (!head) return { x: 0, y: 0, w: sourceW, h: sourceH };

  const x0 = max(0, (head.x - head.w * 0.45) * probe);
  const x1 = min(sourceW, (head.x + head.w * 1.45) * probe);
  const y0 = max(0, (head.y - head.h * 0.06) * probe);
  return { x: x0, y: y0, w: x1 - x0, h: sourceH - y0 };
}

// Scale everything into a panel in the bottom-right corner, the bust rising from the bottom edge
function buildFace() {
  if (!faceCrop) return;
  const aspect = faceCrop.w / faceCrop.h;
  const portrait = artW < artH;
  let panelW, panelX, panelH;
  if (portrait) {
    // Phones: a big bust centered at the bottom, under a band for the scattered parts
    const below = localRect('hero-actions');
    panelH = round(min(artH - (below.y + below.h) - 70, artW * 0.92 / aspect));
    panelW = round(panelH * aspect);
    panelX = round((artW - panelW) / 2);
  } else {
    panelH = round(artH * 0.58);
    if (panelH * aspect > artW * 0.6) panelH = floor(artW * 0.6 / aspect);
    panelW = round(panelH * aspect);
    panelX = artW - panelW - round(margin / pix / 2);
  }
  const panelY = artH - panelH;

  const ctx = canvas2d(panelW, panelH);
  ctx.imageSmoothingQuality = 'high';
  const build = (name) => {
    ctx.clearRect(0, 0, panelW, panelH);
    ctx.drawImage(faceImages[name], faceCrop.x, faceCrop.y, faceCrop.w, faceCrop.h, 0, 0, panelW, panelH);
    const piece = makePiece(ctx.getImageData(0, 0, panelW, panelH).data, panelW, panelH);
    if (!piece) return null;
    piece.name = name;
    piece.targetX += panelX;
    piece.targetY += panelY;
    piece.x = piece.targetX;
    piece.y = piece.targetY;
    return piece;
  };

  face = build(FACE_BASE);
  const previous = new Map(parts.map((part) => [part.name, part]));
  parts = FACE_PARTS.map(build).filter(Boolean);
  dragging = null;

  // Keep where people left the parts across resizes, scaled to the new panel
  let missing = false;
  for (const part of parts) {
    const old = previous.get(part.name);
    if (!old) {
      missing = true;
      continue;
    }
    part.offX = old.offX;
    part.offY = old.offY;
    part.x = part.targetX + round(old.offX * panelH);
    part.y = part.targetY + round(old.offY * panelH);
  }
  if (missing) scatterParts();
  faceScale = panelH;
}

function storeOffset(part) {
  part.offX = (part.x - part.targetX) / faceScale;
  part.offY = (part.y - part.targetY) / faceScale;
}

// Turn one panel-sized RGBA image into a piece cropped to its pixels
function makePiece(data, w, h) {
  const mask = cleanMask(alphaMask(data), w, h);
  const box = maskBounds(mask, w, h);
  if (!box) return null;

  const piece = {
    w: box.w,
    h: box.h,
    mask: new Uint8Array(box.w * box.h),
    color: new Uint8Array(box.w * box.h),
    outline: new Uint8Array(box.w * box.h),
    targetX: box.x,
    targetY: box.y,
  };
  for (let y = 0; y < box.h; y++) {
    for (let x = 0; x < box.w; x++) {
      const source = (box.y + y) * w + box.x + x;
      if (!mask[source]) continue;
      const i = y * box.w + x;
      piece.mask[i] = 1;
      piece.color[i] = photoIndex(data, source, x, y);
    }
  }
  const inside = (x, y) => x >= 0 && x < box.w && y >= 0 && y < box.h && piece.mask[y * box.w + x];
  for (let y = 0; y < box.h; y++) {
    for (let x = 0; x < box.w; x++) {
      if (!piece.mask[y * box.w + x]) continue;
      if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) {
        piece.outline[y * box.w + x] = 1;
      }
    }
  }
  return piece;
}

// Before Submit: the blank face is a dark silhouette and the parts are brown outlines.
// After: every piece develops into color through the dither pattern.
function drawFace() {
  if (!face) return;
  faceOY = Math.round(sectionTop('home'));
  const reveal = faceRevealed ? min(1, (millis() - revealStart) / REVEAL_MS) : 0;
  drawPiece(face, reveal, DARKEST, DOT);

  if (!dragging) hoverPart = pointer ? pickPart(pointer.x, pointer.y) : null;
  const active = dragging ? dragging.part : hoverPart;
  for (const part of parts) {
    if (dragging && part === dragging.part) drawLiftShadow(part);
    drawPiece(part, reveal, part === active ? LIGHTEST : LIGHTEST - 1, -1);
  }

  if (active) canvasCursor = HAND_CURSOR;
}

function drawPiece(piece, reveal, lineTone, fillTone) {
  for (let y = 0; y < piece.h; y++) {
    const Y = piece.y + y + faceOY;
    if (Y < 0 || Y >= artH) continue;
    for (let x = 0; x < piece.w; x++) {
      const i = y * piece.w + x;
      if (!piece.mask[i]) continue;
      const X = piece.x + x;
      if (X < 0 || X >= artW) continue;
      let tone;
      if (reveal > BAYER[(Y & 3) * 4 + (X & 3)]) tone = piece.color[i];
      else if (piece.outline[i]) tone = lineTone;
      else if (fillTone >= 0) tone = fillTone;
      else continue;
      buf[Y * artW + X] = tone;
    }
  }
}

// A held part casts a hard shadow one art pixel down and right
function drawLiftShadow(part) {
  const source = faceRevealed ? part.mask : part.outline;
  for (let y = 0; y < part.h; y++) {
    const Y = part.y + y + 1 + faceOY;
    if (Y < 0 || Y >= artH) continue;
    for (let x = 0; x < part.w; x++) {
      const X = part.x + x + 1;
      if (X < 0 || X >= artW || !source[y * part.w + x]) continue;
      buf[Y * artW + X] = DARKEST;
    }
  }
}

// Topmost part with a pixel under the point (screen art px)
function pickPart(x, y) {
  y -= faceOY;
  for (let k = parts.length - 1; k >= 0; k--) {
    const part = parts[k];
    const lx = floor(x) - part.x;
    const ly = floor(y) - part.y;
    if (lx >= 0 && lx < part.w && ly >= 0 && ly < part.h && part.mask[ly * part.w + lx]) return part;
  }
  return null;
}

// The part nearest a fingertip, if its box is within reach
function nearestPart(x, y, reach) {
  y -= faceOY;
  let best = null;
  let bestDistance = reach;
  for (let k = parts.length - 1; k >= 0; k--) {
    const part = parts[k];
    const dx = max(part.x - x, 0, x - (part.x + part.w));
    const dy = max(part.y - y, 0, y - (part.y + part.h));
    const distance = Math.hypot(dx, dy);
    if (distance < bestDistance) {
      best = part;
      bestDistance = distance;
    }
  }
  return best;
}

// Returns true when the press grabbed a part. Fingers are blunt and cover what
// they hold, so a touch grabs the nearest part within reach and lifts it above
// the fingertip while dragging.
function facePressed(x, y, pointerType) {
  const touch = pointerType !== 'mouse';
  const part = pickPart(x, y) || (touch ? nearestPart(x, y, TOUCH_SLOP / pix) : null);
  if (!part) return false;
  const lift = touch ? TOUCH_LIFT / pix : 0;
  dragging = { part, dx: x - part.x, dy: y - faceOY - part.y + lift };
  parts.splice(parts.indexOf(part), 1);
  parts.push(part);
  return true;
}

function faceDragged(x, y) {
  if (!dragging) return;
  const part = dragging.part;
  part.x = round(constrain(x - dragging.dx, -part.w / 2, artW - part.w / 2));
  part.y = round(constrain(y - faceOY - dragging.dy, -part.h / 2, artH - part.h / 2));
}

function faceReleased() {
  if (!dragging) return;
  const part = dragging.part;
  if (abs(part.x - part.targetX) <= SNAP_DISTANCE && abs(part.y - part.targetY) <= SNAP_DISTANCE) {
    part.x = part.targetX;
    part.y = part.targetY;
  }
  storeOffset(part);
  dragging = null;
}

// Scatter the parts around the lower right, off the head and clear of the text
function scatterParts() {
  if (!parts.length) return;
  const head = parts.map((p) => ({ x: p.targetX, y: p.targetY, w: p.w, h: p.h })).reduce(union);
  const avoid = [grow(head, 3), heroRect, ...['tagline', 'hero-actions', 'face-ui'].map(localRect), domRect('nav')];
  const below = localRect('hero-actions');
  const zone = artW < artH
    ? { x: 2, y: ceil(below.y + below.h + 4) } // phones: the full width under the tagline and links
    : { x: floor(artW * 0.42), y: max(floor(artH * 0.4), ceil(heroRect.y + heroRect.h + 2)) };
  zone.w = artW - 2 - zone.x;
  zone.h = artH - 2 - zone.y;

  const placed = [];
  for (const part of [...parts].sort((a, b) => b.w * b.h - a.w * a.h)) {
    let best = null;
    for (let attempt = 0; attempt < 150; attempt++) {
      const spot = {
        x: floor(random(zone.x, max(zone.x, zone.x + zone.w - part.w))),
        y: floor(random(zone.y, max(zone.y, zone.y + zone.h - part.h))),
        w: part.w,
        h: part.h,
      };
      const score = avoid.reduce((sum, rect) => sum + overlap(spot, rect) * 4, 0)
        + placed.reduce((sum, rect) => sum + overlap(spot, rect), 0);
      if (!best || score < best.score) best = { ...spot, score };
      if (score === 0) break;
    }
    part.x = best.x;
    part.y = best.y;
    storeOffset(part);
    placed.push(best);
  }
}

function alphaMask(data) {
  const mask = new Uint8Array(data.length / 4);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 127 ? 1 : 0;
  return mask;
}

// Drop stray specks: keep only blobs at least 15% the size of the biggest
function cleanMask(mask, w, h) {
  const label = new Int32Array(mask.length).fill(-1);
  const sizes = [];
  const stack = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || label[start] >= 0) continue;
    const id = sizes.length;
    let size = 0;
    label[start] = id;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop();
      size++;
      const x = i % w;
      const neighbors = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
      for (const n of neighbors) {
        if (n < 0 || n >= mask.length || !mask[n] || label[n] >= 0) continue;
        label[n] = id;
        stack.push(n);
      }
    }
    sizes.push(size);
  }
  const keep = Math.max(0, ...sizes) * 0.15;
  const clean = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) clean[i] = label[i] >= 0 && sizes[label[i]] >= keep ? 1 : 0;
  return clean;
}

function maskBounds(mask, w, h) {
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      x0 = min(x0, x);
      y0 = min(y0, y);
      x1 = max(x1, x);
      y1 = max(y1, y);
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function union(a, b) {
  const x = min(a.x, b.x);
  const y = min(a.y, b.y);
  return { x, y, w: max(a.x + a.w, b.x + b.w) - x, h: max(a.y + a.h, b.y + b.h) - y };
}

function grow(r, by) {
  return { x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 };
}

function overlap(a, b) {
  const w = min(a.x + a.w, b.x + b.w) - max(a.x, b.x);
  const h = min(a.y + a.h, b.y + b.h) - max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}
