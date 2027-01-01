// Fills project.html from projects.js, using the ?p=<slug> in the address

// ---------- The dice: roll it to land on a random other project ----------

// Pip positions on a 3x3 grid for each face
const PIPS = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
// Build each face as an icon: a rounded square outline with 2x2 pips
for (let face = 1; face <= 6; face++) {
  const size = 11;
  const grid = Array.from({ length: size }, (_, y) => [...Array(size)].map((__, x) => {
    const edge = x === 0 || y === 0 || x === size - 1 || y === size - 1;
    const corner = (x === 0 || x === size - 1) && (y === 0 || y === size - 1);
    return edge && !corner ? 'X' : '.';
  }));
  for (const [px, py] of PIPS[face]) {
    const cx = 2 + px * 3;
    const cy = 2 + py * 3;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) grid[cy + dy][cx + dx] = 'X';
  }
  ICONS[`die${face}`] = grid.map((row) => row.join(''));
}

function setupDice(current) {
  const die = document.getElementById('dice');
  const readout = document.getElementById('dice-readout');
  const others = PROJECTS.filter((_, i) => i !== current);
  let rolling = false;
  setIcon(die, `die${1 + Math.floor(Math.random() * 6)}`, 'Roll for a random project');
  if (!others.length) {
    die.hidden = true;
    return;
  }

  die.addEventListener('click', () => {
    if (rolling) return;
    rolling = true;
    const target = others[Math.floor(Math.random() * others.length)];
    const finalFace = 1 + Math.floor(Math.random() * 6);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Tumble: faces and project names flicker, slowing down like a real die
    const delays = reduce ? [] : [50, 55, 60, 70, 80, 95, 115, 140, 170, 210, 260];
    die.classList.add('is-rolling');
    let step = 0;
    const tick = () => {
      if (step < delays.length) {
        const face = 1 + Math.floor(Math.random() * 6);
        setIcon(die, `die${face}`, 'Rolling...');
        die.style.transform = `translate(${(step % 2 ? 1 : -1) * 3}px, ${step % 3 === 0 ? -3 : 0}px) rotate(${(step % 2 ? 1 : -1) * 8}deg)`;
        readout.textContent = others[Math.floor(Math.random() * others.length)].title;
        setTimeout(tick, delays[step++]);
        return;
      }
      die.style.transform = '';
      die.classList.remove('is-rolling');
      setIcon(die, `die${finalFace}`, `Rolled a ${finalFace}`);
      readout.textContent = `${finalFace}! → ${target.title}`;
      readout.classList.add('is-landed');
      setTimeout(() => { location.href = projectHref(target); }, reduce ? 300 : 800);
    };
    tick();
  });
}

(() => {
  // Links back to the main page keep the lineup the visitor came from
  const view = currentView();
  if (view) {
    for (const link of document.querySelectorAll('a[href^="index.html"]')) {
      link.setAttribute('href', link.getAttribute('href').replace('index.html', `index.html?view=${view}`));
    }
  }
  const slug = new URLSearchParams(location.search).get('p');
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  const project = PROJECTS[index];
  const title = document.getElementById('project-title');

  if (!project) {
    title.textContent = 'Not found';
    document.getElementById('project-summary').textContent = 'That project isn\'t here. Head back to all work.';
    setupDice(-1);
    return;
  }
  setupDice(index);

  document.title = `${project.title} · Oz'Folio`;
  title.textContent = project.title;
  document.getElementById('project-file').textContent = `${project.slug}.exe`;
  document.getElementById('project-summary').textContent = project.summary;

  // The facts bar: Role · Tools · Timeline · Type
  const facts = document.getElementById('project-facts');
  for (const [label, value] of project.facts) {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    facts.append(row);
  }

  const links = document.getElementById('project-links');
  for (const { label, href, glisten } of project.links) {
    const a = document.createElement('a');
    a.className = `btn btn-small${glisten ? ' btn-glisten' : ''}`;
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label;
    links.append(a);
  }
  links.hidden = !project.links.length;

  // The story: each section is its picture (or video or embed), then label and caption
  const sections = document.getElementById('project-sections');
  for (const section of project.sections) {
    const figure = document.createElement('figure');
    figure.className = 'project-section';
    figure.append(sectionMedia(section));
    const caption = document.createElement('figcaption');
    if (section.label) {
      const label = document.createElement('span');
      label.className = 'section-label';
      label.textContent = section.label;
      caption.append(label);
    }
    const text = document.createElement('p');
    text.textContent = section.text;
    caption.append(text);
    figure.append(caption);
    sections.append(figure);
  }

  if (project.note) {
    const note = document.getElementById('project-note');
    note.textContent = project.note;
    note.hidden = false;
  }

  setupLightbox();
})();

// The media for one section: a picture that opens large, an MP4 with a poster,
// or a YouTube video / embed that loads only when asked for
function sectionMedia(section) {
  if (section.video) {
    const video = document.createElement('video');
    video.src = section.video;
    if (section.poster) video.poster = section.poster;
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'none'; // the poster shows until someone presses play
    video.setAttribute('aria-label', section.alt);
    const start = section.start || 0;
    const { end } = section;
    video.loop = !end;
    if (start) video.addEventListener('loadedmetadata', () => { video.currentTime = start; }, { once: true });
    if (end) {
      // Play just the chosen stretch, looping back to its start
      video.addEventListener('timeupdate', () => {
        if (video.currentTime >= end) {
          video.currentTime = start;
          video.play();
        }
      });
    }
    return video;
  }

  if (section.youtube || section.embed) {
    const src = section.youtube
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(section.youtube)}?autoplay=1`
      : section.embed;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'embed-load';
    if (section.poster) button.style.backgroundImage = `url("${section.poster}")`;
    const label = document.createElement('span');
    label.className = 'btn embed-play';
    label.textContent = section.youtube ? '▶ play video' : '▶ load board';
    button.append(label);
    button.setAttribute('aria-label', `${section.youtube ? 'Play video' : 'Load'}: ${section.alt}`);
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = src;
      frame.title = section.alt;
      frame.allow = 'autoplay; fullscreen; clipboard-read; clipboard-write; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      frame.className = 'embed-frame';
      button.replaceWith(frame);
      frame.focus();
    });
    return button;
  }

  const link = document.createElement('a');
  link.className = 'section-image';
  link.href = section.href || section.src;
  if (section.href) {
    link.target = '_blank';
    link.rel = 'noopener';
  } else {
    link.dataset.lightbox = '';
  }
  const img = document.createElement('img');
  img.src = section.src;
  img.alt = section.alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  link.append(img);
  return link;
}

// Clicking a picture opens it large in the lightbox; Esc, the close button or a
// click on the backdrop closes it, and focus returns to the picture
function setupLightbox() {
  const box = document.getElementById('lightbox');
  const image = document.getElementById('lightbox-image');
  const caption = document.getElementById('lightbox-caption');
  let opener = null;
  for (const link of document.querySelectorAll('[data-lightbox]')) {
    link.addEventListener('click', (event) => {
      if (!box.showModal) return; // very old browsers just open the picture
      event.preventDefault();
      const img = link.querySelector('img');
      image.src = img.src;
      image.alt = img.alt;
      caption.textContent = link.closest('figure').querySelector('figcaption p').textContent;
      opener = link;
      box.showModal();
    });
  }
  const close = () => box.close();
  document.getElementById('lightbox-close').addEventListener('click', close);
  box.addEventListener('click', (event) => {
    if (event.target === box) close();
  });
  box.addEventListener('close', () => opener?.focus());
}
