// Playground: a pixel portrait of me that pays attention. A photo, dithered
// at finer pixels than the rest of the site, faked into moving: the head is
// warped a little toward the pointer (the face moves more than its outline, so
// it reads as a turn) and the irises slide inside the eyes. It falls asleep when nobody's
// around, gets dizzy if you circle it fast, flinches when you click it, and
// glances at whatever link or button you're about to press anywhere on the page.
// A row of outfit buttons along the bottom dresses it up, and the button in the
// corner swaps to the other photo.
//
// The booth draws into its own canvas inside #play-slot (the main art canvas
// can't draw pixels this small), but it plugs into the shared engine like the
// other games for drawing and input.

// crop: the square of the source photo to show, [left, top, size] in source px.
// face: where things are in that crop, as fractions of its width and height.
// spots: where each outfit sits (its center, or its bottom for hats).
const PORTRAITS = [
  {
    src: 'mes/part3.webp', crop: [443, 537, 364],
    face: {
      head: { x: 0.5, y: 0.42, rx: 0.27, ry: 0.29 },     // hair to chin, ear to ear
      features: { x: 0.5, y: 0.49, rx: 0.15, ry: 0.15 }, // eyes, nose, mouth: they turn further than the head
      pivot: { x: 0.5, y: 0.8 },                         // the neck, where the head tilts from
      eyes: [{ x: 0.421, y: 0.444, rx: 0.032, ry: 0.012 }, { x: 0.567, y: 0.432, rx: 0.032, ry: 0.012 }],
      brows: [{ x: 0.42, y: 0.4 }, { x: 0.565, y: 0.39 }],
      brow: { rx: 0.06, ry: 0.025 },
    },
    spots: {
      shades: { x: 0.494, y: 0.442, width: 0.28 },
      'party hat': { x: 0.45, y: 0.27, width: 0.16 },
      crown: { x: 0.5, y: 0.28, width: 0.24 },
      mustache: { x: 0.503, y: 0.55, width: 0.15 },
      'bow tie': { x: 0.5, y: 0.88, width: 0.15 },
    },
  },
  {
    // Three-quarter view, flipped so it faces into the page
    src: 'mes/part1.webp', mirror: true, crop: [0, 303, 888],
    face: {
      head: { x: 0.53, y: 0.41, rx: 0.23, ry: 0.26 },
      features: { x: 0.42, y: 0.46, rx: 0.12, ry: 0.13 },
      pivot: { x: 0.53, y: 0.78 },
      // lidSkin: the brows sit too close above these eyes, so the lids borrow cheek skin from here
      eyes: [
        { x: 0.379, y: 0.418, rx: 0.013, ry: 0.009, lidSkin: { x: 0.4, y: 0.445 } },
        { x: 0.457, y: 0.419, rx: 0.03, ry: 0.01, lidSkin: { x: 0.47, y: 0.458 } },
      ],
      brows: [{ x: 0.38, y: 0.392 }, { x: 0.46, y: 0.387 }],
      brow: { rx: 0.045, ry: 0.02 },
    },
    spots: {
      shades: { x: 0.42, y: 0.42, width: 0.2 },
      'party hat': { x: 0.52, y: 0.255, width: 0.14 },
      crown: { x: 0.53, y: 0.26, width: 0.21 },
      mustache: { x: 0.41, y: 0.505, width: 0.11 },
      'bow tie': { x: 0.53, y: 0.76, width: 0.13 },
    },
  },
];
let portraitNow = 0;
let PORTRAIT = PORTRAITS[0];
let FACE = PORTRAIT.face;
const portraitImgs = PORTRAITS.map(() => null);

