// Playground: the open slot on the About page, waiting for the next interaction.
//
// It plugs into the canvas the same way face.js does. Everything is drawn into
// buf (palette indices, art px) inside the #play-slot box, which tracks the page
// as it scrolls. To build the real interaction, replace the bodies below and
// delete the "no program loaded" line in index.html (#about).

registerGame('about', {
  // Once, after the canvas exists: load images, hook up buttons
  setup() {},

  // On every resize: rebuild anything sized to the art grid
  build() {},

  // Every frame. For now: an empty, switched-on screen with scanlines
  draw() {
    const slot = playSlot();
    for (let y = max(0, slot.y); y < min(artH, slot.y + slot.h); y++) {
      const tone = y % 2 ? DARKEST : DOT;
      for (let x = max(0, slot.x); x < min(artW, slot.x + slot.w); x++) buf[y * artW + x] = tone;
    }
  },

  // Return true to take the click, which stops the photo fireworks
  pressed(x, y) {
    return false;
  },

  dragged(x, y) {},

  released() {},
});

// The slot's box in whole art px
function playSlot() {
  const r = domRect('play-slot');
  const x = ceil(r.x);
  const y = ceil(r.y);
  return { x, y, w: floor(r.x + r.w) - x, h: floor(r.y + r.h) - y };
}
