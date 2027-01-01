// Playground: a pixel portrait of me that pays attention, and can take a beating.
// A photo, dithered at finer pixels than the rest of the site, faked into moving:
// the head is warped a little toward the pointer (the face moves more than its
// outline, so it reads as a turn) and the irises slide inside the eyes. It falls
// asleep when nobody's around, gets dizzy if you circle it fast, and glances at
// whatever link or button you're about to press anywhere on the page.
//
// Click the face to punch it: it bruises where you hit. An eye swells shut and goes
// black, the lip puffs up, splits and blisters, anywhere else comes up in a welt.
// Bruises go red, then purple, then yellow-green as they heal (about half a minute).
// The damage is painted into the photo before it's dithered, so it reads as part
// of the picture. Grab the hair or an ear and pull to stretch it; grab anywhere
// else to drag the whole head. Let go and it snaps back. The button in the corner
// swaps to the other photo.
//
// The booth draws into its own canvas inside #play-slot (the main art canvas
// can't draw pixels this small), but it plugs into the shared engine like the
// other games for drawing and input.

// crop: the square of the source photo to show, [left, top, size] in source px.
// face: where things are in that crop, as fractions of its width and height.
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
      mouth: { x: 0.5, y: 0.574, rx: 0.08, ry: 0.018 },
      ears: [{ x: 0.317, y: 0.525, r: 0.042 }, { x: 0.695, y: 0.525, r: 0.042 }],
      hair: [{ x: 0.49, y: 0.26, rx: 0.22, ry: 0.1 }],
    },
  },
  {
    // Three-quarter view, flipped so it faces into the page
    src: 'mes/part1.webp', mirror: true, crop: [0, 303, 888],
    face: {
      head: { x: 0.53, y: 0.41, rx: 0.23, ry: 0.26 },
      features: { x: 0.42, y: 0.46, rx: 0.12, ry: 0.13 },
      pivot: { x: 0.53, y: 0.78 },
      eyes: [
        { x: 0.379, y: 0.418, rx: 0.013, ry: 0.009 },
        { x: 0.457, y: 0.419, rx: 0.03, ry: 0.01 },
      ],
      brows: [{ x: 0.38, y: 0.392 }, { x: 0.46, y: 0.387 }],
      brow: { rx: 0.045, ry: 0.02 },
      mouth: { x: 0.415, y: 0.537, rx: 0.043, ry: 0.016 },
      ears: [{ x: 0.637, y: 0.505, r: 0.036 }],
      hair: [{ x: 0.56, y: 0.24, rx: 0.2, ry: 0.1 }, { x: 0.71, y: 0.44, rx: 0.07, ry: 0.14 }],
    },
  },
];
let portraitNow = 0;
let PORTRAIT = PORTRAITS[0];
let FACE = PORTRAIT.face;
const portraitImgs = PORTRAITS.map(() => null);

// Little pixel marks drawn over the photo, one letter per pixel ('.' is clear).
// Each letter is a web-safe color as red, green, blue levels from 0 to 5.
const INKS = { K: [0, 0, 0], W: [5, 5, 5], Y: [5, 5, 0] };
const MARKS = {
  z: ['KKKKK', '...K.', '..K..', '.K...', 'KKKKK'],
  star: ['..Y..', '.YYY.', 'YYWYY', '.YYY.', '..Y..'],
  bang: ['KK', 'KK', 'KK', 'KK', '..', 'KK'],
};

const TURN = 0.016;          // how far the head slides toward the pointer, as a share of the photo
const TURN_FEATURES = 0.012; // and how much further the face itself goes
const TILT = 0.035;          // radians the head leans toward the pointer's side
const LOOK_EASE = 0.12;      // how quickly it turns to a new spot
const SLEEP_AFTER_MS = 8000; // nobody moving for this long and it nods off
const FALL_ASLEEP_MS = 1600;
const DIZZY_TURNS = 2.2;     // circles around the face, fast, before it gets dizzy
const DIZZY_MS = 2600;
const FLINCH_MS = 420;
const BANG_MS = 700;         // how long the ! stays up
const CHUNK_MAX = 9;         // the biggest pixel blocks while scrolling in or out

