// Work: the three FEATURED projects as large cards, then a "More projects"
// button that opens every other project as smaller cards. Everything comes from
// projects.js; each card is one link to its project page.

(() => {
  const featured = FEATURED
    .map((slug) => PROJECTS.find((project) => project.slug === slug))
    .filter(Boolean);
  const rest = PROJECTS.filter((project) => !featured.includes(project));

  document.getElementById('work-featured').append(...featured.map((project) => workCard(project, 'h3')));

  // Explore more: the same projects as a small honeycomb of their pixel icons
  document.getElementById('honeycomb').append(...rest.map(honeycombCell));
  document.querySelector('.explore').hidden = !rest.length;

  const more = document.getElementById('work-more');
  const toggle = document.getElementById('work-more-toggle');
  more.append(...rest.map((project) => workCard(project, 'h4')));
  toggle.hidden = !rest.length;
  const label = (open) => `${open ? 'Fewer' : 'More'} projects (${rest.length})`;
  toggle.querySelector('.label').textContent = label(false);
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.label').textContent = label(open);
    more.hidden = !open;
    if (open) more.querySelector('a')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
})();

// One honeycomb cell: the project's pixel-art icon in a hexagon, its full name under it
function honeycombCell(project) {
  const cell = document.createElement('a');
  cell.className = 'hex';
  cell.href = projectHref(project);
  cell.dataset.noFx = '';
  const art = document.createElement('span');
  art.className = 'hex-art';
  if (project.image) {
    const img = document.createElement('img');
    img.src = project.image;
    img.alt = ''; // the name below says what it is
    img.loading = 'lazy';
    art.append(img);
  }
  const name = document.createElement('span');
  name.className = 'hex-name';
  name.textContent = project.title;
  cell.append(art, name);
  return cell;
}

// One project as a small OS window that links to its page: title bar, screenshot,
// title, year and tags, and its one- or two-sentence blurb
function workCard(project, heading) {
  const card = document.createElement('a');
  card.className = 'card window';
  card.href = projectHref(project);
  card.dataset.noFx = '';

  const bar = document.createElement('span');
  bar.className = 'window-bar';
  bar.setAttribute('aria-hidden', 'true');
  const close = document.createElement('span');
  close.className = 'window-close';
  const file = document.createElement('span');
  file.className = 'window-title';
  file.textContent = `${project.slug}.exe`;
  bar.append(close, file);

  const frame = document.createElement('span');
  frame.className = 'card-image';
  const src = project.card?.src || project.gallery?.find((item) => item.src && !/\.(mp4|webm)/i.test(item.src))?.src;
  if (src) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = project.card?.alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    frame.append(img);
  }

  const body = document.createElement('span');
  body.className = 'card-body';
  const title = document.createElement(heading);
  title.className = 'card-title';
  title.textContent = project.title;
  const meta = document.createElement('span');
  meta.className = 'card-meta';
  meta.textContent = `${project.year} · ${project.tags.join(' / ')}`;
  const blurb = document.createElement('span');
  blurb.className = 'card-text';
  blurb.textContent = project.blurb || project.summary;
  body.append(title, meta, blurb);

  card.append(bar, frame, body);
  return card;
}