// Outfit art, one letter per pixel ('.' is clear). Each letter is a web-safe
// color as red, green, blue levels from 0 to 5.
const OUTFIT_INKS = {
  K: [0, 0, 0], W: [5, 5, 5], R: [5, 0, 0], Y: [5, 5, 0],
  P: [5, 2, 4], G: [5, 4, 0], B: [0, 3, 5], D: [1, 1, 1],
};
// group: only one of a group is worn at a time; sits: a hat, placed by its bottom
const OUTFITS = [
  {
    name: 'shades', group: 'eyes',
    art: [
      'KKKKKKKKKKKKKKKKKKKK',
      'KDDDDDDKKKKKKDDDDDDK',
      'KDWDDDDK....KDWDDDDK',
      '.KDDDDK......KDDDDK.',
      '..KKKK........KKKK..',
    ],
  },
  {
    name: 'party hat', group: 'head', sits: true,
    art: [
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
  },
  {
    name: 'crown', group: 'head', sits: true,
    art: [
      'K.....K.....K',
      'KK...KGK...KK',
      'KGK.KGGGK.KGK',
      'KGGKGGRGGKGGK',
      'KGGGGGGGGGGGK',
      'KGRGGGBGGGRGK',
      'KGGGGGGGGGGGK',
      'KKKKKKKKKKKKK',
    ],
  },
  {
    name: 'mustache', group: 'mouth',
    art: [
      '.KK..........KK.',
      'K...KKK..KKK...K',
      'K..KKKKKKKKKK..K',
      '.KKKKKKKKKKKKKK.',
      '...KKKK..KKKK...',
    ],
  },
  {
    name: 'bow tie', group: 'neck',
    art: [
      'KK.........KK',
      'KRK.......KRK',
      'KRRK.KKK.KRRK',
      'KRRRKRRRKRRRK',
      'KRRK.KKK.KRRK',
      'KRK.......KRK',
      'KK.........KK',
    ],
  },
];

// Little pixel marks drawn over the photo
const MARKS = {
  z: ['KKKK', '..K.', '.K..', 'KKKK'],
  star: ['..Y..', '.YYY.', 'YYWYY', '.YYY.', '..Y..'],
  bang: ['K', 'K', 'K', '.', 'K'],
};

const TURN = 0.016;          // how far the head slides toward the pointer, as a share of the photo
const TURN_FEATURES = 0.012; // and how much further the face itself goes
const TILT = 0.035;          // radians the head leans toward the pointer's side
const LOOK_EASE = 0.12;      // how quickly it turns to a new spot
const SLEEP_AFTER_MS = 8000; // nobody moving for this long and it nods off
const FALL_ASLEEP_MS = 1600; // the eyes take this long to close
const DIZZY_TURNS = 2.2;     // circles around the face, fast, before it gets dizzy
const DIZZY_MS = 2600;
const FLINCH_MS = 420;
const CHUNK_MAX = 9;         // the biggest pixel blocks while scrolling in or out

let booth = null;   // the booth's own canvas, buffers and layout, sized to the slot
let portraitImg = null; // the photo showing, once loaded
const worn = new Set(); // outfit names
const mood = {
  look: { x: 0, y: 0 },   // where it's looking, -1 to 1 each way, eased
  target: { x: 0, y: 0 },
  lastMove: 0,            // when the pointer last moved
  lastPointer: null,
  asleep: 0,              // 0 awake to 1 fast asleep, eased
  wokeAt: -1e9,
  spin: 0,                // how far the pointer has circled the face lately, radians
  lastAngle: null,
  dizzySince: -1e9,
  flinch: null,           // { since, x, y } the click that made it flinch, booth px
  interest: null,         // { el, since } a link or button being pointed at or focused
};

registerGame('about', {
  setup() {
    for (const outfit of OUTFITS) outfit.sprite = buildArt(outfit.art);
    for (const [name, rows] of Object.entries(MARKS)) MARKS[name] = buildArt(rows);

    PORTRAITS.forEach((p, i) => {
      const img = new Image();
      img.onload = () => {
        portraitImgs[i] = img;
        if (i === portraitNow) {
          portraitImg = img;
          if (booth) booth.sourceKey = null;
        }
      };
      img.src = p.src;
    });

    // Swap to the other photo
    const swap = document.getElementById('play-cycle');
    swap?.addEventListener('click', () => {
      portraitNow = (portraitNow + 1) % PORTRAITS.length;
      PORTRAIT = PORTRAITS[portraitNow];
      FACE = PORTRAIT.face;
      portraitImg = portraitImgs[portraitNow];
      booth.sourceKey = null;
      mood.lastMove = millis();
      swap.setAttribute('aria-label', `Next photo (showing ${portraitNow + 1} of ${PORTRAITS.length})`);
      swap.title = swap.getAttribute('aria-label');
    });

    const slot = document.getElementById('play-slot');
    const canvas = document.createElement('canvas');
    canvas.className = 'booth-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    slot.prepend(canvas);
    booth = { canvas, ctx: canvas.getContext('2d'), w: 0, h: 0, sourceKey: null };

    // The outfit buttons: real buttons laid over the wardrobe strip the canvas draws
    const rack = document.createElement('div');
    rack.className = 'play-outfits';
    for (const outfit of OUTFITS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'play-outfit';
      button.setAttribute('aria-label', `Wear the ${outfit.name}`);
      button.setAttribute('aria-pressed', 'false');
      button.title = outfit.name;
      button.addEventListener('click', () => toggleOutfit(outfit));
      outfit.button = button;
      rack.append(button);
    }
    slot.append(rack);

    // It glances at links and buttons anywhere on the page, hovered or focused
    const notice = (event) => {
      const el = event.target.closest?.('a, button, .btn');
      if (!el || slot.contains(el)) return;
      if (mood.interest?.el !== el) mood.interest = { el, since: millis() };
    };
    const forget = (event) => {
      if (mood.interest && !mood.interest.el.contains(event.relatedTarget)) mood.interest = null;
    };
    document.addEventListener('pointerover', notice);
    document.addEventListener('pointerout', forget);
    document.addEventListener('focusin', notice);
    document.addEventListener('focusout', forget);
  },

  build() {},

  draw() {
    sizeBooth();
    if (!booth.w || !booth.h) return;
    if (booth.sourceKey !== `${booth.w}|${booth.h}|${!!portraitImg}`) buildSource();
    const now = millis();
    feel(now);
    paintPhoto(now);
    drawOutfits();
    drawMarks(now);
    drawRack();
    chunky();
    for (let i = 0; i < booth.buf.length; i++) booth.out[i] = palette32[booth.buf[i]];
    booth.ctx.putImageData(booth.image, 0, 0);
  },

  // A click on the photo makes it flinch; anywhere in the booth keeps the photo fireworks out
  pressed(x, y) {
    const p = toBooth(x * pix, y * pix);
    if (!p) return false;
    if (p.y < booth.photo.h) {
      mood.flinch = { since: millis(), x: p.x, y: p.y };
      mood.lastMove = millis();
      jitter = 6;
    }
    return true;
  },
});

function toggleOutfit(outfit) {
  if (worn.has(outfit.name)) {
    worn.delete(outfit.name);
  } else {
    for (const other of OUTFITS) if (other.group === outfit.group) worn.delete(other.name);
    worn.add(outfit.name);
  }
  for (const o of OUTFITS) o.button.setAttribute('aria-pressed', String(worn.has(o.name)));
  mood.lastMove = millis(); // getting dressed wakes it up
}

// Size the booth canvas to the slot. Its pixels are about half the size of the
// site's (at least 2x the detail).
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
  Object.assign(booth, { w, h, fine, sourceKey: null });
  booth.canvas.width = w;
  booth.canvas.height = h;
  booth.canvas.style.width = `${w * fine}px`;
  booth.canvas.style.height = `${h * fine}px`;
  booth.image = booth.ctx.createImageData(w, h);
  booth.out = new Uint32Array(booth.image.data.buffer);
  booth.buf = new Uint8Array(w * h);
  // The photo is a square across the top; the wardrobe fills the rest
  booth.photo = { w, h: min(w, h) };
  booth.rack = { top: booth.photo.h, cellW: w / OUTFITS.length };
}

