// Work gallery: every project is a round pixel thumbnail on a honeycomb, like
// the Apple Watch app grid. Drag to pan; scroll or pinch to zoom. Bubbles shrink
// and bunch up toward the edges of the view. Click one, or zoom in far enough
// on one, and the view dives into it and opens its project page.
// The filter bar dissolves every project without the chosen tag into browns.
//
// Down the left sit the three featured projects as wide banners. They stay
// brown until hovered; hovering one develops it into color, lights up its
// bubble and glides the honeycomb over to it.
//
// It lives in the #work section of the one-page site, so the scroll wheel
// normally scrolls the page. The honeycomb only takes the wheel once the page
// has settled and the pointer has rested on it for a moment; its corners light
// up to show it. Zoomed all the way out, scrolling down hands the wheel back.
// On touch, one finger scrolls the page and two fingers pan and pinch.

const THUMB = 64;           // source px per thumbnail
const BUBBLE = 0.46;        // bubble radius, in neighbor spacings
const ZOOM_MIN = 0.45;
const ZOOM_OPEN = 4;        // zoomed in this far, the project in the middle opens
const EDGE_START = 0.5;     // fraction of the view radius where bubbles start shrinking
const FADE_STEP = 1 / 16;   // color <-> brown dissolve per frame
const TAP_SLOP = 8;         // screen px a press can move and still count as a click
const OPEN_MS = 650;
const BANNER_W = 160;       // source px per banner
const BANNER_H = 90;
const GLIDE = 0.12;         // how quickly the honeycomb follows a hovered banner
const SETTLE_MS = 200;      // the page counts as settled this long after the last scroll
const ARM_MS = 300;         // the pointer rests on the honeycomb this long before it takes the wheel

let items = [];             // { project, index, hx, hy, rgb, lum, amount, screen }
let cam = { x: 0, y: 0, z: 1 }; // the view's center, in neighbor spacings
let spacing = 30;           // art px between neighbors at zoom 1
let velocity = { x: 0, y: 0 };
let clusterRadius = 1;
let activeTag = null;
const activePointers = new Map(); // pointerId -> { x, y } in screen px
let gesture = null;
let opening = null;
let hoverItem = null;
let captionItem;
let banners = [];           // { project, item, el, art, rgb, lum, amount, image }
let hoverBanner = null;
let region = { x: 0, y: 0, w: 1, h: 1 }; // the part of the screen the honeycomb lives in
// Touch screens can't hover, so there the banners just show in color
const noHover = matchMedia('(hover: none)').matches;
let lastScrollAt = -Infinity; // when the page last scrolled
let restingSince = null;      // when the pointer settled on the honeycomb
let zoneEngaged = false;      // the honeycomb has the wheel

