// Fills project.html from projects.js, using the ?p=<slug> in the address

(() => {
  const slug = new URLSearchParams(location.search).get('p');
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  const project = PROJECTS[index];
  const title = document.getElementById('project-title');

  if (!project) {
    title.textContent = 'Not found';
    document.getElementById('project-summary').textContent = 'That project isn\'t here. Head back to all work.';
    for (const id of ['project-prev', 'project-next']) document.getElementById(id).hidden = true;
    return;
  }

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
    } else if (/^1\. /.test(paragraph)) {
      el = document.createElement('ol');
      for (const line of paragraph.split('\n')) {
        const li = document.createElement('li');
        li.textContent = line.replace(/^\d+\. /, '');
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
    a.className = glisten ? 'btn btn-small btn-glisten' : 'btn btn-small';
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
    for (const { src, caption, embed, start = 0, end } of project.gallery) {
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
        link.href = src;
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

  const around = (step) => PROJECTS[(index + step + PROJECTS.length) % PROJECTS.length];
  document.getElementById('project-prev').href = projectHref(around(-1));
  document.getElementById('project-next').href = projectHref(around(1));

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
