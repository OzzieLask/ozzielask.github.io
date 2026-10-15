// Letter: visitors write me a note with a quill on ruled paper, then send it.
//
// The paper lives in the art canvas inside #letter-slot, like the face game.
// The quill has a broad nib held at 45°, so strokes go thick and thin with
// direction like real calligraphy. It runs dry as you write (the line fades
// out through the dither) until you dip it again, and resting the nib in one
// spot pools a blot.

const LINE_GAP = 12;        // art px between ruled lines
const PAPER_TOP = 14;       // first ruled line
const PAPER_MARGIN = 10;    // the left margin rule
const NIB = 1;              // nib reaches this many px each way along its 45° edge
const INK_PER_DAB = 0.0004; // a full well is about 2500 dabs, a few lines of writing
const LOW_INK = 0.3;        // below this the stroke starts to fade
const BLOT_MS = 600;        // holding still this long starts a blot
const UNDO_LIMIT = 25;

let letter = null;   // { w, h, ink } in letter px, ink is 1 where written
let quill = null;    // { x, y, still } while the nib is down, in letter px
let inkLevel = 1;
let undoStack = [];
let shownInk = -1;

registerGame('contact', {
  setup() {
    document.getElementById('email-button').href = `mailto:${EMAIL}`;
    // A zero-width space lets narrow screens wrap the address after the @, not mid-word
    document.getElementById('email-text').textContent = EMAIL.replace('@', '@​');
    document.getElementById('copy-email').addEventListener('click', copyEmail);
    document.getElementById('ink-dip').addEventListener('click', dipQuill);
    document.getElementById('letter-undo').addEventListener('click', undoStroke);
    document.getElementById('letter-clear').addEventListener('click', clearLetter);
    document.getElementById('letter-send').addEventListener('click', sendLetter);
  },

  build() {
    fitLetter();
  },

  draw() {
    fitLetter();
    const slot = letterSlot();

    // Resting the nib pools ink into a growing blot
    if (quill && millis() - quill.still > BLOT_MS) {
      const r = min(2.5, 1 + (millis() - quill.still - BLOT_MS) / 400);
      for (let y = -3; y <= 3; y++) {
        for (let x = -3; x <= 3; x++) if (x * x + y * y <= r * r) inkPixel(quill.x + x, quill.y + y);
      }
      inkLevel = max(0, inkLevel - INK_PER_DAB);
    }

    for (let y = max(0, -slot.y); y < min(letter.h, artH - slot.y); y++) {
      const row = (slot.y + y) * artW + slot.x;
      for (let x = max(0, -slot.x); x < min(letter.w, artW - slot.x); x++) buf[row + x] = paperTone(x, y);
    }
    updateInkMeter();
  },

  pressed(x, y) {
    const local = toLetter(x, y);
    if (!local) return false;
    pushUndo();
    quill = { ...local, still: millis() };
    dab(local.x, local.y);
    if (inkLevel <= 0) setStatus('Out of ink. Dip the quill.');
    return true;
  },

  dragged(x, y) {
    if (!quill) return;
    const nx = floor(x) - letterSlot().x;
    const ny = floor(y) - letterSlot().y;
    if (nx === quill.x && ny === quill.y) return;
    strokeTo(quill.x, quill.y, nx, ny);
    quill = { x: nx, y: ny, still: millis() };
  },

  released() {
    quill = null;
  },
});

// Paper, ruled lines, a margin rule, a little grain, then the ink on top
function paperTone(x, y) {
  if (letter.ink[y * letter.w + x]) return DARKEST;
  if (y >= PAPER_TOP && (y - PAPER_TOP) % LINE_GAP === 0) return LIGHTEST - 1;
  if (x === PAPER_MARGIN) return BACKGROUND + 1;
  if (((Math.imul(x, 374761393) ^ Math.imul(y, 668265263)) >>> 0) % 127 === 0) return LIGHTEST - 1;
  return LIGHTEST;
}

// Walk to the new point one axis step at a time, dabbing as we go. Diagonal steps
// would leave gaps between the diagonal nib marks, like a checkerboard.
function strokeTo(x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const sx = Math.sign(dx);
  const sy = Math.sign(dy);
  let x = x0;
  let y = y0;
  while (x !== x1 || y !== y1) {
    // Take whichever step stays closer to the straight line
    const offX = abs((x + sx - x0) * dy - (y - y0) * dx);
    const offY = abs((x - x0) * dy - (y + sy - y0) * dx);
    if (y === y1 || (x !== x1 && offX <= offY)) x += sx;
    else y += sy;
    dab(x, y);
  }
}