// The photo at booth size, as RGB to warp from, and dithered for the parts that never move
function buildSource() {
  const { photo } = booth;
  const n = photo.w * photo.h;
  booth.src = new Float32Array(n * 3);
  booth.still = new Uint8Array(n);
  if (portraitImg) {
    const [sx, sy, size] = PORTRAIT.crop;
    const ctx = canvas2d(photo.w, photo.h);
    ctx.imageSmoothingQuality = 'high';
    if (PORTRAIT.mirror) {
      ctx.translate(photo.w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(portraitImg, sx, sy, size, size, 0, 0, photo.w, photo.h);
    const data = ctx.getImageData(0, 0, photo.w, photo.h).data;
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 3; c++) booth.src[i * 3 + c] = data[i * 4 + c];
      booth.still[i] = rgbIndex(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], i % photo.w, floor(i / photo.w));
    }
  }
  // Everything the warp can touch, in booth px: the head and a margin around it
  const { head } = FACE;
  booth.warpBox = {
    x0: max(0, floor((head.x - head.rx * 1.35) * photo.w)),
    x1: min(photo.w, ceil((head.x + head.rx * 1.35) * photo.w)),
    y0: max(0, floor((head.y - head.ry * 1.35) * photo.h)),
    y1: min(photo.h, ceil((FACE.pivot.y) * photo.h)),
  };
  booth.sourceKey = `${booth.w}|${booth.h}|${!!portraitImg}`;
  booth.warpKey = null;
}