registerGame('work', {
  setup() {
    buildItems();
    buildBanners();
    buildToolbar();
    listen();
    // Templates use the pixel font: redraw them once it has loaded
    document.fonts.load(`16px ${TITLE_FONT}`).then(() => {
      items.forEach(paintThumbnail);
      banners.forEach(paintBanner);
    });
  },

  build() {},

  draw() {
    measureRegion();
    updateEngaged();
    const revealed = hoverBanner?.item;
    if (revealed && !opening && !activePointers.size) {
      cam.x += (revealed.hx - cam.x) * GLIDE;
      cam.y += (revealed.hy - cam.y) * GLIDE;
      velocity = { x: 0, y: 0 };
    }
    animateCamera();
    const view = viewCenter();
    const radius = min(region.w, region.h) * 0.5;
    const unit = spacing * cam.z;

    if (!isPanning() && !opening) hoverItem = pointer ? itemAt(pointer.x, pointer.y) : null;
    for (const item of items) {
      const target = !activeTag || item.project.tags.includes(activeTag) || item === revealed ? 1 : 0;
      item.amount += constrain(target - item.amount, -FADE_STEP, FADE_STEP);

      // Place on the honeycomb, then squeeze the outer rings in toward the middle
      let sx = (item.hx - cam.x) * unit;
      let sy = (item.hy - cam.y) * unit;
      const d = Math.hypot(sx, sy) / radius;
      let size = 1;
      if (d > EDGE_START) {
        const squeezed = EDGE_START + (d - EDGE_START) * 0.6;
        sx *= squeezed / d;
        sy *= squeezed / d;
        size = max(0, 1 - (d - EDGE_START) / 0.75);
      }
      const r = unit * BUBBLE * size;
      item.screen = { x: view.x + sx, y: view.y + sy, r };
      if (r >= 1.5) drawBubble(item, item.screen, item === hoverItem || item === revealed);
    }

    for (const banner of banners) {
      const lit = noHover || banner === hoverBanner || banner.item === hoverItem;
      banner.amount += constrain((lit ? 1 : 0) - banner.amount, -FADE_STEP, FADE_STEP);
      drawBannerArt(banner);
    }

    if (hoverItem) canvasCursor = HAND_CURSOR;
    if (zoneEngaged) drawZoneCorners();
    updateCaption();
  },

  // The gallery handles its own gestures (it needs two fingers for pinch); this
  // just keeps the photo fireworks out of the honeycomb
  pressed(x, y) {
    return inRegion(x, y);
  },
  dragged() {},
  released() {},
  // Two fingers on the honeycomb pan and pinch it instead of scrolling the page
  claimsTouch: (x, y, fingers) => fingers >= 2 && inRegion(x, y),
});

function inRegion(x, y) {
  return x >= region.x && x < region.x + region.w && y >= region.y && y < region.y + region.h;
}

// Is the whole honeycomb on screen (the section has snapped into place)?
function regionOnScreen() {
  return region.y >= -2 && region.y + region.h <= artH + 2;
}

// The honeycomb takes the wheel only when the page is still, the work section
// is in place, and the pointer has rested on the honeycomb for ARM_MS
function updateEngaged() {
  const now = performance.now();
  const settled = now - lastScrollAt > SETTLE_MS;
  if (pointer && inRegion(pointer.x, pointer.y) && regionOnScreen() && settled) {
    restingSince ??= now;
  } else {
    restingSince = null;
  }
  zoneEngaged = restingSince !== null && now - restingSince >= ARM_MS;
}

// Light corner brackets round the honeycomb while it has the wheel
function drawZoneCorners() {
  const x0 = round(region.x) + 3;
  const y0 = round(region.y) + 3;
  const x1 = round(region.x + region.w) - 4;
  const y1 = round(region.y + region.h) - 4;
  const len = 10;
  const put = (x, y) => {
    if (x >= 0 && x < artW && y >= 0 && y < artH) buf[y * artW + x] = LIGHTEST;
  };
  for (let i = 0; i < len; i++) {
    put(x0 + i, y0); put(x0, y0 + i);
    put(x1 - i, y0); put(x1, y0 + i);
    put(x0 + i, y1); put(x0, y1 - i);
    put(x1 - i, y1); put(x1, y1 - i);
  }
}

function buildItems() {
  const spots = hexSpiral(PROJECTS.length);
  items = PROJECTS.map((project, index) => {
    const [q, r] = spots[index];
    const item = {
      project,
      index,
      hx: q + r / 2,
      hy: r * Math.sqrt(3) / 2,
      rgb: new Uint8Array(THUMB * THUMB * 3),
      lum: new Float32Array(THUMB * THUMB),
      amount: 1,
      screen: null,
      image: null,
    };
    if (project.image) {
      const image = new Image();
      image.onload = () => {
        item.image = image;
        paintThumbnail(item);
      };
      image.src = project.image;
    }
    paintThumbnail(item);
    return item;
  });
  clusterRadius = max(1, ...items.map((item) => Math.hypot(item.hx, item.hy)));

  // Every project as a plain link too, for keyboards and screen readers
  const list = document.getElementById('work-list');
  for (const project of PROJECTS) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = projectHref(project);
    link.textContent = `${project.title} (${project.tags.join(', ')})`;
    li.append(link);
    list.append(li);
  }
}

