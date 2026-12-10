// Frankenstein face: put my pixelated face back together, then press Done to
// develop every piece into color.
//
// The face sits in the middle of the home screen. It loads whole and in color,
// then after a beat the parts float loose and drift apart, and bob very slightly
// where they land, so it's plain they can be picked up. A part under the
// pointer lifts a pixel (hand cursor); a held one casts a deeper shadow. Once
// you've moved a part it stays exactly where you drop it, and one dropped near
// its spot snaps in.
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
const SNAP_DISTANCE = 4;    // art px from the target that counts as placed
const TOUCH_SLOP = 22;      // screen px: a fingertip grabs the nearest part this close
const TOUCH_LIFT = 44;      // screen px: a part held by a finger rides above it, in view
const REVEAL_MS = 900;      // Done: the parts develop into color
const INTRO_HOLD_MS = 1200; // the whole face shows this long before it comes apart
const FLY_MS = 1100;        // how long the parts take to drift to their spots
const BOB_PX = 1;           // how far an untouched part bobs, art px
const BOB_RAMP_MS = 900;    // the bob eases in after a part lands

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
let introAt = null;    // when the whole face comes apart (null once it has)
let introFade = null;  // when its color started fading back to outlines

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
    scatterParts(true);
  }
  const submit = document.getElementById('face-submit');
  setIcon(submit, faceRevealed ? 'reset' : 'check', faceRevealed ? 'Start over' : 'Done');
  document.getElementById('face-download').hidden = !faceRevealed;
  document.getElementById('face-mail').hidden = !faceRevealed;
  setFaceHint(faceRevealed ? '' : 'drag the parts back onto my face');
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
  for (const piece of pieces) drawPiece(piece, piece.x, piece.y, 1, DARKEST, DOT);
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

// The space the face can use: between the name and the block under it
function faceBand() {
  const foot = localRect('hero-foot');
  const top = ceil(heroRect.y + heroRect.h + 4);
  const bottom = floor(foot.y - 3);
  return { top, bottom, foot };
}

