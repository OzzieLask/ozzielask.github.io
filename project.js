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
  document.getElementById('project-meta').textContent = `${project.year} · ${project.tags.join(' / ')}`;
  document.getElementById('project-summary').textContent = project.summary;
  const facts = document.getElementById('project-facts');
  for (const [label, value] of project.facts || []) {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    facts.append(row);
  }

  const body = document.getElementById('project-body');
  for (const paragraph of project.body) {
    let el;
    if (paragraph.startsWith('## ')) {
      el = document.createElement('h2');
      el.textContent = paragraph.slice(3);
    } else if (/^(1\.|-) /.test(paragraph)) {
      // '1. ' lines make a numbered list, '- ' lines a bulleted one
      el = document.createElement(paragraph.startsWith('- ') ? 'ul' : 'ol');
      for (const line of paragraph.split('\n')) {
        const li = document.createElement('li');
        li.textContent = line.replace(/^(\d+\.|-) /, '');
        el.append(li);
      }
    } else {
      el = document.createElement('p');
      el.textContent = paragraph;
    }
    body.append(el);
  }
  const links = document.getElementById('project-links');
  for (const { label, href, glisten } of project.links || []) {
    const a = document.createElement('a');
    a.className = 'btn btn-small' + (glisten ? ' btn-glisten' : '') + (glisten === 'gold' ? ' btn-glisten-gold' : '');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label;
    links.append(a);
  }

  // Real pictures are shown as they are, not pixelated; projects without any
  // keep the pixel preview of their thumbnail
  if (project.gallery?.length) {
    const gallery = document.getElementById('project-gallery');
    for (const { src, caption, embed, start = 0, end, href } of project.gallery) {
      const figure = document.createElement('figure');
      if (embed) {
        const frame = document.createElement('iframe');
        frame.src = embed;
        frame.title = caption || 'Embedded board';
        frame.loading = 'lazy';
        frame.allow = 'fullscreen; clipboard-read; clipboard-write';
        frame.allowFullscreen = true;
        figure.append(frame);
      } else if (/\.(mp4|webm)(#.*)?$/i.test(src)) {
        const video = document.createElement('video');
        video.src = src;
        video.controls = true;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'metadata';
        // Play just the chosen stretch, looping back to its start
        video.loop = !end;
        if (start) video.addEventListener('loadedmetadata', () => { video.currentTime = start; }, { once: true });
        if (end) {
          video.addEventListener('timeupdate', () => {
            if (video.currentTime >= end) {
              video.currentTime = start;
              video.play();
            }
          });
        }
        figure.append(video);
      } else {
        const img = document.createElement('img');
        img.src = src;
        img.alt = caption || '';
        img.loading = 'lazy';
        const link = document.createElement('a');
        link.href = href || src;
        link.target = '_blank';
        link.append(img);
        figure.append(link);
      }
      if (caption) {
        const figcaption = document.createElement('figcaption');
        figcaption.textContent = caption;
        figure.append(figcaption);
      }
      gallery.append(figure);
    }
    gallery.hidden = false;
    document.getElementById('project-preview').hidden = true;
    return;
  }

  // The thumbnail, shown big and crisp
  const canvas = document.getElementById('project-image');
  const ctx = canvas.getContext('2d');
  let photo = null;
  const draw = () => drawThumbnail(ctx, project, index, canvas.width, photo);
  draw();
  document.fonts.load('16px Silkscreen').then(draw); // the template's number uses the pixel font
  if (project.image) {
    const image = new Image();
    image.onload = () => {
      photo = image;
      canvas.width = canvas.height = 256; // real pictures get more pixels than the template
      draw();
    };
    image.src = project.image;
  }
})();
