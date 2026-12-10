// ===== YOUR WORK =====
// Every project shown in the Work section (index.html#work) and its project page
// (project.html?p=<slug>). To add one, copy the template at the end of the list.

// Tags a project can have (shown on its cards and page).
const TAGS = ['web', 'school', 'game', 'art', 'physical'];

// The three main projects, shown as big cards at the top of Work, in this order.
// Every other project is under "More projects" and in the honeycomb, in the
// order of the list below.
const FEATURED = ['catalog-wizard', 'macro-maker', 'maigic-8ball'];

// Fields a project can have:
//   card      its picture on the Work cards: { src, alt } (a real screenshot, shown as-is)
//   blurb     one or two sentences under its title on the Work cards
//   image     square pixel-art icon for the Explore more honeycomb
//   summary   two or three short lines at the top of its page: problem, what I made, outcome
//   facts     the bar under the title: [label, value] pairs (Role, Tools, Timeline, Type)
//   links     buttons on its page: { label, href, glisten } (glisten: true = burnt-orange shine)
//   sections  the page itself, in order: picture, then label and caption. Each is
//             { label, alt, text } plus one of:
//               src: 'shot.jpg'                    a picture (click opens it large;
//                                                  href: makes the click open a link instead)
//               video: 'clip.mp4', poster: 'still.jpg'  an MP4 (start / end in seconds play part)
//               youtube: '<video id>', poster      a YouTube video, loaded on click
//               embed: 'https://...'               any other embed (Miro...), loaded on click
//             Captions are 1 to 3 sentences.
//   note      small print at the end of its page (credits, AI use, sources)
const PROJECTS = [
  {
    slug: 'maigic-8ball',
    title: 'MAIgic 8-Ball',
    year: 2026,
    tags: ['web', 'school', 'game'],
    image: 'work/maigic-8ball/icon.png',
    card: { src: 'work/maigic-8ball/card.jpg', alt: 'The MAIgic 8-Ball on the big screen answering "Outlook not so good", with me holding my phone in the webcam corner.' },
    blurb: 'A Magic 8-Ball disguised as an all-knowing AI. Ask your phone a question out loud, shake it, and the ball on the big screen rolls until an answer floats up.',
    summary: 'People trust chatbots with real decisions, but a chatbot knows about as much about your life as a Magic 8-Ball. MAIgic 8-Ball makes the point by dressing a plain 8-Ball up as an AI: scan the QR code, ask out loud, shake your phone, and one of the twenty classic answers floats up on the big screen.',
    facts: [
      ['Role', 'Solo build: research, design, code'],
      ['Tools', 'p5.js, PeerJS, Web Speech API, phone motion sensors'],
      ['Timeline', '2026'],
      ['Type', 'Individual research, AET @ UT'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/Maigic-8ball/', glisten: true },
      { label: 'source', href: 'https://github.com/OzzieLask/Maigic-8ball' },
      { label: 'group 1', href: 'https://canva.link/k4ml2vjqeg3bwam' },
      { label: 'individual research', href: 'https://canva.link/6x64z59wt3d72zi' },
      { label: 'group 2', href: 'https://canva.link/d9lgklqirg8igtl' },
    ],
    sections: [
      {
        label: 'Play',
        video: 'assets/2026-10-04%2018-42-24.mp4',
        start: 67,
        poster: 'work/maigic-8ball/card.jpg',
        alt: 'A recording of the MAIgic 8-Ball: a question is asked out loud, the phone is shaken, and an answer rises in the ball.',
        text: 'Your phone is the ball in your hand. Scan the QR code, ask out loud, shake, and the ball on the big screen rolls until one of twenty answers rises.',
      },
      {
        label: 'My role',
        src: 'work/maigic-8ball/banner.png',
        alt: 'The MAIgic 8-Ball banner: the ball answering NO, a phone shaking beside it, and "Is AI always right? It\'s just an 8-Ball."',
        text: 'I researched, designed and coded the 8-Ball on my own; the group decks were class presentations around it. I set the look too: 1-bit pixel art that walks through the ages of tech it comments on, from the toy to the early Macintosh to "AI".',
      },
      {
        label: 'Research',
        src: 'work/maigic-8ball/slide-project.jpg',
        alt: 'The project pitch slide.',
        text: 'A literature review grounded the idea: practitioners reviewing 137 LLM counseling sessions found chatbots validating unhealthy thoughts and missing context (Iftikhar et al., AIES 2025). A review of how AI products present themselves shaped the all-knowing disguise. The pitch planned a real LLM; the final keeps a plain 8-Ball behind it.',
      },
      {
        label: 'Skills & tech',
        src: 'work/maigic-8ball/app-qr.png',
        alt: 'The pixel-art 8-Ball on the big screen, its window opened wide to show a QR code.',
        text: 'In p5.js the ball is ray-cast pixel by pixel every frame, so tilting your phone really turns it, shaded with halftone and Bayer dithering. Phones join peer-to-peer over PeerJS through the QR code in the ball\'s window, streaming gyroscope tilt and shake strength, while the Web Speech API hears the question. With no motion sensors (a laptop), a shake button takes over.',
      },
    ],
    note: 'AI is not a healthcare professional. If you or someone you know needs support now, call or text 988, or chat at 988lifeline.org.',
  },
  {
    slug: 'chess-moron',
    title: 'Chess Moron',
    year: 2026,
    tags: ['web', 'game'],
    image: 'work/chess-moron/icon.png',
    card: { src: 'work/chess-moron/site-home.png', alt: 'The Chess Moron home page.' },
    blurb: 'A hands-on starter guide for total beginners: every lesson pairs a short, jargon-free explanation with a real board you can play with.',
    summary: 'Chess is one of the most iconic games in history, and it is still gatekept. Chess Moron is a hands-on starter guide for total beginners, and the start of my experimenting with AI in programming, specifically Claude Code.',
    facts: [
      ['Role', 'Design, UX/UI, art direction, prompting'],
      ['Tools', 'Figma, Miro, Claude Code, HTML/CSS/JS'],
      ['Timeline', 'Beta since Sept 2026, in development'],
      ['Type', 'Passion project'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/ChessMoron', glisten: true },
      { label: 'source', href: 'https://github.com/OzzieLask/ChessMoron' },
    ],
    sections: [
      {
        label: 'Now',
        video: 'assets/Current.mp4',
        start: 0.5,
        end: 211,
        poster: 'work/chess-moron/poster-current.jpg',
        alt: 'A recording of the current Chess Moron site: the low-poly home page, lessons, openings, history and legends.',
        text: 'The current version: six piece lessons, five opening principles, a history timeline, and flip cards for the legends of the game.',
      },
      {
        label: 'Lessons',
        src: 'work/chess-moron/site-knight.png',
        alt: 'A knight lesson: the knight boxed in by its own pawns, with its 8 possible moves highlighted.',
        text: 'Every lesson pairs a short, jargon-free explanation with a real board. Here the knight, boxed in by its own pawns, still has 8 places to go.',
      },
      {
        label: 'Play',
        src: 'work/chess-moron/site-toybox.png',
        alt: 'The About page with a Game Boy toy box full of chess pieces.',
        text: 'The About page\'s Game Boy toy box: grab a piece and throw it.',
      },
      {
        label: 'Process',
        embed: 'https://miro.com/app/live-embed/uXjVHi5ZtlM=/?embedMode=view_only_without_ui&moveToViewport=-32596,-1366,71656,37235&embedId=106255917669',
        alt: 'The Miro board where Chess Moron was planned.',
        text: 'Planned in Miro and designed in Figma, including the low-poly piece style, then built with Claude Code. I set the direction and rules, and practiced guiding the AI by prompting rather than writing the code.',
      },
      {
        label: 'Version 1',
        video: 'assets/Ver1.mp4',
        start: 0.5,
        end: 211,
        poster: 'work/chess-moron/poster-v1.jpg',
        alt: 'A recording of Version 1 of Chess Moron, the September 2026 beta.',
        text: 'The September 2026 beta. Since then the toy box became a Game Boy with real buttons, and the home page was rebuilt from the original cover art.',
      },
      {
        label: 'Next',
        src: 'work/chess-moron/site-home.png',
        alt: 'The rebuilt Chess Moron home page with low-poly chess pieces.',
        text: 'The rebuilt home page. Next: de-AI the writing and design (the "AI tells" I learned to spot), an accessibility test, and user tests on whether it actually helps people learn.',
      },
    ],
  },
  {
    slug: 'catalog-wizard',
    title: 'CatalogWizard',
    year: 2026,
    tags: ['web', 'school'],
    image: 'work/catalog-wizard/icon.png',
    card: { src: 'work/catalog-wizard/finished.jpg', alt: 'CatalogWizard: a storybook scene with mountains, a river and a wizard\'s tower, and a parchment search bar showing Austin Public Library results for The Poisonwood Bible.' },
    blurb: 'A case study reimagining the Austin Public Library catalog for kids: a storybook world with a magic search bar, built on real library results.',
    summary: 'Kids find the Austin Public Library catalog boring and hard to use. I designed and built CatalogWizard, a storybook world with a magic search bar that returns real library results.',
    facts: [
      ['Role', 'Solo: research, UX, art, code'],
      ['Tools', 'Figma, JavaScript, p5.js, node.js'],
      ['Timeline', '2026'],
      ['Type', 'UX case study'],
    ],
    links: [
      { label: 'case study', href: 'https://utstudent.my.canva.site/austin-public-library', glisten: true },
    ],
    sections: [
      {
        label: 'Result',
        video: 'work/catalog-wizard/demo.mp4',
        poster: 'work/catalog-wizard/finished.jpg',
        alt: 'A screen recording of CatalogWizard: typing a search, the page-flip loading, and browsing results.',
        text: 'Finished Product: search the real Austin Public Library catalog from inside a storybook scene.',
      },
      {
        label: 'Research',
        src: 'work/catalog-wizard/results.jpg',
        alt: 'A search for Mary Shelley: parchment result cards with author, format, availability, call number and place-hold links, beside the wizard\'s tower.',
        text: 'Research (Chen Gu et al., HCII 2025) found kids expect a lively, cute interface with an energetic soundtrack. I designed for Dillion, 9, who loves soccer and Roblox but not reading.',
      },
      {
        label: 'Design',
        src: 'work/catalog-wizard/flow.jpg',
        alt: 'The experience flow from opening the program to a book\'s details, beside the palette inspiration.',
        text: 'The experience flow runs from a typing animation and page-flip loading to filtered results and book details. Soft greens and teals with the Garamond typeface.',
      },
      {
        label: 'Build',
        src: 'work/catalog-wizard/process.jpg',
        alt: 'Four stages: the working search, the hand-drawn assets, the combined scene, and the parchment UI.',
        text: 'The working search came first: node.js pulls results from the library\'s own index. Then hand-drawn assets, the combined scene, the parchment UI, and finally sound and music.',
      },
    ],
    note: 'Because it runs on node.js, it can\'t be a public website without losing its search; it is meant to be installed on library hardware.',
  },
  {
    slug: 'singing-socks',
    title: 'Singing Socks',
    year: 2026,
    tags: ['web', 'school', 'game', 'physical'],
    image: 'work/singing-socks/icon.png',
    card: { src: 'work/singing-socks/card.jpg', alt: 'The Singing Socks theatre: two sock puppets on a stage with red curtains, and Opera, Improv and Karaoke buttons.' },
    blurb: 'A webcam puppet theatre where your hand is the puppet: pinch your thumb and index finger, and the sock puppets sing.',
    summary: 'My first experiment with the ML5.js machine-learning library: a webcam puppet theatre where your hand is the puppet. Pinch your thumb and index finger and the sock puppets sing, with your hand movement changing the pitch. Hand tracking can be unreliable on some webcams.',
    facts: [
      ['Role', 'Solo: interaction, design, code'],
      ['Tools', 'ML5.js, p5.js, Figma'],
      ['Timeline', '2026'],
      ['Type', 'School project'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/SingingSocks/', glisten: true },
      { label: 'watch video', href: 'https://www.youtube.com/watch?v=QbEDMKsEuDA' },
      { label: 'figma demo', href: 'https://www.figma.com/design/CX03OmpUotKiMxnwr6k1UB/SockPuppet?node-id=0-1&t=bJhKSAJxR9l3OHKZ-1' },
    ],
    sections: [
      {
        label: 'Result',
        youtube: 'QbEDMKsEuDA',
        poster: 'work/singing-socks/card.jpg',
        alt: 'A video of the Singing Socks being played.',
        text: 'The finished theatre, with Opera, Improv and Karaoke modes.',
      },
      {
        label: 'Interaction',
        src: 'work/singing-socks/slide-interaction.jpg',
        alt: 'A slide showing a hand with the thumb-to-index distance tracked by ML5.js.',
        text: 'ML5.js tracks the distance between your thumb and index finger. It is exactly how you work a real sock puppet: open your hand and the mouth opens.',
      },
      {
        label: 'Affordance',
        src: 'work/singing-socks/slide-affordance.jpg',
        alt: 'A slide showing the open and closed hand icons that appear on screen.',
        text: 'When your hand is visible, open and closed hand icons appear. People try the motion right away and learn it with no instructions.',
      },
      {
        label: 'Process',
        src: 'work/singing-socks/slide-process.jpg',
        alt: 'A slide of four process stages, from finger tracking to the first stage.',
        text: 'From connecting each fingertip to the thumb, to finger distance swapping the puppet image, to working sound and the first stage.',
      },
      {
        label: 'Decision',
        src: 'work/singing-socks/slide-design.jpg',
        alt: 'A slide showing the finished theatre drawn with p5.js, beside notes on the design.',
        text: 'A realistic, photobashed theatre was the plan, but I couldn\'t find photos that matched, so I pivoted to p5.js\'s own drawing tools. That made the curtain-closing effect possible.',
      },
    ],
    note: 'The sock puppet images are not my own art; they were augmented with AI image generation. The interaction, theatre and code are mine.',
  },
  {
    slug: 'habits-that-make-me',
    title: 'Habits That Make Me',
    year: 2026,
    tags: ['web', 'school', 'art'],
    image: 'work/habits/icon.png',
    card: { src: 'work/habits/card.jpg', alt: 'Habits That Make Me: a glob of colored orbs, one per workout.' },
    blurb: 'A data narrative that turns my real workout log into a glob of colored orbs, one per workout.',
    summary: 'Progress in training isn\'t always visible, especially for goals that aren\'t numerical. Inspired by Atomic Habits, I turned my real workout log into a glob of colored orbs, one per workout, so commitment itself shows as progress.',
    facts: [
      ['Role', 'Solo: data, design, code'],
      ['Tools', 'p5.js, Google Sheets'],
      ['Timeline', '2026, archived'],
      ['Type', 'School project'],
    ],
    links: [],
    sections: [
      {
        label: 'Result',
        src: 'work/habits/card.jpg',
        alt: 'The all-time view: dozens of red, blue, green and yellow orbs gathered into one glob.',
        text: 'Every workout is an orb colored by type (push, pull, legs, cardio), pulled to the center like atoms in a molecule.',
      },
      {
        label: 'Data',
        src: 'work/habits/slide-concept.jpg',
        alt: 'A slide with the concept and the Google Sheet of workouts behind it.',
        text: 'Every data point was logged by me in a Google Sheet. Published as CSV and converted to JSON, the sheet works as a simple API.',
      },
      {
        label: 'Design',
        src: 'work/habits/slide-design.jpg',
        alt: 'A slide of design inspiration: atoms and molecules.',
        text: 'Atoms and molecules shaped the form; the clean red, blue, green and yellow of Google\'s UI fit data that lives in a Google Sheet.',
      },
      {
        label: 'Iteration',
        src: 'work/habits/slide-progression.jpg',
        alt: 'A slide of the progression from the first demo to the final version, with callouts for the pie chart, legend, inspector and all-time view.',
        text: 'From a first demo to brighter orbs that fade with age, an expandable pie chart, a legend, drag-to-inspect and an all-time view. The log no longer updates, so it shows a finished stretch of training.',
      },
    ],
  },
  {
    slug: 'da-gamas-journey',
    title: 'Da Gama\'s Journey',
    year: 2025,
    tags: ['web', 'school'],
    image: 'work/da-gama/icon.png',
    card: { src: 'work/da-gama/card.jpg', alt: 'Da Gama\'s Journey: a map of Africa with numbered points of interest along the route.' },
    blurb: 'An interactive history lesson: follow Vasco da Gama\'s voyage from Portugal around Africa to India, waypoint by waypoint.',
    summary: 'My first try at taking AET outside entertainment and art, into history. Follow Vasco da Gama\'s voyage from Portugal around Africa to India, waypoint by waypoint, then test what you learned in a quiz.',
    facts: [
      ['Role', 'Solo: research, design, code'],
      ['Tools', 'Figma, p5.js, JavaScript'],
      ['Timeline', 'Spring 2025'],
      ['Type', 'Class project, Exploring User Interaction'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/CircumNavAfrica/', glisten: true },
    ],
    sections: [
      {
        label: 'Result',
        src: 'work/da-gama/slide-wip2.jpg',
        alt: 'The start screen, "Get from Portugal to India", beside a map with numbered points of interest.',
        text: 'The start screen, and numbered points of interest that pulse and light up when hovered.',
      },
      {
        label: 'Prototype',
        src: 'work/da-gama/slide-figma.jpg',
        alt: 'The Figma demo: a route traced around Africa.',
        text: 'A Figma demo came first: trace the route around Africa with your cursor to trigger informative text.',
      },
      {
        label: 'Decision',
        src: 'work/da-gama/slide-animation.jpg',
        alt: 'A slide on animation: pulses, a drawing trail and fades.',
        text: 'Animation does the guiding: a pulse shows where to start, a drawing trail shows the story progressing, and fades avoid jarring cuts.',
      },
      {
        label: 'Look',
        src: 'work/da-gama/slide-color.jpg',
        alt: 'The faded-map palette of sage, copper, clay and camel, with Inter type samples.',
        text: 'An old, faded map in dry sage, faded copper, sandy clay and camel, kept minimal and legible with Inter.',
      },
      {
        label: 'Feedback',
        src: 'work/da-gama/slide-wip1.jpg',
        alt: 'Early hover experiments and the first map art.',
        text: 'Early hover experiments. Classmates asked for step-by-step progression and a knowledge test, which became waypoint-by-waypoint travel and the quiz. If I came back, I would rework both the graphics and the interaction.',
      },
    ],
    note: 'Sources: The Mariners\' Museum and Park, Encyclopaedia Britannica Kids, Sutori, and The Coding Train. AI was used in the coding process.',
  },
  {
    slug: 'false-papers',
    title: 'False Papers',
    year: 2026,
    tags: ['web', 'school', 'game'],
    image: 'work/false-papers/icon.png?v=2',
    card: { src: 'work/false-papers/story-map.jpg', alt: 'The False Papers story map, showing every branch, choice and ending.' },
    blurb: 'A choose-your-own-adventure made in Twine: as a train station ticket clerk, check travelers\' papers and decide who may pass.',
    summary: 'An educational story about the persecution of Jews in Nazi Germany, written for preteen and teen students. You play a train station ticket clerk checking travelers\' papers, until you discover what your job really is.',
    facts: [
      ['Role', 'Solo: writing, narrative design'],
      ['Tools', 'Twine'],
      ['Timeline', '2026'],
      ['Type', 'School project'],
    ],
    links: [
      { label: 'play it', href: 'https://ozsea.itch.io/false-papers', glisten: true },
    ],
    sections: [
      {
        label: 'Choices',
        src: 'work/false-papers/story-map.jpg',
        alt: 'The Twine story map: every passage and branch, from "Running late for work" to three endings.',
        text: 'Every choice uncovers context, not just plot. Conform and learn nothing, or dig for the truth: help people and be caught, or keep following orders and be promoted.',
      },
    ],
  },
  {
    slug: 'fall-deep',
    title: 'Fall Deep',
    year: 2025,
    tags: ['school', 'game'],
    image: 'work/fall-deep/icon.png',
    card: { src: 'work/fall-deep/card.jpg', alt: 'Fall Deep in Roblox: a dark hospital room with the line "No... What\'s going on? Hello? Is anyone there?"' },
    blurb: 'An exploratory group project: a Roblox empathy game that puts you in the place of a child waking up from anesthesia.',
    summary: 'A Roblox empathy game where you play a child waking up from anesthesia, made for guardians, nurses and medical students. Our team struggled and the demo reaches only part of the plan, but I stepped up to lead, and it showed me Roblox as a serious medium.',
    facts: [
      ['Role', 'Programming, research, team lead'],
      ['Tools', 'Roblox Studio'],
      ['Timeline', '2025'],
      ['Type', 'Exploratory group project (team of four)'],
    ],
    links: [
      { label: 'watch gameplay', href: 'https://www.youtube.com/watch?v=UGXI-W_Cfq0' },
    ],
    sections: [
      {
        label: 'Demo',
        youtube: 'UGXI-W_Cfq0',
        poster: 'work/fall-deep/card.jpg',
        alt: 'A video of gameplay from the Fall Deep Roblox demo.',
        text: 'Gameplay from the Roblox demo: you wake up in a hospital that no longer feels real.',
      },
      {
        label: 'Plan',
        src: 'work/fall-deep/slide-flow.jpg',
        alt: 'The planned branching flow: straight to the operation, or explore the hospital first.',
        text: 'Players go straight to the operation or explore the hospital first, choosing comforting or scary objects that lead to a positive or negative recovery.',
      },
      {
        label: 'Teach',
        src: 'work/fall-deep/slide-demo2.jpg',
        alt: 'An in-game fact card, and the Fall Deep title art.',
        text: 'Each scene teaches a fact, like this in-game fact card. The idea started from a nurse on the See You Now podcast using a game to ease children\'s fear of surgery.',
      },
      {
        label: 'Takeaway',
        src: 'work/fall-deep/slide-demo.jpg',
        alt: 'Screenshots of the Roblox hospital beside the stylized look the team hoped to reach.',
        text: 'The hospital we built, and the stylized look we hoped to reach. What I took away: how to hold a team together when it isn\'t working, and how much a clear plan and early prototypes matter.',
      },
      {
        label: 'Team',
        src: 'work/fall-deep/slide-concept-art.jpg',
        alt: 'Concept art for the game\'s characters.',
        text: 'Character concept art. Credits: Ozzie (programming, research), Josiah (art, programming), Alana (art) and Ana (writing, research).',
      },
    ],
    note: 'AI was used in the programming process. Sources include KidsHealth, Medical Hub News, NeuroLaunch, Pediatric Surgery International, Education Alliance Finland, and Catharina Bøhler\'s TEDx talk.',
  },
  {
    slug: 'macro-maker',
    title: 'macRO Maker',
    year: 2026,
    tags: ['game'],
    image: 'work/macro-maker/icon.png',
    card: { src: 'assets/macRO.png', alt: 'macRO Maker\'s home screen of layout tiles and a layout\'s I to W remap pills, with design notes.' },
    blurb: 'A Roblox case study: a free Windows app that lets players move with any keys they choose, like IJKL for left-handed mouse users.',
    summary: 'Roblox hard-wires movement to WASD, shutting out one-handed, left-handed and reach-limited players. macRO Maker is a free Windows app that remaps any key from outside the game, with no modding and no setup inside Roblox.',
    facts: [
      ['Role', 'Solo: design, research, code'],
      ['Tools', 'Tauri, Rust, React'],
      ['Timeline', '2026, v0.1.0 released'],
      ['Type', 'Roblox case study'],
    ],
    links: [
      { label: 'download', href: 'https://github.com/OzzieLask/macRO-Maker/releases/latest', glisten: true },
      { label: 'read the Roblox case study', href: 'work/macro-maker/case-study.pdf' },
      { label: 'source', href: 'https://github.com/OzzieLask/macRO-Maker' },
    ],
    sections: [
      {
        label: 'Design',
        src: 'assets/macRO.png',
        alt: 'The app\'s dark home screen of layout tiles with the yellow RO logo, and a layout with I to W remap pills, a play timer and an on/off light, annotated.',
        text: 'Set up any remap just by pressing the keys, and save layouts as folders. A yellow light shows when it is on, F8 toggles it, and a play timer turns red after an hour.',
      },
      {
        label: 'Decision',
        src: 'work/macro-maker/flow.jpg',
        alt: 'A flowchart: you press I; if Roblox is focused and chat is closed, I is blocked and W is sent; otherwise the key passes through unchanged.',
        text: 'A key is swapped only while Roblox is focused and chat is closed, so typing in chat just works. A Rust core sends hardware scan codes, which is what Roblox actually reads.',
      },
      {
        label: 'Case study',
        src: 'work/macro-maker/doc-page1.jpg',
        href: 'work/macro-maker/case-study.pdf',
        alt: 'The first page of the macRO Maker Roblox case study: the overview and the problem.',
        text: 'The full case study covers the problem, how it works, and accessibility. Click to read the PDF.',
      },
    ],
    note: 'AI tools were used behind the scenes, most notably for programming and for the legibility of the case study.',
  },
  // ----- To add a project, copy this block above this line and fill it in -----
  // {
  //   slug: 'my-project',                  // its address: project.html?p=my-project
  //   title: 'My Project',
  //   year: 2026,
  //   tags: ['web'],                       // any of TAGS above
  //   image: 'work/my-project/icon.png',   // honeycomb icon
  //   card: { src: 'work/my-project/shot.jpg', alt: 'What the screenshot shows.' },
  //   blurb: 'One or two sentences for the card.',
  //   summary: 'The problem. What I made. The outcome.',
  //   facts: [['Role', 'Solo'], ['Tools', 'p5.js'], ['Timeline', '2026'], ['Type', 'School project']],
  //   links: [{ label: 'play it', href: 'https://...', glisten: true }],
  //   sections: [
  //     { label: 'Result', src: 'work/my-project/shot.jpg', alt: 'What it shows.', text: 'One to three sentences.' },
  //   ],
  //   note: 'Credits or AI use.',
  // },
].map((project) => ({
  summary: 'Placeholder: the problem, what you made, and the outcome.',
  facts: [],
  links: [],
  sections: [],
  ...project,
}));
// ===== END OF YOUR WORK =====

function projectHref(project) {
  return `project.html?p=${encodeURIComponent(project.slug)}`;
}
