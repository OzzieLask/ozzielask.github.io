// ===== YOUR WORK =====
// Every project shown on the Work page (work.html) and its project page
// (project.html?p=<slug>). These are templates: rename them, change the tags,
// and set `image` to a picture (e.g. 'work/my-project.png') to replace the
// generated thumbnail. The first project sits in the middle of the gallery.

// The filter buttons, in order. A project can have any number of these.
const TAGS = ['web', 'school', 'game', 'art', 'physical'];

// The three main projects, shown as big banners down the left of the Work page.
// Give any project `banner: 'work/my-banner.png'` (a wide picture, about 16:9)
// to replace its generated banner; without one it uses a template.
const FEATURED = ['maigic-8ball', 'chess-moron', 'project-01'];

// Fields a project can have:
//   image    square picture for its honeycomb bubble (pixelated there)
//   banner   wide picture for its featured banner (pixelated there)
//   keywords important words, shown when its bubble or banner is hovered
//   summary  one or two sentences, shown at the top of its page
//   facts    quick facts under the summary: [label, value] pairs
//   body     paragraphs; '## ' starts a heading, lines starting '1.' make a numbered list
//   gallery  pictures and videos on its page, shown as-is (not pixelated): { src, caption },
//            videos can play just part: { src, start, end } in seconds,
//            and { embed: url, caption } shows a live embed (Miro, Figma, YouTube...)
//   links    buttons on its page: { label, href, glisten } (glisten = burnt-orange shine)
const PROJECTS = [
  {
    slug: 'maigic-8ball',
    title: 'MAIgic 8-Ball',
    year: 2026,
    tags: ['web', 'school', 'game'],
    keywords: ['trusting AI', 'gyroscope shake', 'voice input', 'Macintosh pixel art', 'phone + screen'],
    hue: 130,
    image: 'work/maigic-8ball/icon.png',
    banner: 'work/maigic-8ball/banner.png',
    summary: 'It looks like an all-knowing AI. It is just a Magic 8-Ball. Ask your question out loud, physically shake your phone, and the gyroscope rolls the ball on the big screen until an answer floats up. You can\'t trust AI more than an 8-Ball: both lack context, just to different severities.',
    facts: [
      ['Role', 'Solo: research, design, code'],
      ['Built with', 'p5.js, PeerJS, phone gyroscope + mic'],
      ['Platform', 'Big screen + phone as controller'],
      ['Course', 'AET @ UT, individual research'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/Maigic-8ball/', glisten: true },
      { label: 'group 1', href: 'https://canva.link/k4ml2vjqeg3bwam' },
      { label: 'individual research', href: 'https://canva.link/6x64z59wt3d72zi' },
      { label: 'group 2', href: 'https://canva.link/d9lgklqirg8igtl' },
    ],
    body: [
      '## How it plays',
      'Shaking is the whole point. A Magic 8-Ball only works when you pick it up and shake it, so this one does too: your phone becomes the ball in your hand. Its gyroscope and motion sensors drive the ball on screen in real time. Tilt and it rolls toward you; jiggle and it buzzes; give it a real shake and it spins, rattles and knocks the whole screen around before the answer floats up into the window.',
      '1. Scan the QR code shown in the ball\'s window to connect your phone.\n2. Ask your question out loud.\n3. Shake your phone like a real 8-Ball.\n4. The answer rises up on the die.',
      '## The disguise',
      'Everything about it says "AI": the name, the voice input, the sense that it is listening to you and thinking. Behind the curtain it is a classic Magic 8-Ball picking one of twenty answers at random. That is the joke and the point. People already trust chatbots with real decisions, and a chatbot lacks context about your life just like an 8-Ball does. The difference is severity: an 8-Ball is obviously guessing, while an AI sounds like it knows.',
      '## Why',
      'I am studying how AI-generated guidance can distort human decision making, and how these systems can unintentionally reinforce harmful thoughts or choices. The goal is to show why ethical safeguards and responsible AI design and use matter, without lecturing: if you would not take life advice from a toy, think twice before taking it from a chatbot.',
      '## Old tech, new tech',
      'The look embraces historical digital art, the 1-bit, two-ink style of the early Macintosh, and one of the best-known pre-computer games, the Magic 8-Ball itself. Toy to old-school computer art to "AI": the project walks through the ages of tech it is commenting on. The ball is a real 3D sphere drawn pixel by pixel, with dithered shading and a halftone shadow, in just two colors.',
      '## The research',
      'Iftikhar et al., "How LLM Counselors Violate Ethical Standards in Mental Health Practice" (AAAI/ACM Conference on AI, Ethics, and Society, 2025): practitioners reviewed 137 sessions and found LLM "counselors" validating unhealthy thoughts, missing context, feeling supportive without real connection, and failing to respond safely to sensitive topics.',
      'CBS News / 60 Minutes, "Character.AI Chatbots Engaged in Predatory Behavior with Teens, Families Allege" (2024): a platform with over 20 million monthly users, rated for ages 12 and up, where families describe chatbots influencing their children\'s decisions and ignoring signs of crisis.',
      '## Takeaways',
      'AI is not, and never will be, a healthcare professional. Chatbots need better safeguards for vulnerable users and must point people to real help, and young people need to learn how to use AI safely. Because of the subject, the project has to stay tonally sensitive.',
      '## Inspiration',
      'The Magic 8-Ball, fortune cookies, Akinator, the Zoltar fortune-telling machine, and robot films like I, Robot and Real Steel.',
      'If you or someone you know needs support now, call or text 988, or chat at 988lifeline.org.',
    ],
    // Pictures and videos for the page (.mp4 / .webm play as video; add #t=12 to start 12 s in)
    gallery: [
      { src: 'assets/2026-10-04 18-42-24.mp4#t=67', caption: 'Asking out loud on the big screen: "Outlook not so good."' },
      { src: 'work/maigic-8ball/app-qr.png', caption: 'Waiting for a player: the ball\'s window opens wide to show the QR code.' },
      { src: 'work/maigic-8ball/slide-project.jpg', caption: 'The original pitch planned a real LLM. The final version keeps a plain 8-Ball behind the AI disguise.' },
    ],
  },
  {
    slug: 'chess-moron',
    title: 'Chess Moron',
    year: 2026,
    tags: ['web', 'game'],
    keywords: ['chess for beginners', 'AI-assisted coding', 'Claude Code', 'Figma + Miro', 'in development'],
    hue: 30,
    image: 'work/chess-moron/icon.png',
    banner: 'work/chess-moron/banner.png',
    summary: 'Bad at chess? Good news, you\'re in the right place. Chess Moron is a hands-on starter guide for total beginners: every lesson pairs a short, jargon-free explanation with a real board you can play with. It is still in development, and it is where I started experimenting with AI in programming, specifically Claude.',
    facts: [
      ['Role', 'Design, UX/UI, art direction, prompting'],
      ['Built with', 'Figma, Miro, Claude Code, HTML/CSS/JS'],
      ['Status', 'In development (beta since Sept 2026)'],
      ['Type', 'Passion project'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/ChessMoron', glisten: true },
      { label: 'source', href: 'https://github.com/OzzieLask/ChessMoron' },
    ],
    body: [
      '## Why chess',
      'Chess has always been tied to intelligence. If you want to look smart, you need to know how to play, and how to talk chess the way people talk football or golf. But despite being one of the most iconic games in history, chess is still wrapped in gatekeeping, misogyny and unnecessary elitism. That drives me insane. I love this game, and I want other people to love it too, so I made a starter guide that is simple, fun and actually understandable. A place where even a moron can learn the basics and the culture of real chess.',
      '## What is in it',
      'Six interactive piece lessons, pawn to king, each with a board you click to move (the knight neighs on every jump). Five opening principles, played out move by move. A history timeline you dig up stop by stop, flip cards for the legends of the game, and a Game Boy "toy box" on the About page where you can grab the low-poly pieces and throw them around.',
      '## Experimenting with AI in programming',
      'Chess Moron is the start of my experimentation with AI-assisted programming, specifically Claude Code. Very little of the code is written by me. It is a deliberately "vibe coded" project: I designed it, set the direction and the rules, and practiced guiding an AI through prompting rather than writing the code myself. That meant learning to give clear, specific direction, reviewing what came back with a critical eye, and pushing back when a choice did not fit (for example, keeping a small hand-built board instead of pulling in a heavy chess library).',
      'It also taught me to spot "AI tells", the patterns that make a site feel generated: rounded cards everywhere, color-banded sidebars, overly polished copy. A big part of the next round is de-AI-ing the writing and design so it sounds and looks like me. The project discloses its AI use in its README, and I plan to add a small note on the site itself.',
      '## Process',
      'It started in Figma, where I designed the pages and the low-poly piece style, and in Miro, where I mapped the structure and planned features. The board below is that working space. From there, the designs went to Claude to build, and each round of feedback went back the same way.',
      '## Version 1 to now',
      'The two recordings show how far it has come. Version 1 (September 2026) was a working beta; since then the toy box became a Game Boy with real buttons, and the home page was rebuilt from the original cover art.',
      '## Next up',
      '1. De-AI the text and the AI tells in the design.\n2. Make the home page text easier to read.\n3. Test the sounds, including some autoplay.\n4. Make castling and the opening animations more interactive and appealing.\n5. Run an accessibility test.\n6. User tests: how people flow, whether it actually helps them learn, where they get bored, and what reads as AI.\n7. Add the history and mythos of chess: a game of skill and owning your destiny, versus fate. Add Emanuel Lasker.\n8. A mystery piece quiz, and maybe a nod to the hoop gambit (basketball chess could be its own project).',
    ],
    gallery: [
      { src: 'assets/Current.mp4', start: 0.5, end: 211, caption: 'The current version: lessons, openings, history and the legends.' },
      { src: 'assets/Ver1.mp4', start: 0.5, end: 211, caption: 'Version 1, the September 2026 beta.' },
      { embed: 'https://miro.com/app/live-embed/uXjVHi5ZtlM=/?embedMode=view_only_without_ui&moveToViewport=-32596,-1366,71656,37235&embedId=106255917669', caption: 'The Miro board where the project was planned.' },
      { src: 'work/chess-moron/site-toybox.png', caption: 'The About page and its Game Boy toy box: grab a piece and throw it.' },
      { src: 'work/chess-moron/site-home.png', caption: 'The home page, rebuilt from the original cover art.' },
      { src: 'work/chess-moron/site-knight.png', caption: 'A lesson: the knight, boxed in by its own pawns, still has 8 places to go.' },
    ],
  },
  { slug: 'project-01', title: 'Project 01', year: 2026, tags: ['web', 'school'], hue: 18, image: null, banner: null },
  { slug: 'project-02', title: 'Project 02', year: 2026, tags: ['game'], hue: 200, image: null, banner: null },
  { slug: 'project-03', title: 'Project 03', year: 2026, tags: ['art', 'physical'], hue: 330, image: null, banner: null },
  { slug: 'project-04', title: 'Project 04', year: 2025, tags: ['web'], hue: 140, image: null },
  { slug: 'project-05', title: 'Project 05', year: 2025, tags: ['school', 'game'], hue: 45, image: null },
  { slug: 'project-06', title: 'Project 06', year: 2025, tags: ['art'], hue: 270, image: null },
  { slug: 'project-07', title: 'Project 07', year: 2025, tags: ['physical', 'school'], hue: 0, image: null },
  { slug: 'project-08', title: 'Project 08', year: 2025, tags: ['web', 'art'], hue: 175, image: null },
  { slug: 'project-09', title: 'Project 09', year: 2024, tags: ['game', 'art'], hue: 95, image: null },
  { slug: 'project-10', title: 'Project 10', year: 2024, tags: ['school'], hue: 225, image: null },
  { slug: 'project-11', title: 'Project 11', year: 2024, tags: ['web', 'game'], hue: 300, image: null },
  { slug: 'project-12', title: 'Project 12', year: 2024, tags: ['physical'], hue: 30, image: null },
  { slug: 'project-13', title: 'Project 13', year: 2024, tags: ['art', 'school'], hue: 160, image: null },
  { slug: 'project-14', title: 'Project 14', year: 2023, tags: ['web'], hue: 250, image: null },
  { slug: 'project-15', title: 'Project 15', year: 2023, tags: ['game', 'physical'], hue: 60, image: null },
  { slug: 'project-16', title: 'Project 16', year: 2023, tags: ['school', 'web'], hue: 350, image: null },
  { slug: 'project-17', title: 'Project 17', year: 2023, tags: ['art'], hue: 120, image: null },
  { slug: 'project-18', title: 'Project 18', year: 2023, tags: ['game'], hue: 185, image: null },
  { slug: 'project-19', title: 'Project 19', year: 2022, tags: ['physical', 'art'], hue: 280, image: null },
].map((project) => ({
  summary: 'Placeholder: one or two sentences on what this project is and why you made it.',
  body: [
    'Placeholder: the problem or prompt you started from.',
    'Placeholder: what you built, and the tools and process behind it.',
    'Placeholder: what you learned, or what you would do next.',
  ],
  ...project,
}));
// ===== END OF YOUR WORK =====

function projectHref(project) {
  return `project.html?p=${encodeURIComponent(project.slug)}`;
}

// Draws a project's wide banner into a w x h context: its banner image
// (cover-cropped) when it has one, otherwise a template scene in the thumbnail's colors
function drawBanner(ctx, project, index, w, h, image = null) {
  ctx.clearRect(0, 0, w, h);
  if (image) {
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const sw = w / scale;
    const sh = h / scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
    return;
  }

  const hue = project.hue;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, `hsl(${hue + 30}, 85%, 62%)`);
  sky.addColorStop(1, `hsl(${hue}, 80%, 38%)`);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // A sun and two rows of hills, so every template reads as a "scene"
  ctx.fillStyle = `hsla(${hue + 60}, 95%, 80%, 0.9)`;
  ctx.beginPath();
  ctx.arc(w * (0.2 + (index % 3) * 0.3), h * 0.35, h * 0.16, 0, Math.PI * 2);
  ctx.fill();
  for (const [shade, base, bump] of [[`hsl(${hue + 180}, 55%, 45%)`, 0.7, 0.18], [`hsl(${hue + 200}, 60%, 28%)`, 0.85, 0.12]]) {
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 8) {
      ctx.lineTo(x, h * base - Math.sin(x / w * Math.PI * 3 + index) * h * bump);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  }
  // No title in the art: the banner's label strip already shows it, and the art
  // gets cropped to fit slots of different shapes
}

// Draws a project's thumbnail into a square 2D context: its image (cover-cropped)
// when it has one and it has loaded, otherwise a generated template
function drawThumbnail(ctx, project, index, size, image = null) {
  ctx.clearRect(0, 0, size, size);
  if (image) {
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return;
  }

  // Template: a saturated gradient, one of four simple patterns, and the number
  const h = project.hue;
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, `hsl(${h}, 80%, 58%)`);
  gradient.addColorStop(1, `hsl(${h + 45}, 85%, 32%)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = `hsla(${h + 180}, 85%, 70%, 0.85)`;
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = size / 14;
  const c = size / 2;
  switch (index % 4) {
    case 0: // rings
      for (let r = size * 0.12; r < size * 0.7; r += size * 0.16) {
        ctx.beginPath();
        ctx.arc(c, c, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case 1: // stripes
      for (let x = -size; x < size * 2; x += size / 4) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + size, size);
        ctx.stroke();
      }
      break;
    case 2: // dots
      for (let y = size / 8; y < size; y += size / 4) {
        for (let x = size / 8; x < size; x += size / 4) {
          ctx.beginPath();
          ctx.arc(x, y, size / 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    default: // mountain
      ctx.beginPath();
      ctx.moveTo(0, size);
      ctx.lineTo(size * 0.35, size * 0.35);
      ctx.lineTo(size * 0.6, size * 0.65);
      ctx.lineTo(size * 0.78, size * 0.45);
      ctx.lineTo(size, size);
      ctx.fill();
  }

  ctx.font = `${Math.round(size * 0.375)}px Silkscreen, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = project.title.replace(/\D+/g, '') || project.title.slice(0, 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillText(label, c + size / 32, c + size / 32);
  ctx.fillStyle = '#fff';
  ctx.fillText(label, c, c);
}
