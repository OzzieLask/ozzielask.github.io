// Placeholder content — swap these out
const NAME = 'Ozzie Lask';
const TAGLINE = 'Designer & developer. Short placeholder tagline.';
const LINKS = ['Work', 'About', 'Contact'];

// Fonts (served by Adobe Fonts, see index.html)
const TITLE_FONT = 'Slackey, sans-serif';
const TITLE_WEIGHT = 400;
const BODY_FONT = 'Hachi Maru Pop, sans-serif';
const BODY_WEIGHT = 400;

const INK = 241;
const MUTED = 205;
const BUBBLE = [79, 53, 35];
const BACKGROUND = [94, 73, 58];
const DOT_PUSH_RADIUS = 320;

let linkBoxes = [];
let bubbles = [];
let linkHover = LINKS.map(() => 0);
let dots = [];
let mesImages = [];
let imageFireworks = [];
let nameBounds = null;

function preload() {
  for (let i = 1; i <= 10; i++) {
    mesImages.push(loadImage(`mes/${i}.webp`));
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  noCursor();
  createDots();
  // Redraw once the Adobe fonts have loaded
  Promise.all([
    document.fonts.load(`${TITLE_WEIGHT} 16px Slackey`),
    document.fonts.load(`${BODY_WEIGHT} 16px Hachi Maru Pop`),
  ]).then(() => redraw());
}

// p5's textStyle can't set numeric weights, so set the canvas font directly
function setFont(family, weight, size) {
  drawingContext.font = `normal ${weight} ${size}px ${family}`;
}

function draw() {
  background(BACKGROUND[0], BACKGROUND[1], BACKGROUND[2]);
  updateDots();
  if (frameCount % 8 === 0 && mouseX >= 0 && mouseY >= 0) addBubble();
  updateBubbles();
  const margin = min(width * 0.08, 96);
  noStroke();

  // Top bar: name (title font)
  setFont(TITLE_FONT, TITLE_WEIGHT, 16);
  textAlign(LEFT, TOP);
  fill(INK);
  drawingContext.fillText('NAME', margin, margin * 0.6);

  // Nav (body font)
  setFont(BODY_FONT, BODY_WEIGHT, 15);
  linkBoxes = [];
  let x = width - margin;
  for (let i = LINKS.length - 1; i >= 0; i--) {
    const w = drawingContext.measureText(LINKS[i]).width;
    const box = { x: x - w, y: margin * 0.6, w, h: 18 };
    const hover = mouseX > box.x && mouseX < box.x + w && mouseY > box.y && mouseY < box.y + box.h;
    linkHover[i] += ((hover ? 1 : 0) - linkHover[i]) * 0.16;
    const jump = linkHover[i];
    const renderSize = 15 * (1 + jump * 0.12);
    const renderY = box.y - jump * 6;
    setFont(BODY_FONT, BODY_WEIGHT, renderSize);
    drawingContext.fillStyle = hover ? `rgb(${INK},${INK},${INK})` : `rgb(${MUTED},${MUTED},${MUTED})`;
    drawingContext.fillText(LINKS[i], box.x, renderY);
    linkBoxes.push(box);
    x -= w + 32;
  }
  // Hero title (title font)
  const heroSize = constrain(width * 0.07, 36, 112);
  drawingContext.textBaseline = 'alphabetic';
  setFont(TITLE_FONT, TITLE_WEIGHT, heroSize);
  drawingContext.fillStyle = `rgb(${INK},${INK},${INK})`;
  drawingContext.fillText(NAME, margin, height * 0.55);
  nameBounds = {
    x: margin,
    y: height * 0.55 - heroSize,
    w: drawingContext.measureText(NAME).width,
    h: heroSize * 1.15,
  };

  // Tagline (body font)
  const tagSize = constrain(width * 0.016, 15, 22);
  setFont(BODY_FONT, BODY_WEIGHT, tagSize);
  drawingContext.fillStyle = `rgb(${MUTED},${MUTED},${MUTED})`;
  drawingContext.fillText(TAGLINE, margin, height * 0.55 + heroSize * 0.5);

  updateImageFireworks();

}

function mouseMoved() {
  addBubble();
  redraw();
}

function mousePressed() {
  if (mouseButton !== LEFT) return;

  if (nameBounds && mouseX >= nameBounds.x && mouseX <= nameBounds.x + nameBounds.w
    && mouseY >= nameBounds.y && mouseY <= nameBounds.y + nameBounds.h) {
    launchImageFirework(mouseX, mouseY);
  }

  for (const dot of dots) {
    const distanceX = dot.x - mouseX;
    const distanceY = dot.y - mouseY;
    const distance = sqrt(distanceX * distanceX + distanceY * distanceY);
    if (distance >= DOT_PUSH_RADIUS) continue;

    const strength = (1 - distance / DOT_PUSH_RADIUS) * 1.8;
    const directionX = distance === 0 ? 1 : distanceX / distance;
    const directionY = distance === 0 ? 0 : distanceY / distance;
    dot.pushX += directionX * strength;
    dot.pushY += directionY * strength;
  }
}

function launchImageFirework(originX, originY) {
  for (const image of mesImages) {
    const angle = random(TWO_PI);
    const speed = random(2.2, 5.2);
    imageFireworks.push({
      image,
      x: originX,
      y: originY,
      velocityX: cos(angle) * speed,
      velocityY: sin(angle) * speed - 1.2,
      rotation: random(TWO_PI),
      rotationSpeed: random(-0.08, 0.08),
      size: random(18, 38),
      alpha: 255,
      life: random(70, 100),
    });
  }
}

function updateImageFireworks() {
  imageMode(CENTER);
  for (const particle of imageFireworks) {
    particle.x += particle.velocityX;
    particle.y += particle.velocityY;
    particle.velocityY += 0.055;
    particle.velocityX *= 0.985;
    particle.rotation += particle.rotationSpeed;
    particle.life -= 1;
    particle.alpha = map(particle.life, 0, 100, 0, 255, true);

    push();
    translate(particle.x, particle.y);
    rotate(particle.rotation);
    tint(255, particle.alpha);
    image(particle.image, 0, 0, particle.size, particle.size);
    pop();
  }
  noTint();
  imageFireworks = imageFireworks.filter((particle) => particle.life > 0);
}

function addBubble() {
  bubbles.push({
    x: mouseX + random(-4, 4),
    y: mouseY + random(-4, 4),
    size: random(3, 8),
    drift: random(-0.35, 0.35),
    rise: random(0.4, 1.1),
    alpha: 210,
  });
}

function updateBubbles() {
  noStroke();
  for (const bubble of bubbles) {
    bubble.x += bubble.drift;
    bubble.y -= bubble.rise;
    bubble.alpha -= 4;
    const overDot = dots.some((dot) => dist(bubble.x, bubble.y, dot.x, dot.y) < dot.size / 2 + bubble.size / 2);
    const color = overDot ? BACKGROUND : BUBBLE;
    fill(color[0], color[1], color[2], bubble.alpha);
    ellipse(bubble.x, bubble.y, bubble.size);
  }
  bubbles = bubbles.filter((bubble) => bubble.alpha > 0);
}

function createDots() {
  dots = [];
  const dotCount = max(8, floor(width * height / 65000));
  for (let i = 0; i < dotCount; i++) {
    dots.push({
      x: random(width),
      y: random(height),
      size: random(90, 220),
      driftX: random(-0.18, 0.18),
      driftY: random(-0.12, 0.12),
      pushX: 0,
      pushY: 0,
    });
  }
}

function updateDots() {
  noStroke();
  fill(BUBBLE[0], BUBBLE[1], BUBBLE[2]);
  for (const dot of dots) {
    dot.x += dot.driftX + dot.pushX;
    dot.y += dot.driftY + dot.pushY;
    dot.pushX *= 0.97;
    dot.pushY *= 0.97;
    if (dot.x < -dot.size) dot.x = width + dot.size;
    if (dot.x > width + dot.size) dot.x = -dot.size;
    if (dot.y < -dot.size) dot.y = height + dot.size;
    if (dot.y > height + dot.size) dot.y = -dot.size;
    ellipse(dot.x, dot.y, dot.size);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  createDots();
  redraw();
}