// Positions on a hex grid, ring by ring outward from the middle (axial q, r)
function hexSpiral(count) {
  const spots = [[0, 0]];
  const directions = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  for (let ring = 1; spots.length < count; ring++) {
    let q = -ring;
    let r = ring;
    for (const [dq, dr] of directions) {
      for (let step = 0; step < ring; step++) {
        spots.push([q, r]);
        q += dq;
        r += dr;
      }
    }
  }
  return spots.slice(0, count);
}

// Keep each thumbnail as plain RGB and brightness, so it can be dithered fresh
// at whatever size it is drawn, in color or in browns
function paintThumbnail(item) {
  const ctx = canvas2d(THUMB, THUMB);
  drawThumbnail(ctx, item.project, item.index, THUMB, item.image);
  const data = ctx.getImageData(0, 0, THUMB, THUMB).data;
  for (let i = 0; i < THUMB * THUMB; i++) {
    item.rgb[i * 3] = data[i * 4];
    item.rgb[i * 3 + 1] = data[i * 4 + 1];
    item.rgb[i * 3 + 2] = data[i * 4 + 2];
    item.lum[i] = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
  }
}

// One round thumbnail. Each pixel is in color or in browns depending on how far
// its project has dissolved, so a filter change ripples through the dither
function drawBubble(item, { x: cx, y: cy, r }, hovered) {
  const inner = (r - 1.2) * (r - 1.2);
  const outer = r * r;
  for (let Y = max(0, floor(cy - r)); Y <= min(artH - 1, ceil(cy + r)); Y++) {
    const dy = Y + 0.5 - cy;
    for (let X = max(0, floor(cx - r)); X <= min(artW - 1, ceil(cx + r)); X++) {
      const dx = X + 0.5 - cx;
      const d2 = dx * dx + dy * dy;
      if (d2 > outer) continue;
      const i = Y * artW + X;
      if (d2 > inner) {
        buf[i] = hovered ? LIGHTEST : DARKEST;
        continue;
      }
      const u = min(THUMB - 1, floor((dx / r * 0.5 + 0.5) * THUMB));
      const v = min(THUMB - 1, floor((dy / r * 0.5 + 0.5) * THUMB));
      const s = v * THUMB + u;
      buf[i] = item.amount > BAYER[(Y & 3) * 4 + (X & 3)]
        ? rgbIndex(item.rgb[s * 3], item.rgb[s * 3 + 1], item.rgb[s * 3 + 2], X, Y)
        : dither(item.lum[s] * 4.4 + 0.3, X, Y);
    }
  }
}

// The honeycomb gets whatever the featured column leaves: the right side on
// wide screens, or the space below the banner strip on phones
// The honeycomb gets whatever the featured column leaves inside the work
// section: the right side on wide screens, or the space below the banner
// strip on phones. In screen art px, so it moves as the page scrolls.
function measureRegion() {
  const section = domRect('work');
  const featured = domRect('work-featured');
  if (!featured.w || !featured.h) {
    region = { x: 0, y: section.y, w: artW, h: section.h };
  } else if (featured.h > section.h * 0.5) {
    const x = featured.x + featured.w;
    region = { x, y: section.y, w: artW - x, h: section.h };
  } else {
    const y = featured.y + featured.h;
    region = { x: 0, y, w: artW, h: section.y + section.h - y };
  }
  spacing = max(16, round(min(region.w, region.h) / 4.6));

  // Keep the caption and filters centered under the honeycomb, but on screen
  const tools = document.querySelector('.work-tools');
  const half = tools.offsetWidth / 2;
  const center = constrain((region.x + region.w / 2) * pix, half + 16, innerWidth - half - 16);
  const left = `${round(center)}px`;
  if (tools.style.left !== left) tools.style.left = left;
}

function viewCenter() {
  return { x: region.x + region.w / 2, y: region.y + region.h / 2 };
}