// ---------- What it's feeling ----------

function feel(now) {
  const { photo } = booth;
  const hand = pointer ? toBooth(pointer.x * pix, pointer.y * pix, true) : null;

  // Any pointer movement counts as company
  if (pointer && (!mood.lastPointer || pointer.x !== mood.lastPointer.x || pointer.y !== mood.lastPointer.y)) {
    if (mood.asleep > 0.5) mood.wokeAt = now;
    mood.lastMove = now;
  }
  mood.lastPointer = pointer && { ...pointer };
  if (!mood.lastMove) mood.lastMove = now;

  const dozing = !reducedMotion && now - mood.lastMove > SLEEP_AFTER_MS;
  mood.asleep = dozing ? min(1, mood.asleep + deltaTime / FALL_ASLEEP_MS) : max(0, mood.asleep - deltaTime / 200);

  // Circling the face fast winds it up until it's dizzy
  const cx = FACE.head.x * photo.w;
  const cy = FACE.head.y * photo.h;
  if (hand && !reducedMotion) {
    const angle = Math.atan2(hand.y - cy, hand.x - cx);
    if (mood.lastAngle !== null) {
      let d = angle - mood.lastAngle;
      if (d > PI) d -= TWO_PI;
      if (d < -PI) d += TWO_PI;
      mood.spin += d;
    }
    mood.lastAngle = angle;
  } else {
    mood.lastAngle = null;
  }
  mood.spin *= 0.97;
  if (abs(mood.spin) > DIZZY_TURNS * TWO_PI) {
    mood.dizzySince = now;
    mood.spin = 0;
  }

  // Where to look: the link it noticed, else the pointer, else straight ahead
  let at = hand;
  if (mood.interest) {
    if (!mood.interest.el.isConnected) {
      mood.interest = null;
    } else {
      const r = mood.interest.el.getBoundingClientRect();
      at = toBooth(r.left + r.width / 2, r.top + r.height / 2, true);
    }
  }
  if (at) {
    const dx = at.x - cx;
    const dy = at.y - (FACE.eyes[0].y * photo.h);
    const reach = photo.w * 0.5;
    mood.target.x = dx / (abs(dx) + reach);
    mood.target.y = dy / (abs(dy) + reach);
  } else {
    mood.target.x = 0;
    mood.target.y = 0;
  }
  const ease = reducedMotion ? 1 : LOOK_EASE;
  mood.look.x += (mood.target.x - mood.look.x) * ease;
  mood.look.y += (mood.target.y - mood.look.y) * ease;

}

function dizzy(now) {
  return now - mood.dizzySince < DIZZY_MS;
}

function flinching(now) {
  return mood.flinch && now - mood.flinch.since < FLINCH_MS;
}

// ---------- The photo, warped ----------