// One touch of the nib: a short diagonal edge, fading through the dither as the ink runs low
function dab(x, y) {
  if (inkLevel <= 0) return;
  const strength = min(1, inkLevel / LOW_INK);
  for (let k = -NIB; k <= NIB; k++) {
    const px = x + k;
    const py = y - k;
    if (BAYER[(py & 3) * 4 + (px & 3)] < strength) inkPixel(px, py);
  }
  inkLevel = max(0, inkLevel - INK_PER_DAB);
  if (inkLevel === 0) setStatus('Out of ink. Dip the quill.');
}

function inkPixel(x, y) {
  if (x >= 0 && x < letter.w && y >= 0 && y < letter.h) letter.ink[y * letter.w + x] = 1;
}

function dipQuill() {
  inkLevel = 1;
  setStatus('Fresh ink.');
}

function pushUndo() {
  undoStack.push(letter.ink.slice());
  if (undoStack.length > UNDO_LIMIT) undoStack.shift();
}

function undoStroke() {
  if (undoStack.length) letter.ink = undoStack.pop();
}

function clearLetter() {
  pushUndo();
  letter.ink.fill(0);
}

async function sendLetter() {
  if (!letter.ink.includes(1)) {
    setStatus('Write something first.');
    return;
  }
  const pixels = new Uint8Array(letter.w * letter.h);
  for (let y = 0; y < letter.h; y++) {
    for (let x = 0; x < letter.w; x++) pixels[y * letter.w + x] = paperTone(x, y);
  }
  const button = document.getElementById('letter-send');
  const replyTo = document.getElementById('letter-reply').value.trim();
  button.disabled = true;
  setStatus('Sending...');
  const sent = await mailArt(pixels, letter.w, letter.h, {
    kind: 'letter',
    subject: 'A letter for Oz',
    message: replyTo ? `A visitor wrote you a letter. Reply to ${replyTo}.` : 'A visitor wrote you a letter.',
    replyTo,
  });
  button.disabled = false;
  if (sent) {
    setStatus('Sent! Thanks for writing.');
  } else {
    downloadArt(pixels, letter.w, letter.h, 'letter-to-oz.png');
    setStatus(`Couldn't send it, so it's saved instead. You can email it to ${EMAIL}.`);
  }
}

async function copyEmail() {
  const button = document.getElementById('copy-email');
  try {
    await navigator.clipboard.writeText(EMAIL);
    setIcon(button, 'check', 'Copied!');
  } catch (error) {
    return;
  }
  setTimeout(() => setIcon(button, 'copy', 'Copy my email'), 1600);
}

// Match the paper to the slot's size, keeping what's written
function fitLetter() {
  const slot = letterSlot();
  if (letter && letter.w === slot.w && letter.h === slot.h) return;
  const ink = new Uint8Array(max(0, slot.w * slot.h));
  if (letter) {
    for (let y = 0; y < min(letter.h, slot.h); y++) {
      for (let x = 0; x < min(letter.w, slot.w); x++) ink[y * slot.w + x] = letter.ink[y * letter.w + x];
    }
  }
  letter = { w: slot.w, h: slot.h, ink };
  undoStack = [];
}

function toLetter(x, y) {
  const slot = letterSlot();
  const lx = floor(x) - slot.x;
  const ly = floor(y) - slot.y;
  return lx >= 0 && lx < slot.w && ly >= 0 && ly < slot.h ? { x: lx, y: ly } : null;
}

// The slot's box in whole art px
function letterSlot() {
  const r = domRect('letter-slot');
  const x = ceil(r.x);
  const y = ceil(r.y);
  return { x, y, w: max(0, floor(r.x + r.w) - x), h: max(0, floor(r.y + r.h) - y) };
}

function updateInkMeter() {
  const level = ceil(inkLevel * 10) / 10; // the meter moves in tenths, like a pixel bar
  if (level === shownInk) return;
  shownInk = level;
  document.getElementById('ink-fill').style.width = `${level * 100}%`;
  document.getElementById('ink-dip').classList.toggle('is-low', inkLevel < LOW_INK);
}

function setStatus(text) {
  document.getElementById('letter-status').textContent = text;
}