// Scale everything into a panel centered on the screen, the bust standing on
// the hint and buttons under it
function buildFace() {
  if (!faceCrop) return;
  const aspect = faceCrop.w / faceCrop.h;
  const portrait = artW < artH;
  const { top, bottom } = faceBand();
  // Leave the sides free for the loose parts
  let panelH = round((bottom - top) * 0.94);
  const maxW = artW * (portrait ? 0.5 : 0.34);
  if (panelH * aspect > maxW) panelH = floor(maxW / aspect);
  panelH = max(16, panelH);
  const panelW = round(panelH * aspect);
  const panelX = round((artW - panelW) / 2);
  const panelY = bottom - panelH;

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
  const first = !parts.length;
  const previous = new Map(parts.map((part) => [part.name, part]));
  parts = FACE_PARTS.map(build).filter(Boolean);
  dragging = null;
  faceScale = panelH;
  const now = millis();
  for (const part of parts) {
    part.phase = random(TWO_PI);
    part.speed = random(0.0009, 0.0013); // radians per ms: a slow breath
    part.bobStart = now;
  }

  if (first) {
    // The whole face first; it comes apart after a beat (straight away with reduced motion)
    if (reducedMotion) scatterParts(false);
    else introAt = now + INTRO_HOLD_MS;
    return;
  }

  // Keep where people left the parts across resizes, scaled to the new panel
  for (const part of parts) {
    const old = previous.get(part.name);
    if (!old) continue;
    part.phase = old.phase;
    part.moved = old.moved;
    part.offX = old.offX ?? 0;
    part.offY = old.offY ?? 0;
    part.x = part.targetX + round(part.offX * panelH);
    part.y = part.targetY + round(part.offY * panelH);
  }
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

const isPlaced = (part) => !part.fly && part.x === part.targetX && part.y === part.targetY;

// Where a part shows this frame: drifting to its spot, then bobbing there until
// someone moves it. Placed, moved and held parts stay still; the one under the
// pointer lifts a pixel.
function partPosition(part, now) {
  let x = part.x;
  let y = part.y;
  if (part.fly) {
    const t = max(0, (now - part.fly.start) / part.fly.dur);
    if (t >= 1) {
      part.fly = null;
      part.bobStart = now;
    } else {
      const e = 1 - (1 - t) ** 3; // fast out of the face, easing into place
      x = lerp(part.fly.fromX, part.x, e);
      y = lerp(part.fly.fromY, part.y, e) - sin(t * PI) * part.fly.arc;
      return { x: round(x), y: round(y) };
    }
  }
  if (reducedMotion || (dragging && dragging.part === part)) return { x, y };
  if (!isPlaced(part) && !part.moved) {
    const ramp = constrain((now - part.bobStart) / BOB_RAMP_MS, 0, 1);
    const t = now * part.speed + part.phase;
    x += cos(t * 0.63) * BOB_PX * 0.6 * ramp;
    y += sin(t) * BOB_PX * ramp;
  }
  if (part === hoverPart && !dragging) y -= 1;
  return { x: round(x), y: round(y) };
}

// Before Done: the blank face is a dark silhouette and the parts are pale outlines.
// After: every piece develops into color through the dither pattern. The intro
// shows the whole face in color, which fades to outlines as it comes apart.
function drawFace() {
  if (!face) return;
  const now = millis();
  faceOY = Math.round(sectionTop('home'));

  // Hold the whole face until the loading screen is gone, so it's seen
  if (introAt !== null && document.documentElement.classList.contains('is-loading')) introAt = now + INTRO_HOLD_MS;
  if (introAt !== null && now >= introAt) {
    introAt = null;
    introFade = now;
    scatterParts(true);
  }
  let reveal = 0;
  if (faceRevealed) {
    reveal = min(1, (now - revealStart) / REVEAL_MS);
  } else if (introAt !== null) {
    reveal = 1;
  } else if (introFade !== null) {
    const t = (now - introFade) / FLY_MS;
    if (t >= 1) introFade = null;
    else reveal = 1 - t;
  }
  drawPiece(face, face.x, face.y, reveal, DARKEST, DOT);

  if (!dragging) hoverPart = pointer && pointerType === 'mouse' ? pickPart(pointer.x, pointer.y) : null;
  const active = dragging ? dragging.part : hoverPart;
  for (const part of parts) {
    const at = partPosition(part, now);
    part.drawX = at.x;
    part.drawY = at.y;
    if (part === active) drawLiftShadow(part);
    drawPiece(part, at.x, at.y, reveal, part === active ? LIGHTEST : LIGHTEST - 1, -1);
  }

  if (dragging) canvasCursor = GRAB_CURSOR;
  else if (active) canvasCursor = HAND_CURSOR;
}

function drawPiece(piece, px, py, reveal, lineTone, fillTone) {
  for (let y = 0; y < piece.h; y++) {
    const Y = py + y + faceOY;
    if (Y < 0 || Y >= artH) continue;
    for (let x = 0; x < piece.w; x++) {
      const i = y * piece.w + x;
      if (!piece.mask[i]) continue;
      const X = px + x;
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

// A lifted part casts a hard shadow one art pixel down and right (two while held)
function drawLiftShadow(part) {
  const source = faceRevealed ? part.mask : part.outline;
  const drop = dragging && dragging.part === part ? 2 : 1;
  for (let y = 0; y < part.h; y++) {
    const Y = part.drawY + y + drop + faceOY;
    if (Y < 0 || Y >= artH) continue;
    for (let x = 0; x < part.w; x++) {
      const X = part.drawX + x + drop;
      if (X < 0 || X >= artW || !source[y * part.w + x]) continue;
      buf[Y * artW + X] = DARKEST;
    }
  }
}

// Where a part was last drawn (its resting spot before the first frame)
const shownX = (part) => part.drawX ?? part.x;
const shownY = (part) => part.drawY ?? part.y;

// Topmost part with a pixel under the point (screen art px). None while the
// whole face is still showing.
function pickPart(x, y) {
  if (introAt !== null) return null;
  y -= faceOY;
  for (let k = parts.length - 1; k >= 0; k--) {
    const part = parts[k];
    const lx = floor(x) - shownX(part);
    const ly = floor(y) - shownY(part);
    if (lx >= 0 && lx < part.w && ly >= 0 && ly < part.h && part.mask[ly * part.w + lx]) return part;
  }
  return null;
}

// The part nearest a fingertip, if its box is within reach
function nearestPart(x, y, reach) {
  if (introAt !== null) return null;
  y -= faceOY;
  let best = null;
  let bestDistance = reach;
  for (let k = parts.length - 1; k >= 0; k--) {
    const part = parts[k];
    const px = shownX(part);
    const py = shownY(part);
    const dx = max(px - x, 0, x - (px + part.w));
    const dy = max(py - y, 0, y - (py + part.h));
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
  // Pick it up where it shows, mid-drift or mid-bob
  part.fly = null;
  part.x = shownX(part);
  part.y = shownY(part);
  const lift = touch ? TOUCH_LIFT / pix : 0;
  dragging = { part, dx: x - part.x, dy: y - faceOY - part.y + lift };
  hoverPart = part;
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
  part.moved = true; // it stays right where it was dropped
  storeOffset(part);
  dragging = null;
}

// Scatter the parts around the face, clear of the name, the text under the
// face and the header. With fly, they drift there from where they are now.
function scatterParts(fly) {
  if (!parts.length) return;
  const { top, foot } = faceBand();
  const bust = { x: face.x, y: face.y, w: face.w, h: face.h };
  const avoid = [grow(bust, 4), grow(heroRect, 2), grow(foot, 2), domRect('nav')];
  const side = round(margin / pix / 2);
  const zone = { x: side, y: top, w: artW - side * 2, h: max(1, floor(foot.y) - 2 - top) };
  const center = { x: face.x + face.w / 2, y: face.y + face.h / 2 };
  const now = millis();

  const placed = [];
  for (const part of [...parts].sort((a, b) => b.w * b.h - a.w * a.h)) {
    let best = null;
    for (let attempt = 0; attempt < 200; attempt++) {
      const spot = {
        x: floor(random(zone.x, max(zone.x, zone.x + zone.w - part.w))),
        y: floor(random(zone.y, max(zone.y, zone.y + zone.h - part.h))),
        w: part.w,
        h: part.h,
      };
      // Stay off everything, then off each other, and prefer spots near the face
      const reach = Math.hypot(spot.x + spot.w / 2 - center.x, spot.y + spot.h / 2 - center.y) / max(artW, artH);
      const score = avoid.reduce((sum, rect) => sum + overlap(spot, rect) * 4, 0)
        + placed.reduce((sum, rect) => sum + overlap(grow(spot, 2), rect), 0)
        + reach * part.w * part.h * 0.6;
      if (!best || score < best.score) best = { ...spot, score };
    }
    if (fly && !reducedMotion) {
      part.fly = { fromX: shownX(part), fromY: shownY(part), start: now + random(0, 140), dur: FLY_MS, arc: random(4, 12) };
    }
    part.x = best.x;
    part.y = best.y;
    part.moved = false;
    part.bobStart = now + FLY_MS;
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