function isPanning() {
  return activePointers.size > 0 && gesture && gesture.moved >= TAP_SLOP;
}

// The topmost bubble under a point (art px)
function itemAt(x, y) {
  for (let k = items.length - 1; k >= 0; k--) {
    const s = items[k].screen;
    if (s && s.r >= 3 && (x - s.x) ** 2 + (y - s.y) ** 2 <= s.r * s.r) return items[k];
  }
  return null;
}

// The bubble nearest the middle of the view
function centerItem() {
  let best = null;
  let bestDistance = Infinity;
  for (const item of items) {
    const distance = Math.hypot(item.hx - cam.x, item.hy - cam.y);
    if (distance < bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }
  return { item: best, distance: bestDistance };
}

function animateCamera() {
  if (opening) {
    const t = min(1, (millis() - opening.start) / OPEN_MS);
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    cam.x = lerp(opening.from.x, opening.to.x, e);
    cam.y = lerp(opening.from.y, opening.to.y, e);
    cam.z = opening.from.z * (opening.to.z / opening.from.z) ** e;
    if (t === 1 && !opening.done) {
      opening.done = true;
      location.href = projectHref(opening.item.project);
    }
    return;
  }
  // Glide after a fling, and keep the view over the honeycomb
  if (!activePointers.size) {
    cam.x += velocity.x;
    cam.y += velocity.y;
    velocity.x *= 0.9;
    velocity.y *= 0.9;
  }
  const d = Math.hypot(cam.x, cam.y);
  if (d > clusterRadius) {
    cam.x *= clusterRadius / d;
    cam.y *= clusterRadius / d;
  }
}

// Zoom by a factor around a point (art px), keeping that point still
function zoomAbout(ax, ay, factor) {
  if (opening) return;
  const view = viewCenter();
  const unit = spacing * cam.z;
  const wx = cam.x + (ax - view.x) / unit;
  const wy = cam.y + (ay - view.y) / unit;
  cam.z = constrain(cam.z * factor, ZOOM_MIN, ZOOM_OPEN);
  const next = spacing * cam.z;
  cam.x = wx - (ax - view.x) / next;
  cam.y = wy - (ay - view.y) / next;

  // Zoomed all the way in on a project: dive into it
  if (cam.z >= ZOOM_OPEN) {
    const { item, distance } = centerItem();
    if (item && distance < BUBBLE * 1.2) openItem(item);
  }
}

function panBy(screenDx, screenDy) {
  if (opening) return;
  const unit = spacing * cam.z * pix;
  velocity.x = -screenDx / unit;
  velocity.y = -screenDy / unit;
  cam.x += velocity.x;
  cam.y += velocity.y;
}

function openItem(item) {
  if (opening) return;
  velocity = { x: 0, y: 0 };
  opening = {
    item,
    start: millis(),
    from: { ...cam },
    to: { x: item.hx, y: item.hy, z: ZOOM_OPEN * 1.8 },
  };
}

function listen() {
  const onGallery = (event) => !event.target.closest?.('a, button, input, [data-no-fx], header, .work-tools, .work-featured')
    && inRegion(event.clientX / pix, event.clientY / pix);
  addEventListener('scroll', () => {
    lastScrollAt = performance.now();
  }, { passive: true });

  addEventListener('pointerdown', (event) => {
    if (!onGallery(event) || (event.pointerType === 'mouse' && event.button !== 0)) return;
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    velocity = { x: 0, y: 0 };
    if (activePointers.size === 1) {
      gesture = { x: event.clientX, y: event.clientY, time: performance.now(), moved: 0 };
    } else {
      gesture.moved = Infinity; // a second finger makes this a pinch, never a click
    }
  });

  addEventListener('pointermove', (event) => {
    const last = activePointers.get(event.pointerId);
    if (!last) return;
    if (activePointers.size === 1) {
      const dx = event.clientX - last.x;
      const dy = event.clientY - last.y;
      gesture.moved += Math.hypot(dx, dy);
      // One finger scrolls the page; only a mouse or pen pans with one pointer
      if (gesture.moved >= TAP_SLOP && event.pointerType !== 'touch') panBy(dx, dy);
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      return;
    }
    // Pinch: zoom by the change in finger spread, pan by the midpoint's movement
    const [a, b] = [...activePointers.values()];
    const before = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const [c, e] = [...activePointers.values()];
    const after = { d: Math.hypot(c.x - e.x, c.y - e.y), x: (c.x + e.x) / 2, y: (c.y + e.y) / 2 };
    panBy(after.x - before.x, after.y - before.y);
    if (before.d > 0) zoomAbout(after.x / pix, after.y / pix, after.d / before.d);
  });

  const release = (event) => {
    if (!activePointers.has(event.pointerId)) return;
    const wasClick = activePointers.size === 1 && gesture && gesture.moved < TAP_SLOP
      && performance.now() - gesture.time < 600;
    activePointers.delete(event.pointerId);
    if (wasClick && event.type === 'pointerup') {
      const item = itemAt(event.clientX / pix, event.clientY / pix);
      if (item) openItem(item);
    }
    if (activePointers.size === 1) {
      const [rest] = activePointers.values();
      gesture = { x: rest.x, y: rest.y, time: performance.now(), moved: Infinity };
    }
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  addEventListener('wheel', (event) => {
    if (!onGallery(event)) return;
    // A trackpad pinch arrives as ctrl + wheel: always the honeycomb's
    const pinch = event.ctrlKey;
    if (!pinch && !zoneEngaged) return;
    // Zoomed all the way out, scrolling down hands the wheel back to the page
    if (!pinch && event.deltaY > 0 && cam.z <= ZOOM_MIN + 0.001) {
      restingSince = null;
      zoneEngaged = false;
      return;
    }
    event.preventDefault();
    zoomAbout(event.clientX / pix, event.clientY / pix, Math.exp(-event.deltaY * (pinch ? 0.01 : 0.0015)));
  }, { passive: false });

  // Keyboard, while the honeycomb has the pointer: arrows pan, + and - zoom,
  // Enter opens the project in the middle
  addEventListener('keydown', (event) => {
    if (event.target.closest?.('input, button, a') || opening || !zoneEngaged) return;
    const view = viewCenter();
    const step = 0.5;
    const keys = {
      ArrowLeft: () => { cam.x -= step; },
      ArrowRight: () => { cam.x += step; },
      ArrowUp: () => { cam.y -= step; },
      ArrowDown: () => { cam.y += step; },
      '+': () => zoomAbout(view.x, view.y, 1.25),
      '=': () => zoomAbout(view.x, view.y, 1.25),
      '-': () => zoomAbout(view.x, view.y, 0.8),
      Enter: () => openItem(centerItem().item),
    };
    if (keys[event.key]) {
      event.preventDefault();
      keys[event.key]();
    }
  });
}

// The featured banners: real links in the page, with see-through art slots
// that the canvas paints, so they dither between browns and color like the bubbles
function buildBanners() {
  const column = document.getElementById('work-featured');
  const featured = FEATURED.map((slug) => PROJECTS.find((project) => project.slug === slug)).filter(Boolean);
  banners = featured.map((project) => {
    const link = document.createElement('a');
    link.className = 'feature';
    link.href = projectHref(project);
    const art = document.createElement('span');
    art.className = 'feature-art';
    const text = document.createElement('span');
    text.className = 'feature-text';
    const title = document.createElement('span');
    title.className = 'feature-title';
    title.textContent = project.title;
    const tags = document.createElement('span');
    tags.className = 'feature-tags';
    tags.textContent = project.tags.join(' / ');
    text.append(title, tags);
    link.append(art, text);
    column.append(link);

    const banner = {
      project,
      index: PROJECTS.indexOf(project),
      item: items.find((item) => item.project === project),
      el: link,
      art,
      rgb: new Uint8Array(BANNER_W * BANNER_H * 3),
      lum: new Float32Array(BANNER_W * BANNER_H),
      amount: 0,
      image: null,
    };
    const enter = () => { hoverBanner = banner; };
    const leave = () => { if (hoverBanner === banner) hoverBanner = null; };
    link.addEventListener('pointerenter', enter);
    link.addEventListener('pointerleave', leave);
    link.addEventListener('focus', enter);
    link.addEventListener('blur', leave);

    if (project.banner) {
      const image = new Image();
      image.onload = () => {
        banner.image = image;
        paintBanner(banner);
      };
      image.src = project.banner;
    }
    paintBanner(banner);
    return banner;
  });
}

function paintBanner(banner) {
  const ctx = canvas2d(BANNER_W, BANNER_H);
  drawBanner(ctx, banner.project, banner.index, BANNER_W, BANNER_H, banner.image);
  const data = ctx.getImageData(0, 0, BANNER_W, BANNER_H).data;
  for (let i = 0; i < BANNER_W * BANNER_H; i++) {
    banner.rgb[i * 3] = data[i * 4];
    banner.rgb[i * 3 + 1] = data[i * 4 + 1];
    banner.rgb[i * 3 + 2] = data[i * 4 + 2];
    banner.lum[i] = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
  }
}

// Fill a banner's slot, cover-fitting the 16:9 art to whatever shape the slot
// has, and only inside the featured column (on phones it scrolls sideways)
function drawBannerArt(banner) {
  const r = domRect(banner.art);
  const clip = domRect('work-featured');
  const x0 = max(0, ceil(r.x), ceil(clip.x));
  const y0 = max(0, ceil(r.y), ceil(clip.y));
  const x1 = min(artW, floor(r.x + r.w), floor(clip.x + clip.w));
  const y1 = min(artH, floor(r.y + r.h), floor(clip.y + clip.h));
  if (x1 <= x0 || y1 <= y0) return;
  const scale = max(r.w / BANNER_W, r.h / BANNER_H);
  const offX = (BANNER_W - r.w / scale) / 2;
  const offY = (BANNER_H - r.h / scale) / 2;
  for (let Y = y0; Y < y1; Y++) {
    const v = min(BANNER_H - 1, floor(offY + (Y + 0.5 - r.y) / scale));
    for (let X = x0; X < x1; X++) {
      const u = min(BANNER_W - 1, floor(offX + (X + 0.5 - r.x) / scale));
      const s = v * BANNER_W + u;
      buf[Y * artW + X] = banner.amount > BAYER[(Y & 3) * 4 + (X & 3)]
        ? rgbIndex(banner.rgb[s * 3], banner.rgb[s * 3 + 1], banner.rgb[s * 3 + 2], X, Y)
        : dither(banner.lum[s] * 4.4 + 0.3, X, Y);
    }
  }
}

function buildToolbar() {
  const bar = document.getElementById('work-filters');
  const choices = [null, ...TAGS];
  for (const tag of choices) {
    const button = document.createElement('button');
    button.className = 'btn btn-small';
    button.type = 'button';
    button.textContent = tag || 'all';
    button.setAttribute('aria-pressed', String(tag === activeTag));
    button.addEventListener('click', () => {
      activeTag = tag;
      for (const other of bar.children) other.setAttribute('aria-pressed', String(other === button));
    });
    bar.append(button);
  }
}

// Names the bubble under the pointer, or the one in the middle
function updateCaption() {
  const item = hoverBanner?.item || hoverItem || centerItem().item;
  const key = `${item?.project.slug}|${zoneEngaged}`;
  if (key === captionItem) return;
  captionItem = key;
  const words = item?.project.keywords || item?.project.tags || [];
  let text = item ? `${item.project.title} · ${words.join(' · ')}` : '';
  if (zoneEngaged && !hoverItem && !hoverBanner) text = 'scroll to zoom · drag to pan · click to open';
  document.getElementById('work-caption').textContent = text;
}