// How the head is placed this frame: a slide, a lean and a lift for the brows
function pose(now) {
  const { photo } = booth;
  let lx = mood.look.x;
  let ly = mood.look.y;
  let tilt = lx * TILT;
  // Asleep, it nods forward and to one side
  lx = lx * (1 - mood.asleep) + 0.15 * mood.asleep;
  ly = ly * (1 - mood.asleep) + 0.55 * mood.asleep;
  tilt = tilt * (1 - mood.asleep) + 0.07 * mood.asleep;
  if (dizzy(now)) {
    const t = (now - mood.dizzySince) / 300;
    const fade = 1 - (now - mood.dizzySince) / DIZZY_MS;
    lx += cos(t) * 0.6 * fade;
    ly += sin(t) * 0.4 * fade;
    tilt += sin(t * 0.7) * 0.08 * fade;
  }
  let recoil = 0;
  if (flinching(now)) {
    const t = (now - mood.flinch.since) / FLINCH_MS;
    recoil = sin(t * PI);
    // Away from the click
    const away = Math.sign(FACE.head.x * photo.w - mood.flinch.x) || 1;
    lx += away * 0.5 * recoil;
    ly -= 0.3 * recoil;
    tilt += away * 0.05 * recoil;
  }
  let lift = 0;
  if (mood.interest && !mood.asleep) lift = min(1, (now - mood.interest.since) / 150);
  if (now - mood.wokeAt < 700) lift = 1;
  return {
    sx: lx * TURN * photo.w,
    sy: ly * TURN * 0.7 * photo.h,
    fx: lx * TURN_FEATURES * photo.w,
    fy: ly * TURN_FEATURES * 0.7 * photo.h,
    tilt: reducedMotion ? 0 : tilt,
    lift: lift * 0.012 * photo.h,
    eyeX: lx,
    eyeY: ly,
  };
}

// A soft 1-to-0 bump over an ellipse, flat in the middle
function bump(x, y, e, inner = 0.65, outer = 1.3) {
  const r = Math.hypot((x - e.x) / e.rx, (y - e.y) / e.ry);
  if (r <= inner) return 1;
  if (r >= outer) return 0;
  const t = (outer - r) / (outer - inner);
  return t * t * (3 - 2 * t);
}

// Where a photo point ends up this frame (used for the eyes and the outfits)
function placePoint(fx, fy, p) {
  const { photo } = booth;
  const x = fx * photo.w;
  const y = fy * photo.h;
  const h = bump(fx, fy, FACE.head);
  const f = bump(fx, fy, FACE.features);
  const a = p.tilt * h;
  const px = FACE.pivot.x * photo.w;
  const py = FACE.pivot.y * photo.h;
  const rx = px + (x - px) * cos(a) - (y - py) * sin(a);
  const ry = py + (x - px) * sin(a) + (y - py) * cos(a);
  return { x: rx + p.sx * h + p.fx * f, y: ry + p.sy * h + p.fy * f };
}

function paintPhoto(now) {
  const { w, photo, buf, still, warpBox } = booth;
  const area = photo.w * photo.h; // the photo spans the full width, so its rows are one run
  if (!portraitImg) {
    for (let y = 0; y < photo.h; y++) buf.fill(y % 2 ? DARKEST : DOT, y * w, (y + 1) * w);
    return;
  }

  const p = pose(now);
  const eyes = FACE.eyes.map((e) => placePoint(e.x, e.y, p));
  const brows = FACE.brows.map((b) => placePoint(b.x, b.y, p));
  const browRx = FACE.brow.rx * photo.w;
  const browRy = FACE.brow.ry * photo.h;
  const px = FACE.pivot.x * photo.w;
  const py = FACE.pivot.y * photo.h;

  // Each eye looks its own way while dizzy (round and round, opposite ways)
  const gaze = eyes.map((_, k) => {
    if (dizzy(now)) {
      const t = (now - mood.dizzySince) / 160 * (k ? -1 : 1);
      return { x: cos(t), y: sin(t) };
    }
    return { x: constrain(p.eyeX * 1.6, -1, 1), y: constrain(p.eyeY * 1.6, -1, 1) };
  });
  booth.pose = p;

  // Holding still: the same picture as last frame
  // Dozing off, the lids slowly come down (eased so they droop, then drop)
  const shut = reducedMotion ? 0 : mood.asleep * mood.asleep * (3 - 2 * mood.asleep);
  const key = [p.sx, p.sy, p.fx, p.fy, p.tilt * 100, p.lift, gaze[0].x, gaze[0].y, gaze[1].x, gaze[1].y, shut * 10]
    .map((v) => v.toFixed(1)).join();
  const lidRgb = [0, 0, 0];
  const under = [0, 0, 0];
  if (key === booth.warpKey) {
    buf.set(booth.warped);
    return;
  }
  buf.set(still);
  const rgb = [0, 0, 0];

  for (let y = warpBox.y0; y < warpBox.y1; y++) {
    for (let x = warpBox.x0; x < warpBox.x1; x++) {
      const fx = x / photo.w;
      const fy = y / photo.h;
      // Undo the head's move to find where this pixel came from (close enough for small moves)
      const h = bump(fx, fy, FACE.head);
      if (!h && !p.lift) continue;
      const f = bump(fx, fy, FACE.features);
      let qx = x - p.sx * h - p.fx * f;
      let qy = y - p.sy * h - p.fy * f;
      const a = -p.tilt * h;
      if (a) {
        const dx = qx - px;
        const dy = qy - py;
        qx = px + dx * cos(a) - dy * sin(a);
        qy = py + dx * sin(a) + dy * cos(a);
      }

      // Brows lift when it's interested
      if (p.lift) {
        for (const b of brows) {
          const k = bump(x, y, { x: b.x, y: b.y, rx: browRx, ry: browRy }, 0.3, 1);
          qy += p.lift * k;
        }
      }

      // The irises slide inside the eyes
      for (let k = 0; k < 2; k++) {
        const e = eyes[k];
        const eyeRx = FACE.eyes[k].rx * photo.w;
        const eyeRy = FACE.eyes[k].ry * photo.h;
        const nx = (x - e.x) / eyeRx;
        const ny = (y - e.y) / eyeRy;
        const r = nx * nx + ny * ny;
        if (r < 1) {
          // The middle (the iris) slides as one piece; only the edges stretch
          const give = min(1, (1 - Math.sqrt(r)) * 2.5);
          qx -= gaze[k].x * eyeRx * 0.45 * give;
          qy -= gaze[k].y * eyeRy * 0.2 * give;
        }
      }
      sample(qx, qy, rgb);
      if (shut > 0) for (let k = 0; k < 2; k++) closeEye(k, x, y, eyes[k], shut, rgb, lidRgb, under);
      buf[y * w + x] = rgbIndex(rgb[0], rgb[1], rgb[2], x, y);
    }
  }
  booth.warpKey = key;
  booth.warped = buf.slice(0, area);
}