const HIT = 0.36;            // how much worse each punch makes a spot (1 is as bad as it gets)
const HEAL_HOLD_MS = 1500;   // a fresh hit stays at its worst this long
const HEAL_MS = 30000;       // then the worst it can be heals away over this long
const MAX_WELTS = 6;
const GRAB_SLOP = 3;         // booth px the pointer moves before a press becomes a grab
const PULL_MAX = 0.14;       // how far hair and ears stretch, as a share of the photo
const DRAG_MAX = 0.07;       // and the whole head
const SNAP_MS = 650;         // the wobble back after letting go

let booth = null;   // the booth's own canvas, buffers and layout, sized to the slot
let portraitImg = null; // the photo showing, once loaded
const hurts = [];   // { kind: 'eye' | 'lip' | 'welt', k, x, y (photo fractions), level, peak, hitAt }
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
  flinch: null,           // { since, x, y } the punch that made it flinch, booth px
  interest: null,         // { el, since } a link or button being pointed at or focused
  bangAt: -1e9,           // when the ! last slammed down
  press: null,            // { x, y } where a press on the photo started, booth px
  grab: null,             // { kind, ax, ay, fromX, fromY, d, letGo, d0 } a part being pulled
};

registerGame('about', {
  setup() {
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

    // Swap to the other photo (it shows up unhurt)
    const swap = document.getElementById('play-cycle');
    swap?.addEventListener('click', () => {
      portraitNow = (portraitNow + 1) % PORTRAITS.length;
      PORTRAIT = PORTRAITS[portraitNow];
      FACE = PORTRAIT.face;
      portraitImg = portraitImgs[portraitNow];
      booth.sourceKey = null;
      hurts.length = 0;
      mood.grab = null;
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
    drawMarks(now);
    chunky();
    for (let i = 0; i < booth.buf.length; i++) booth.out[i] = palette32[booth.buf[i]];
    booth.ctx.putImageData(booth.image, 0, 0);
    pickCursor();
  },

  // A press on the photo: a punch if it lets go where it started, a grab if it moves
  pressed(x, y) {
    const p = toBooth(x * pix, y * pix);
    if (!p) return false;
    mood.press = { x: p.x, y: p.y };
    mood.lastMove = millis();
    return true;
  },

  dragged(x, y) {
    const p = toBooth(x * pix, y * pix, true);
    if (!p || !mood.press) return;
    if ((!mood.grab || mood.grab.letGo !== null) && Math.hypot(p.x - mood.press.x, p.y - mood.press.y) > GRAB_SLOP) {
      const rest = toRest(mood.press.x, mood.press.y);
      mood.grab = {
        kind: grabKind(rest.x, rest.y),
        ax: rest.x / booth.photo.w,
        ay: rest.y / booth.photo.h,
        fromX: mood.press.x,
        fromY: mood.press.y,
        d: { x: 0, y: 0 },
        letGo: null,
      };
      mood.bangAt = millis();
    }
    mood.lastMove = millis();
  },

  released(cancelled) {
    const g = mood.grab;
    if (g && g.letGo === null) {
      g.letGo = millis();
      g.d0 = { ...g.d };
      jitter = 3;
    } else if (mood.press && !cancelled) {
      punch(mood.press.x, mood.press.y);
    }
    mood.press = null;
  },

  // A finger on the hair or an ear pulls it instead of scrolling the page
  claimsTouch(x, y) {
    const p = toBooth(x * pix, y * pix);
    if (!p || p.y >= booth.photo.h) return false;
    const rest = toRest(p.x, p.y);
    return grabKind(rest.x, rest.y) !== 'head';
  },
});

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
  // The photo is a square filling the booth (a row short or over, if it rounds that way)
  booth.photo = { w, h: min(w, h) };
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
  // Blotchiness for bruises, so they're mottled like the real thing instead of flat
  booth.mottle = new Float32Array(n);
  const grain = 60 / photo.w; // blotches a few booth px across, whatever the size
  for (let i = 0; i < n; i++) {
    const x = i % photo.w;
    const y = floor(i / photo.w);
    booth.mottle[i] = 0.55 + noise(x * grain, y * grain, portraitNow * 9) * 0.9;
  }
  // Everything the warp can touch, in booth px: the head and a margin around it
  // (wide enough for a stretched ear or a fistful of hair)
  const { head } = FACE;
  booth.warpBox = {
    x0: max(0, floor((head.x - head.rx * 1.6) * photo.w)),
    x1: min(photo.w, ceil((head.x + head.rx * 1.6) * photo.w)),
    y0: max(0, floor((head.y - head.ry * 1.6) * photo.h)),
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
    if (mood.asleep > 0.5) {
      mood.wokeAt = now;
      mood.bangAt = now;
    }
    mood.lastMove = now;
  }
  mood.lastPointer = pointer && { ...pointer };
  if (!mood.lastMove) mood.lastMove = now;

  const dozing = !reducedMotion && now - mood.lastMove > SLEEP_AFTER_MS;
  mood.asleep = dozing ? min(1, mood.asleep + deltaTime / FALL_ASLEEP_MS) : max(0, mood.asleep - deltaTime / 200);

  // Circling the face fast winds it up until it's dizzy
  const cx = FACE.head.x * photo.w;
  const cy = FACE.head.y * photo.h;
  if (hand && !reducedMotion && !mood.grab) {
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

  // Bruises heal
  for (let i = hurts.length - 1; i >= 0; i--) {
    const hurt = hurts[i];
    if (now - hurt.hitAt < HEAL_HOLD_MS) continue;
    hurt.level -= deltaTime / HEAL_MS;
    if (hurt.level <= 0) hurts.splice(i, 1);
  }

  // The pulled part: held, it follows the pointer on a short, stretchy leash;
  // let go, it wobbles back
  const g = mood.grab;
  if (g) {
    const reach = (g.kind === 'head' ? DRAG_MAX : PULL_MAX) * photo.w;
    if (g.letGo === null) {
      const rawX = (hand ? hand.x : g.fromX) - g.fromX;
      const rawY = (hand ? hand.y : g.fromY) - g.fromY;
      const raw = Math.hypot(rawX, rawY);
      const give = raw ? reach * Math.tanh(raw / reach) / raw : 0;
      g.d = { x: rawX * give, y: rawY * give };
    } else {
      const t = now - g.letGo;
      if (t > SNAP_MS || reducedMotion) {
        mood.grab = null;
      } else {
        const spring = Math.exp(-t / 110) * cos(t / 48);
        g.d = { x: g.d0.x * spring, y: g.d0.y * spring };
      }
    }
  }
}

function dizzy(now) {
  return now - mood.dizzySince < DIZZY_MS;
}

function flinching(now) {
  return mood.flinch && now - mood.flinch.since < FLINCH_MS;
}

// ---------- Getting hurt ----------

// Which part a photo point (booth px, resting face) would grab
function grabKind(x, y) {
  const fx = x / booth.photo.w;
  const fy = y / booth.photo.h;
  for (const ear of FACE.ears) {
    if (Math.hypot(fx - ear.x, fy - ear.y) < ear.r * 1.3) return 'ear';
  }
  for (const h of FACE.hair) {
    if (((fx - h.x) / h.rx) ** 2 + ((fy - h.y) / h.ry) ** 2 < 1) return 'hair';
  }
  return 'head';
}

// A punch at a booth point: it flinches, and the spot it landed on gets worse
function punch(x, y) {
  const now = millis();
  const { photo } = booth;
  mood.flinch = { since: now, x, y };
  mood.lastMove = now;
  jitter = 6;

  const rest = toRest(x, y);
  const fx = rest.x / photo.w;
  const fy = rest.y / photo.h;
  const { head } = FACE;
  if (((fx - head.x) / head.rx) ** 2 + ((fy - head.y) / head.ry) ** 2 > 1.1) return; // a miss
  const sc = head.rx / 0.27;

  // Right on an eye, or the mouth, or else a welt wherever it landed
  let hurt = null;
  let best = 1;
  FACE.eyes.forEach((e, k) => {
    const d = Math.hypot((fx - e.x) / (0.06 * sc), (fy - e.y) / (0.05 * sc));
    if (d < best) {
      best = d;
      hurt = findHurt('eye', k, e.x, e.y);
    }
  });
  const m = FACE.mouth;
  if (Math.hypot((fx - m.x) / (m.rx * 1.5), (fy - m.y) / (0.045 * sc)) < best) {
    hurt = findHurt('lip', 0, m.x, m.y);
  }
  if (!hurt) {
    hurt = hurts.find((h) => h.kind === 'welt' && Math.hypot(h.x - fx, h.y - fy) < 0.05 * sc);
    if (!hurt) {
      const welts = hurts.filter((h) => h.kind === 'welt');
      if (welts.length >= MAX_WELTS) hurts.splice(hurts.indexOf(welts[0]), 1);
      hurt = { kind: 'welt', k: 0, x: fx, y: fy, level: 0 };
      hurts.push(hurt);
    }
  }
  hurt.level = min(1, hurt.level + HIT);
  hurt.peak = hurt.level;
  hurt.hitAt = now;
}

function findHurt(kind, k, x, y) {
  let hurt = hurts.find((h) => h.kind === kind && h.k === k);
  if (!hurt) {
    hurt = { kind, k, x, y, level: 0 };
    hurts.push(hurt);
  }
  return hurt;
}

// Bruise colors, as how much of each of red, green and blue the skin keeps
const FRESH = [1, 0.52, 0.5];       // just hit: red
const BRUISED = [0.42, 0.25, 0.43]; // a day later: deep purple
const HEALING = [0.93, 0.88, 0.56]; // nearly gone: yellow-green
const LIP = [0.78, 0.36, 0.42];

// This frame's damage, worked out once in booth px so the pixel loop stays quick
function injuries(now) {
  const { photo } = booth;
  const W = photo.w;
  const H = photo.h;
  const sc = FACE.head.rx / 0.27;
  const list = [];
  for (const hurt of hurts) {
    const L = hurt.level;
    if (L <= 0.01) continue;
    // Red when fresh, purple at its worst, yellow-green as it fades
    const healed = 1 - L / hurt.peak;
    const fresh = Math.exp(-(now - hurt.hitAt) / 1400);
    const tint = mix3(mix3(BRUISED, HEALING, ramp(0.35, 0.95, healed)), FRESH, fresh * 0.75);
    const strength = min(1, L * 1.8);

    if (hurt.kind === 'eye') {
      const e = FACE.eyes[hurt.k];
      const ex = e.x * W;
      const ey = e.y * H;
      const socket = { x: ex, y: ey + 0.006 * sc * H, rx: max(e.rx * 1.7, 0.046 * sc) * W, ry: 0.04 * sc * H };
      list.push({
        eye: { x: ex, y: ey, rx: e.rx * W, ry: e.ry * H },
        shut: min(0.8, L * 0.9),          // how far the lids have swollen shut
        lidReach: max(e.ry * 4, 0.03 * sc) * H,
        swell: { ...socket, m: 0.3 * L },
        mask: socket,
        tint,
        strength: strength * 0.95,
        shine: L,
        bloodshot: L,
      });
    } else if (hurt.kind === 'lip') {
      const m = FACE.mouth;
      const lx = (m.x + m.rx * 0.15) * W;
      const ly = (m.y + m.ry * 0.55) * H;
      const lip = { x: lx, y: ly, rx: m.rx * 0.9 * W, ry: m.ry * 1.8 * H };
      const grown = constrain((L - 0.4) / 0.35, 0, 1);
      list.push({
        swell: { ...lip, m: 0.55 * L },
        mask: lip,
        tint: mix3(LIP, FRESH, fresh * 0.5),
        strength,
        shine: L * 0.8,
        // A split in the lip that bleeds a little, and a blister beside it
        split: L > 0.3 && {
          x: (m.x - m.rx * 0.12) * W,
          y0: m.y * H,
          y1: (m.y + m.ry * 1.5) * H,
          drip: (m.y + m.ry * 1.4) * H + constrain((L - 0.3) / 0.5, 0, 1) * 0.028 * sc * H,
        },
        blister: grown > 0 && {
          x: (m.x + m.rx * 0.3) * W,
          y: (m.y + m.ry * 1.15) * H,
          r: max(1.1, 0.0085 * sc * W) * (0.6 + grown * 0.4),
        },
      });
    } else {
      const r = 0.035 * sc * W;
      const spot = { x: hurt.x * W, y: hurt.y * H, rx: r, ry: r * 0.9 };
      list.push({
        swell: { ...spot, m: 0.25 * L },
        mask: { ...spot, rx: r * 1.15, ry: r },
        tint: mix3(mix3([0.72, 0.5, 0.62], HEALING, ramp(0.35, 0.95, healed)), FRESH, fresh),
        strength: strength * 0.7,
        shine: L * 0.6,
      });
    }
  }
  return list;
}

// The pulled hair or ear as a tapered strand, worked out for this frame
function strand() {
  const g = mood.grab;
  if (!g || g.kind === 'head') return null;
  const L = Math.hypot(g.d.x, g.d.y);
  if (L < 0.5) return null;
  const { photo } = booth;
  const sc = FACE.head.rx / 0.27;
  const ear = FACE.ears.reduce((a, b) => (Math.hypot(b.x - g.ax, b.y - g.ay) < Math.hypot(a.x - g.ax, a.y - g.ay) ? b : a));
  const R = (g.kind === 'ear' ? ear.r * 1.15 : 0.075 * sc) * photo.w;
  return { ax: g.ax * photo.w, ay: g.ay * photo.h, ux: g.d.x / L, uy: g.d.y / L, L, R };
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
  if (flinching(now)) {
    const t = (now - mood.flinch.since) / FLINCH_MS;
    const recoil = sin(t * PI);
    // Away from the punch
    const away = Math.sign(FACE.head.x * photo.w - mood.flinch.x) || 1;
    lx += away * 0.5 * recoil;
    ly -= 0.3 * recoil;
    tilt += away * 0.05 * recoil;
  }
  // Dragged by the head it goes where it's pulled; by the hair or an ear it follows a bit
  let gx = 0;
  let gy = 0;
  const g = mood.grab;
  if (g) {
    const share = g.kind === 'head' ? 1 : 0.2;
    gx = g.d.x * share;
    gy = g.d.y * share;
    tilt += g.d.x / photo.w * (g.kind === 'head' ? 1.4 : 0.5);
  }
  let lift = 0;
  if (mood.interest && !mood.asleep) lift = min(1, (now - mood.interest.since) / 150);
  if (now - mood.wokeAt < 700 || (g && g.letGo === null)) lift = 1;
  return {
    sx: lx * TURN * photo.w + gx,
    sy: ly * TURN * 0.7 * photo.h + gy,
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

// Where a photo point ends up this frame (used for the marks)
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

// Roughly where a booth point on screen sits on the resting face
function toRest(x, y) {
  const p = booth.pose;
  if (!p) return { x, y };
  const fx = x / booth.photo.w;
  const fy = y / booth.photo.h;
  const h = bump(fx, fy, FACE.head);
  const f = bump(fx, fy, FACE.features);
  return { x: x - p.sx * h - p.fx * f, y: y - p.sy * h - p.fy * f };
}

function paintPhoto(now) {
  const { w, photo, buf, still, warpBox, mottle } = booth;
  const area = photo.w * photo.h;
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
  const hurt = injuries(now);
  const pull = strand();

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
  const key = [p.sx, p.sy, p.fx, p.fy, p.tilt * 100, p.lift, gaze[0].x, gaze[0].y, gaze[1].x, gaze[1].y,
    pull ? pull.L * pull.ux : 0, pull ? pull.L * pull.uy : 0]
    .map((v) => v.toFixed(1)).join() + hurts.map((h) => `${h.kind}${h.k}${h.level.toFixed(2)}${(now - h.hitAt < 4000) ? floor((now - h.hitAt) / 100) : ''}`).join();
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
      if (!h && !p.lift && !pull) continue;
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

      // Brows lift when it's interested (or being pulled around)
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

      // A fistful of hair or an ear, stretched out along the pull
      if (pull) {
        const rx = qx - pull.ax;
        const ry = qy - pull.ay;
        const u = rx * pull.ux + ry * pull.uy;
        const v = ry * pull.ux - rx * pull.uy;
        const { L, R } = pull;
        if (u > -R && u < L + R) {
          const along = (u + R) / (L + 2 * R);     // 0 at the root, 1 at the tip
          const width = R * (1 - 0.55 * along * min(1, L / R)); // it thins as it stretches
          const av = abs(v);
          if (av < width * 1.3) {
            const k = av < width ? 1 : 1 - (av - width) / (width * 0.3);
            const u2 = -R + along * 2 * R;
            const v2 = v * R / width;
            const tx = pull.ax + u2 * pull.ux - v2 * pull.uy;
            const ty = pull.ay + u2 * pull.uy + v2 * pull.ux;
            qx += (tx - qx) * k;
            qy += (ty - qy) * k;
          }
        }
      }

      // Swelling: the lids puff shut, then the swollen spots bulge out
      for (const it of hurt) {
        if (it.eye) {
          const { eye } = it;
          const dx = qx - eye.x;
          const dy = qy - eye.y;
          const across = 1 - ramp(0.9, 1.9, abs(dx) / eye.rx);
          if (across > 0 && abs(dy) < it.lidReach) {
            const open = eye.ry * 1.1;
            const gap = open * (1 - it.shut);
            const ad = abs(dy);
            const from = ad < gap ? ad / (1 - it.shut) : open + (ad - gap) * (it.lidReach - open) / (it.lidReach - gap);
            qy = eye.y + Math.sign(dy) * (ad + (from - ad) * across);
          }
        }
        const s = it.swell;
        const b = bump(qx, qy, s, 0, 1);
        if (b) {
          qx = s.x + (qx - s.x) * (1 - s.m * b);
          qy = s.y + (qy - s.y) * (1 - s.m * b);
        }
      }

      sample(qx, qy, rgb);

      // Bruising, painted into the photo before it's dithered
      if (hurt.length) {
        const mi = constrain(round(qy), 0, photo.h - 1) * photo.w + constrain(round(qx), 0, photo.w - 1);
        for (const it of hurt) bruise(it, qx, qy, rgb, mottle[mi]);
      }
      buf[y * w + x] = rgbIndex(rgb[0], rgb[1], rgb[2], x, y);
    }
  }
  booth.warpKey = key;
  booth.warped = buf.slice(0, area);
}

// Color one warped pixel (at photo point qx, qy) by one injury
function bruise(it, qx, qy, rgb, blotch) {
  let m = bump(qx, qy, it.mask, 0.25, 1.15);
  if (m) {
    if (it.eye) {
      // The eye itself stays an eye, just bloodshot; the bruise is all around it
      const inEye = bump(qx, qy, it.eye, 0.5, 1);
      m *= 1 - 0.8 * inEye;
      if (inEye) {
        rgb[0] = min(255, rgb[0] + 35 * it.bloodshot * inEye);
        rgb[1] *= 1 - 0.3 * it.bloodshot * inEye;
        rgb[2] *= 1 - 0.3 * it.bloodshot * inEye;
      }
    }
    const a = min(1, m * it.strength * blotch);
    for (let c = 0; c < 3; c++) rgb[c] *= 1 + (it.tint[c] - 1) * a;
  }
  // Tight, swollen skin catches the light along its top
  const s = it.swell;
  const shine = bump(qx, qy, { x: s.x, y: s.y - s.ry * 0.45, rx: s.rx * 0.4, ry: s.ry * 0.2 }, 0.2, 1);
  if (shine) for (let c = 0; c < 3; c++) rgb[c] = min(255, rgb[c] + 30 * it.shine * shine);

  if (it.split) {
    const sp = it.split;
    const dx = abs(qx - sp.x);
    // The cut across the lip, then a short run of blood with a drop at the end
    const wander = sin((qy - sp.y1) * 0.5) * 0.4;
    if (dx < 0.7 && qy > sp.y0 && qy < sp.y1) set3(rgb, 90, 6, 16);
    else if (abs(qx - sp.x - wander) < 0.5 && qy >= sp.y1 && qy < sp.drip) set3(rgb, 125, 10, 20);
    else if (sp.drip > sp.y1 + 1 && Math.hypot(qx - sp.x - wander, qy - sp.drip) < 1) set3(rgb, 110, 6, 16);
  }
  if (it.blister) {
    const bl = it.blister;
    const r = Math.hypot(qx - bl.x, qy - bl.y) / bl.r;
    if (r < 1) {
      // Pale and wet (the lip shows through), with a darker rim and a glint at the top
      if (r > 0.7) set3(rgb, rgb[0] * 0.75, rgb[1] * 0.5, rgb[2] * 0.55);
      else set3(rgb, rgb[0] * 0.4 + 140, rgb[1] * 0.4 + 118, rgb[2] * 0.4 + 104);
      if (bl.r > 1.6 && Math.hypot(qx - (bl.x - bl.r * 0.3), qy - (bl.y - bl.r * 0.35)) < bl.r * 0.28) set3(rgb, 255, 250, 240);
    }
  }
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

function drawMarks(now) {
  const { photo } = booth;
  const s = max(1, round(photo.w / 110));
  const head = { x: FACE.head.x * photo.w, y: FACE.head.y * photo.h };
  const top = (FACE.head.y - FACE.head.ry) * photo.h;

  // Z z z: each one pops up, floats off swaying and rocking, grows, and dissolves
  if (mood.asleep > 0.6) {
    for (let k = 0; k < 3; k++) {
      const t = ((now / 2400 + k / 3) % 1);
      const pop = min(1, t / 0.12);
      const size = s * (0.7 + t * 1.1) * (pop < 1 ? 0.6 + 0.4 * pop + 0.25 * sin(pop * PI) : 1);
      const x = head.x + photo.w * (0.15 + t * 0.2 + sin(t * TWO_PI + k * 2) * 0.03);
      const y = top + photo.h * (0.14 - t * 0.3);
      const angle = -0.35 + sin(now / 380 + k * 2.1) * 0.4;
      stampTurned(MARKS.z, x, y, size, angle, ramp(0.7, 1, t));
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

  // A startled ! that slams down: it lands huge, squashes small, then settles
  const since = now - mood.bangAt;
  const sinceSpot = mood.interest ? now - mood.interest.since : 1e9;
  if (sinceSpot < 30) mood.bangAt = now - sinceSpot;
  if (since < BANG_MS) {
    const landAt = 110;
    let size;
    let shake = 0;
    let angle = 0;
    if (since < landAt) {
      const k = 1 - since / landAt;
      size = 1 + 3.5 * k * k;          // falling in from big
      angle = 0.25 * k;
    } else if (since < landAt + 160) {
      const k = (since - landAt) / 160;
      size = 1 - 0.35 * sin(k * PI);   // the squash on impact
      shake = round((1 - k) * 2) * (floor(since / 30) % 2 ? 1 : -1);
    } else {
      size = 1;
    }
    const bx = head.x + photo.w * 0.2 + shake;
    const by = top + photo.h * 0.02;
    stampTurned(MARKS.bang, bx, by, s * 1.6 * size, angle, 0);
    // A puff of impact lines the moment it lands
    if (since >= landAt && since < landAt + 140) {
      const ink = webSafe([0, 0, 0]);
      const r0 = s * (4 + (since - landAt) / 140 * 4);
      for (const ang of [-0.4, 0, 0.4, PI - 0.4, PI, PI + 0.4]) {
        for (let d = 0; d < 2; d++) inkDot(bx + cos(ang) * (r0 + d * s), by + sin(ang) * (r0 + d * s), s, ink);
      }
    }
  }

  // Impact lines where the punch landed
  if (flinching(now)) {
    const t = (now - mood.flinch.since) / FLINCH_MS;
    const ink = webSafe([5, 5, 5]);
    for (let k = 0; k < 8; k++) {
      const a = k * TWO_PI / 8;
      for (let d = 0; d < 3; d++) {
        const r = (3 + t * 5 + d) * s * 1.5;
        inkDot(mood.flinch.x + cos(a) * r, mood.flinch.y + sin(a) * r, s, ink);
      }
    }
  }
}

// The pointer: a hand over the hair and ears, which can be grabbed
function pickCursor() {
  if (mood.grab && mood.grab.letGo === null) {
    canvasCursor = GRAB_CURSOR;
    return;
  }
  const hand = pointer ? toBooth(pointer.x * pix, pointer.y * pix) : null;
  if (!hand || hand.y >= booth.photo.h) return;
  const rest = toRest(hand.x, hand.y);
  if (grabKind(rest.x, rest.y) !== 'head') canvasCursor = HAND_CURSOR;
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

// Paint art centered on (cx, cy), scaled by s (any size), turned by angle radians,
// with a share of its pixels (fade, 0 to 1) dithered away
function stampTurned(st, cx, cy, s, angle, fade) {
  const { w, buf, photo } = booth;
  const reach = Math.hypot(st.w, st.h) * s / 2 + 1;
  const c = cos(-angle);
  const sn = sin(-angle);
  for (let Y = max(0, floor(cy - reach)); Y < min(photo.h, ceil(cy + reach)); Y++) {
    for (let X = max(0, floor(cx - reach)); X < min(w, ceil(cx + reach)); X++) {
      if (fade && BAYER[(Y & 3) * 4 + (X & 3)] < fade) continue;
      const dx = X + 0.5 - cx;
      const dy = Y + 0.5 - cy;
      const ax = floor((dx * c - dy * sn) / s + st.w / 2);
      const ay = floor((dx * sn + dy * c) / s + st.h / 2);
      if (ax < 0 || ay < 0 || ax >= st.w || ay >= st.h) continue;
      const v = st.px[ay * st.w + ax];
      if (v >= 0) buf[Y * w + X] = v;
    }
  }
}

// One s-sized square of ink centered near (x, y), inside the photo
function inkDot(x, y, s, ink) {
  const { w, buf, photo } = booth;
  const left = round(x - s / 2);
  const top = round(y - s / 2);
  for (let Y = max(0, top); Y < min(photo.h, top + s); Y++) {
    for (let X = max(0, left); X < min(w, left + s); X++) buf[Y * w + X] = ink;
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
    if (ch !== '.') px[y * w + x] = webSafe(INKS[ch]);
  }));
  return { w, h, px };
}

// One web-safe palette entry from red, green, blue levels (0 to 5)
function webSafe([r, g, b]) {
  return PHOTO_BASE + (r * PHOTO_LEVELS + g) * PHOTO_LEVELS + b;
}

// 0 below a, 1 above b, smooth between
function ramp(a, b, v) {
  const t = constrain((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function set3(rgb, r, g, b) {
  rgb[0] = r;
  rgb[1] = g;
  rgb[2] = b;
}
