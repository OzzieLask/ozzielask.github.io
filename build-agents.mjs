// Writes the plain-text version of the site for anything that doesn't run JavaScript
// (search engines, link previews, AI agents): llms.txt, plus the project list inside
// the <noscript> block in index.html. It only repeats what's in projects.js.
// Run it after editing projects.js:  node build-agents.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const SITE = 'https://ozzielask.github.io/OzPort/';
const context = vm.createContext({});
vm.runInContext(`${readFileSync('projects.js', 'utf8')}\nthis.data = { PROJECTS, FEATURED, CATEGORIES };`, context);
const { PROJECTS, FEATURED, CATEGORIES } = context.data;
const names = Object.fromEntries(CATEGORIES);
const ordered = [
  ...FEATURED.map((slug) => PROJECTS.find((project) => project.slug === slug)),
  ...PROJECTS.filter((project) => !FEATURED.includes(project.slug)),
];
const url = (project) => `${SITE}project.html?p=${project.slug}`;
const absolute = (href) => new URL(href, SITE).href;

const lines = [
  '# Ozzie Lask: portfolio',
  '',
  '> Interaction designer and Arts and Entertainment Technologies student at UT Austin. Researches, designs and prototypes interactive projects, with AI-assisted programming.',
  '',
  `- Site: ${SITE}`,
  '- LinkedIn: https://www.linkedin.com/in/ozzielask',
  '- GitHub: https://github.com/OzzieLask',
  '',
  '## How the site works',
  '',
  '- Home: a drag-and-drop game. Ozzie\'s portrait comes apart, and visitors drag the eyes, brows, nose, lips, ears and hair back onto the face. They can download the result or mail it to Ozzie.',
  '- About: a short bio beside a photo booth, where the portrait follows the cursor and can be dressed up.',
  '- Work: three featured projects, then the rest as hexagons that filter by category.',
  '- Contact: email and links, plus a sheet of paper visitors can write on with a quill that runs out of ink.',
  '',
  '## Projects',
];
for (const project of ordered) {
  lines.push('', `### ${project.title} (${project.year})${FEATURED.includes(project.slug) ? ', featured' : ''}`, '',
    `Page: ${url(project)}`, `Categories: ${project.for.map((id) => names[id]).join(', ')}`,
    ...project.facts.map(([label, value]) => `${label}: ${value}`), '', project.summary, '',
    ...project.sections.map(({ label, text }) => `- ${label}: ${text}`),
    ...project.links.map(({ label, href }) => `- Link, ${label}: ${absolute(href)}`));
  if (project.note) lines.push(`- Note: ${project.note}`);
}
writeFileSync('llms.txt', `${lines.join('\n')}\n`);

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const list = ordered.map((project) => `          <li><a href="project.html?p=${project.slug}">${escape(project.title)}</a>: ${escape(project.blurb)}</li>`);
const html = readFileSync('index.html', 'utf8');
const eol = html.includes('\r\n') ? '\r\n' : '\n';
const marked = /(<!-- projects:start -->)[\s\S]*?(\s*<!-- projects:end -->)/;
if (!marked.test(html)) throw new Error('index.html is missing the projects:start / projects:end markers');
writeFileSync('index.html', html.replace(marked, (_, start, end) => [start, ...list].join(eol) + end));
console.log(`llms.txt and index.html updated with ${ordered.length} projects`);