// Lids sit in a little shadow: darker, but warmer, than the skin they borrow
const LID_SHADE = [0.97, 0.9, 0.88];

// Paint a closing eyelid over one pixel of rgb. The lid is skin borrowed from
// just above the eye (fading to the skin just below it), with a soft edge all
// round, a thin lash line along its bottom edge, and, once fully shut, the
// sleepy downward curve of a closed eye.
function closeEye(k, x, y, e, shut, rgb, lid, under) {
  const { photo } = booth;
  const home = FACE.eyes[k];
  const rx = home.rx * photo.w * 1.15;
  const ry = home.ry * photo.h * 1.9;
  const nx = (x - e.x) / rx;
  const ny = (y - e.y) / ry;
  const rr = nx * nx + ny * ny;
  if (rr >= 1) return;
  // The lid's edge sweeps from the top of the eye to just past its middle
  const edge = -1 + 1.35 * shut + 0.12 * (1 - nx * nx) * shut;
  if (ny > edge + 0.12) return;
  const sx = home.x * photo.w + (x - e.x);
  if (home.lidSkin) {
    const spot = home.lidSkin;
    sample(spot.x * photo.w + (x - e.x) * 0.3, spot.y * photo.h + (y - e.y) * 0.3, lid);
  } else {
    sample(sx, home.y * photo.h - ry * 1.25 + ny * ry * 0.2, lid);
  }
  sample(sx, home.y * photo.h + ry * 1.1 + ny * ry * 0.2, under);
  const t = home.lidSkin ? 0 : constrain((ny + 1) / 2, 0, 1) * 0.5;
  const soft = constrain((1 - rr) / 0.35, 0, 1); // fades into the face at the rim
  const cover = constrain((edge + 0.12 - ny) / 0.12, 0, 1) * soft;
  for (let c = 0; c < 3; c++) {
    const skin = lid[c] + (under[c] - lid[c]) * t;
    rgb[c] += (skin * LID_SHADE[c] - rgb[c]) * cover;
  }
  // Lashes: a thin dark line riding the lid's edge, darkest in the middle
  const lineY = edge * ry;
  const d = Math.abs(y - e.y - lineY);
  const ink = constrain(1 - d / max(1, ry * 0.16), 0, 1) * constrain((1 - Math.abs(nx)) * 3, 0, 1) * min(1, shut * 1.5);
  const lash = [58, 38, 30];
  for (let c = 0; c < 3; c++) rgb[c] += (lash[c] - rgb[c]) * ink * 0.85;
}

// The source photo at a booth point, blended from the four nearest pixels
function sample(x, y, out) {
  const { photo, src } = booth;
  x = constrain(x, 0, photo.w - 1.001);
  y = constrain(y, 0, photo.h - 1.001);
  const x0 = floor(x);
  const y0 = floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const i = (y0 * photo.w + x0) * 3;
  const j = i + photo.w * 3;
  for (let c = 0; c < 3; c++) {
    const top = src[i + c] + (src[i + 3 + c] - src[i + c]) * tx;
    const bottom = src[j + c] + (src[j + 3 + c] - src[j + c]) * tx;
    out[c] = top + (bottom - top) * ty;
  }
}

// ---------- On top of the photo ----------

function drawOutfits() {
  if (!booth.pose) return;
  const { photo } = booth;
  for (const outfit of OUTFITS) {
    if (!worn.has(outfit.name)) continue;
    const st = outfit.sprite;
    const spot = PORTRAIT.spots[outfit.name];
    const s = max(1, round(spot.width * photo.w / st.w));
    const at = placePoint(spot.x, spot.y, booth.pose);
    const left = round(at.x - st.w * s / 2);
    const top = round(outfit.sits ? at.y - st.h * s : at.y - st.h * s / 2);
    stamp(st, left, top, s, photo.h);
  }
}

function drawMarks(now) {
  const { photo } = booth;
  const s = max(1, round(photo.w / 110));
  const head = { x: FACE.head.x * photo.w, y: FACE.head.y * photo.h };
  const top = (FACE.head.y - FACE.head.ry) * photo.h;

  // Z z z, drifting up and away
  if (mood.asleep > 0.6) {
    for (let k = 0; k < 3; k++) {
      const t = ((now / 1800 + k / 3) % 1);
      const size = s * (1 + floor(t * 2));
      stamp(MARKS.z, round(head.x + photo.w * (0.2 + t * 0.15)), round(top + photo.h * (0.1 - t * 0.2)), size, photo.h);
    }
  }

  // Stars circling the head
  if (dizzy(now)) {
    const t = now / 400;
    for (let k = 0; k < 4; k++) {
      const a = t + k * TWO_PI / 4;
      const sx = head.x + cos(a) * photo.w * 0.24;
      const sy = top + photo.h * 0.06 + sin(a) * photo.h * 0.05;
      stamp(MARKS.star, round(sx - 2.5 * s), round(sy - 2.5 * s), s, photo.h);
    }
  }

  // A startled ! when it wakes up or spots something
  const sinceWake = now - mood.wokeAt;
  const sinceSpot = mood.interest ? now - mood.interest.since : 1e9;
  if (sinceWake < 700 || sinceSpot < 600) {
    stamp(MARKS.bang, round(head.x + photo.w * 0.2), round(top - photo.h * 0.02), s * 2, photo.h);
  }

  // Impact lines where the click landed
  if (flinching(now)) {
    const t = (now - mood.flinch.since) / FLINCH_MS;
    const ink = webSafe([5, 5, 5]);
    for (let k = 0; k < 8; k++) {
      const a = k * TWO_PI / 8;
      for (let d = 0; d < 3; d++) {
        const r = (3 + t * 5 + d) * s * 1.5;
        const x = round(mood.flinch.x + cos(a) * r - s / 2);
        const y = round(mood.flinch.y + sin(a) * r - s / 2);
        for (let Y = max(0, y); Y < min(photo.h, y + s); Y++) {
          for (let X = max(0, x); X < min(booth.w, x + s); X++) booth.buf[Y * booth.w + X] = ink;
        }
      }
    }
  }
}

// The wardrobe strip under the photo: paper, cut lines, and each outfit, worn ones framed
function drawRack() {
  const { w, h, buf, rack } = booth;
  const hand = pointer ? toBooth(pointer.x * pix, pointer.y * pix) : null;
  buf.fill(LIGHTEST - 1, rack.top * w, h * w);
  buf.fill(DARKEST, rack.top * w, min(h, rack.top + 1) * w);
  const cellH = h - rack.top;
  OUTFITS.forEach((outfit, i) => {
    const x0 = round(i * rack.cellW);
    const x1 = round((i + 1) * rack.cellW);
    if (i) for (let y = rack.top + 1; y < h; y++) if (y % 4 < 2) buf[y * w + x0] = BACKGROUND + 1;
    const st = outfit.sprite;
    const s = max(1, floor(min((x1 - x0) * 0.7 / st.w, cellH * 0.7 / st.h)));
    const left = round((x0 + x1 - st.w * s) / 2);
    const top = round(rack.top + (cellH - st.h * s) / 2);
    const on = worn.has(outfit.name);
    const over = hand && hand.y >= rack.top && hand.x >= x0 && hand.x < x1;
    if (on || over) {
      const pad = 3;
      const tone = on ? DARKEST : BACKGROUND + 1;
      for (let y = rack.top + pad; y < h - pad; y++) {
        for (let x = x0 + pad; x < x1 - pad; x++) {
          const edge = y === rack.top + pad || y === h - pad - 1 || x === x0 + pad || x === x1 - pad - 1;
          if (edge && (on || (x + y) % 2)) buf[y * w + x] = tone;
        }
      }
    }
    stamp(st, left, top + (over && !on ? -1 : 0), s, h);
    if (over) canvasCursor = HAND_CURSOR;
  });
}

// While the booth scrolls in or out of view its pixels grow chunky, then settle
function chunky() {
  if (reducedMotion) return;
  const r = booth.canvas.getBoundingClientRect();
  const seen = constrain((min(r.bottom, innerHeight) - max(r.top, 0)) / r.height, 0, 1);
  const t = constrain((seen - 0.15) / 0.75, 0, 1);
  const b = round(CHUNK_MAX - (CHUNK_MAX - 1) * (1 - (1 - t) ** 2));
  if (b <= 1) return;
  const { w, h, buf } = booth;
  if (!booth.rgb) booth.rgb = [...PALETTE, ...PHOTO_PALETTE, [0, 0, 0]];
  for (let by = 0; by < h; by += b) {
    for (let bx = 0; bx < w; bx += b) {
      let rr = 0;
      let gg = 0;
      let bb = 0;
      let n = 0;
      for (let y = by; y < min(h, by + b); y++) {
        for (let x = bx; x < min(w, bx + b); x++) {
          const c = booth.rgb[buf[y * w + x]];
          rr += c[0];
          gg += c[1];
          bb += c[2];
          n++;
        }
      }
      const v = rgbIndex(rr / n, gg / n, bb / n, bx / b, by / b);
      for (let y = by; y < min(h, by + b); y++) buf.fill(v, y * w + bx, y * w + min(w, bx + b));
    }
  }
}

// ---------- Helpers ----------

// Paint art (from buildArt) at booth px, each of its pixels an s square, above a cutoff row
function stamp(st, left, top, s, bottom) {
  const { w, buf } = booth;
  for (let y = 0; y < st.h; y++) {
    for (let x = 0; x < st.w; x++) {
      const v = st.px[y * st.w + x];
      if (v < 0) continue;
      for (let Y = max(0, top + y * s); Y < min(bottom, top + (y + 1) * s); Y++) {
        for (let X = max(0, left + x * s); X < min(w, left + (x + 1) * s); X++) buf[Y * w + X] = v;
      }
    }
  }
}

// Screen px to booth px, or null outside the booth (unless anywhere is fine)
function toBooth(sx, sy, anywhere = false) {
  if (!booth || !booth.w) return null;
  const r = booth.canvas.getBoundingClientRect();
  const bx = (sx - r.left) / booth.fine;
  const by = (sy - r.top) / booth.fine;
  if (anywhere) return { x: bx, y: by };
  return bx >= 0 && by >= 0 && bx < booth.w && by < booth.h ? { x: bx, y: by } : null;
}

// Turn art rows into palette pixels (-1 is clear)
function buildArt(rows) {
  const w = rows[0].length;
  const h = rows.length;
  const px = new Int16Array(w * h).fill(-1);
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch !== '.') px[y * w + x] = webSafe(OUTFIT_INKS[ch]);
  }));
  return { w, h, px };
}

// One web-safe palette entry from red, green, blue levels (0 to 5)
function webSafe([r, g, b]) {
  return PHOTO_BASE + (r * PHOTO_LEVELS + g) * PHOTO_LEVELS + b;
}
