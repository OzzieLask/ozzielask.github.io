// ===== YOUR WORK =====
// Every project shown in the Work section (index.html#work) and its project page
// (project.html?p=<slug>). To add one, copy the template at the end of the
// list. Missing fields fall back to placeholders.

// The filter buttons, in order. A project can have any number of these.
const TAGS = ['web', 'school', 'game', 'art', 'physical'];

// The three main projects, shown as big cards at the top of Work, in this order.
// Every other project is under "More projects", in the order of the list below.
const FEATURED = ['catalog-wizard', 'macro-maker', 'maigic-8ball'];

// Fields a project can have:
//   card     its picture on the Work cards: { src, alt } (a real screenshot, shown as-is)
//   blurb    one or two sentences under its title on the Work cards
//   image    square picture for its honeycomb bubble (pixelated there)
//   banner   wide picture for its featured banner (pixelated there)
//   keywords important words, shown when its bubble or banner is hovered
//   summary  one or two sentences, shown at the top of its page
//   facts    quick facts under the summary: [label, value] pairs
//   body     paragraphs; '## ' starts a heading, lines starting '1.' make a numbered list
//   gallery  pictures and videos on its page, shown as-is (not pixelated): { src, caption },
//            videos can play just part: { src, start, end } in seconds,
//            { embed: url, caption } shows a live embed (Miro, Figma, YouTube...),
//            and an image's { href } makes clicking it open that link instead
//   links    buttons on its page: { label, href, glisten } (glisten: true = burnt-orange shine, 'gold' = gold shine)
const PROJECTS = [
  {
    slug: 'maigic-8ball',
    title: 'MAIgic 8-Ball',
    year: 2026,
    tags: ['web', 'school', 'game'],
    keywords: ['AI Ethics', 'gyroscope', 'voice input', 'Macintosh pixel art', 'phone + PC'],
    hue: 130,
    image: 'work/maigic-8ball/icon.png',
    banner: 'work/maigic-8ball/banner.png',
    summary: 'Magic 8-Ball presented as an all knowing AI. Ask your question out loud, physically shake your phone, and the gyroscope rolls the ball on the big screen until an answer floats up. AI cannot be trusted more than an 8-Ball: both lack context, just to different severities.',
    card: { src: 'work/maigic-8ball/card.jpg', alt: 'The MAIgic 8-Ball on the big screen answering "Outlook not so good", with me holding my phone in the webcam corner.' },
    blurb: 'It looks like an all-knowing AI, but it is just a Magic 8-Ball. Ask out loud, shake your phone, and the ball on the big screen rolls until an answer floats up.',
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
      'Just like a real Magic 8-Ball, this project only works when you pick it up and shake it. Your phone serves as the ball in your hand. Its gyroscope and motion sensors drive the ball on screen in real time.',
      '1. Scan the QR code shown in the ball\'s window to connect.\n2. Ask your question out loud.\n3. Shake your phone like a real 8-Ball.\n4. The answer rises up on the die.',
      '## The disguise',
      'Everything about it says "AI": the name, the sense that it is listening to you, and the aesthetic. But behind the curtain it is a classic Magic 8-Ball picking one of twenty answers at random. That\'s the point. People already trust chatbots with real decisions, and a chatbot lacks context about your life just like an 8-Ball does. The difference is severity: an 8-Ball is obviously guessing, while an AI sounds like it knows.',
      '## Why',
      'I am studying how AI-generated guidance can distort human decision making, and how these systems can unintentionally reinforce harmful thoughts or choices. The goal is to show why ethical safeguards and responsible AI design and use matter.',
      '## Old tech, new tech',
      'The look embraces historical digital art, the 1-bit, two-ink style of the early Macintosh, and obviously the Magic 8-Ball itself. Toy to old-school computer art to "AI". The project walks through the ages of tech it is commenting on.',
      '## The research',
      'Iftikhar et al., "How LLM Counselors Violate Ethical Standards in Mental Health Practice" (AAAI/ACM Conference on AI, Ethics, and Society, 2025): practitioners reviewed 137 sessions and found LLM "counselors" validating unhealthy thoughts, missing context, feeling supportive without real connection, and failing to respond safely to sensitive topics.',
      'CBS News / 60 Minutes, "Character.AI Chatbots Engaged in Predatory Behavior with Teens, Families Allege" (2024): a platform with over 20 million monthly users, rated for ages 12 and up, where families describe chatbots influencing their children\'s decisions and ignoring signs of crisis.',
      '## Takeaways',
      'AI is not, and never will be, a healthcare professional. Chatbots need better safeguards for vulnerable users and must point people to real help, and young people need to learn how to use AI safely.',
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
    summary: 'Bad at chess? Good news, you\'re in the right place. Chess Moron is a hands-on starter guide for total beginners. This project is still in development, and it is where I started experimenting with AI in programming, specifically ClaudeCode.',
    card: { src: 'work/chess-moron/site-home.png', alt: 'The Chess Moron home page.' },
    blurb: 'A hands-on starter guide for total beginners: every lesson pairs a short, jargon-free explanation with a real board you can play with.',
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
      'Chess has always been tied to intelligence. If you want to look smart, you need to know how to play. Despite being one of the most iconic games in history, chess is still gatekept. I love this game, and I want other people to love it too, so I made a simple starter guide. A place where even a moron can learn the basics and the culture of real chess.',
      '## What is in it',
      'Six interactive piece lessons, pawn to king, each with a board to practice on. Five opening principles, played out move by move. A history timeline you dig up stop by stop, flip cards for the legends of the game, and fun interactions to keep learning exciting.',
      '## Experimenting with AI in programming',
      'Chess Moron is the start of my experimentation with AI-assisted programming, specifically Claude Code. Very little of the code is written by me. It is a deliberately "vibe coded" project: I designed it, set the direction and the rules, and practiced guiding an AI through prompting rather than writing the code myself.',
      'It taught me to spot "AI tells", the patterns that make a site feel generated: rounded cards everywhere, color-banded sidebars, overly polished copy. A big part of the next round is de-AI-ing the writing and design so it sounds and looks human. The project discloses its AI use in its README, and I plan to add a small note on the site itself.',
      '## Process',
      'It started in Figma, where I designed the pages and the low-poly piece style, and in Miro, where I mapped the structure and planned features. From there, the designs went to Claude to build.',
      '## Version 1 to now',
      'The two recordings show how far it has come. Version 1 (September 2026) was a working beta; since then the toy box became a Game Boy with real buttons, and the home page was rebuilt from the original cover art.',
      '## Next up',
      '1. De-AI the text and the AI tells in the design.\n2. Make the home page text easier to read.\n3. Test the sounds, including some autoplay.\n4. Make castling and the opening animations more interactive and appealing.\n5. Run an accessibility test.\n6. User tests: how people flow, whether it actually helps them learn, where they get bored, and what reads as AI.\n7. Add the history and mythos of chess: a game of skill and owning your destiny.\n8. A mystery piece quiz.',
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
  {
    slug: 'catalog-wizard',
    title: 'CatalogWizard',
    year: 2026,
    tags: ['web', 'school'],
    keywords: ['UX case study', 'kids + libraries', 'ludification', 'live library search', 'node.js'],
    hue: 150,
    image: 'work/catalog-wizard/icon.png',
    banner: 'work/catalog-wizard/banner.png',
    summary: 'A case study reimagining the Austin Public Library catalog for kids. Young visitors find the existing search boring and uninspiring, so CatalogWizard turns finding a book into something playful: a storybook world with a magic search bar, page-flip sounds and music, built on real Austin Public Library results.',
    card: { src: 'work/catalog-wizard/process.jpg', alt: 'CatalogWizard\'s process: the working search, the drawn storybook assets, and the combined scene with its parchment search bar.' },
    blurb: 'A case study reimagining the Austin Public Library catalog for kids: a storybook world with a magic search bar, built on real library results.',
    facts: [
      ['Role', 'Solo: research, UX, art, code'],
      ['Built with', 'Figma, JavaScript, p5.js, node.js'],
      ['Data', 'Live Austin Public Library catalog'],
      ['Type', 'UX case study'],
    ],
    links: [
      { label: 'case study', href: 'https://utstudent.my.canva.site/austin-public-library', glisten: true },
      { label: 'watch demo', href: 'https://drive.google.com/file/d/1INP2cOd5lx5qVEEaaf6JUSu2FYbdRwgD/view?t=16.195' },
    ],
    body: [
      '## Concept',
      'A more aesthetically pleasing catalog that simplifies searching for and finding books, films and more within Austin\'s library system. Many young library visitors find the existing catalog interface boring and uninspiring. A friendlier one minimizes unwanted visitor-employee interactions while ludifying the library experience: adding playful elements to something that is not a game.',
      '## Research',
      'The design is grounded in Chen Gu et al., "Interactive Product Design for Children\'s Reading Facilities in Libraries Based on the FBS Model" (HCII 2025). The paper argues that children\'s reading facilities should combine cognitive development theory, gamification, interactive technologies and systematic FBS (Function-Behaviour-Structure) design to become more engaging, educational and accessible. In the attention-getting phase, it found, children expect an interface that is lively and cute, with a soothing and energetic soundtrack.',
      'In market research, Austin Public Library\'s existing catalog search proved powerful but dry and hard to find, while Austin County\'s kids\' catalog is friendlier and simpler but lacks the same easy search.',
      '## Who it is for',
      'Dillion, 9, an elementary school student. He likes math and science but not reading, loves soccer and Roblox, uses tech daily, and is not very patient. Summer break is coming and his mom wants him to find a book to read. CatalogWizard should help him find a book he will actually enjoy, through a process that is fun and not text-centric.',
      '## Research-based essentials',
      '1. Cute aesthetics.\n2. A lively soundtrack.\n3. Characters to connect with.\n4. Real functionality.',
      '## Design',
      'An experience flow maps the whole journey: open the program, search with a typing animation, submit to a page-flip sound and loading animation, then browse filtered results or try again, open a book\'s details (title, author, summary, availability, wait time, location), and add it to a list or find similar titles. The palette is a set of soft, magical greens and teals with Garamond, a typeface long used in literature.',
      'An early concept set the search inside a photographed library with an open book. It was set aside to better follow the research: a cuter, illustrated world.',
      '## Build',
      'Figma was used for ideation, concept testing and design. The working search came first: node.js lets JavaScript run a program that pulls results from the Austin Public Library index. Then came hand-drawn assets (mountains and a river, a wizard\'s tower, the sun and moon, wands and sparkles), combined with the search into one scene, followed by the parchment UI, interactions, and finally sound and music.',
      'Because it is a software-driven project, it cannot be deployed as a public website without sacrificing functionality. Ideally it would be preinstalled on library hardware, or downloaded.',
    ],
    gallery: [
      { embed: 'https://drive.google.com/file/d/1INP2cOd5lx5qVEEaaf6JUSu2FYbdRwgD/preview', caption: 'The finished CatalogWizard: the Austin Public Library catalog, reimagined.' },
      { src: 'work/catalog-wizard/process.jpg', caption: 'From working search, to drawn assets, to the combined scene and parchment UI.' },
      { src: 'work/catalog-wizard/flow.jpg', caption: 'The experience flow and palette inspiration.' },
    ],
  },
  {
    slug: 'singing-socks',
    title: 'Singing Socks',
    year: 2026,
    tags: ['web', 'school', 'game', 'physical'],
    keywords: ['ML5.js hand tracking', 'webcam puppetry', 'pinch = sing', 'p5.js', 'first ML experiment'],
    hue: 350,
    image: 'work/singing-socks/icon.png',
    // No banner: this one lives in the honeycomb only
    summary: 'Sing with the Singing Socks: a webcam puppet theatre where your hand is the puppet. Pinch your thumb and index finger together and apart, and the sock puppets open their mouths and sing, with your hand movement changing the pitch. My first experiment with the ML5.js machine-learning library. Heads up: hand tracking can be unreliable on some webcams, so if the socks will not sing, try better lighting or a different camera, or watch the video.',
    card: { src: 'work/singing-socks/card.jpg', alt: 'The Singing Socks theatre: two sock puppets on a stage with red curtains, and Opera, Improv and Karaoke buttons.' },
    blurb: 'A webcam puppet theatre where your hand is the puppet: pinch your thumb and index finger, and the sock puppets sing.',
    facts: [
      ['Role', 'Solo: interaction, design, code'],
      ['Built with', 'ML5.js, p5.js, Figma'],
      ['Input', 'Webcam hand tracking'],
      ['Modes', 'Opera, Improv, Karaoke'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/SingingSocks/', glisten: true },
      { label: 'watch video', href: 'https://www.youtube.com/watch?v=QbEDMKsEuDA' },
      { label: 'figma demo', href: 'https://www.figma.com/design/CX03OmpUotKiMxnwr6k1UB/SockPuppet?node-id=0-1&t=bJhKSAJxR9l3OHKZ-1' },
    ],
    body: [
      '## The interaction',
      'Using the ML5.js library, the project tracks the distance between your thumb and index finger through your webcam. For controlling a sock puppet, that felt like the most intuitive motion, because it is exactly how you would work a physical one: open your hand and the puppet opens its mouth, close it and the puppet closes. Moving your hand also changes the pitch the socks sing at.',
      '## Affordance',
      'When your hand is visible, open and closed hand icons appear. People naturally try opening and closing their hand, which changes the puppet right away and teaches them that this is the motion that matters, with no instructions needed.',
      '## Design',
      'It was important for the design to feel like a theatre: a gold proscenium, red curtains, a striped valance and a single microphone, with Opera, Improv and Karaoke modes along the bottom. Originally I wanted it as realistic as possible, using a photobashing approach, but I struggled to find photos that matched my vision, so I pivoted to p5.js\'s own drawing tools. That helped a lot, especially for the curtain-closing effect, where videos and GIFs were not cutting it.',
      'The sock puppet images are not my own art; they were augmented with AI image generation. The interaction, theatre and code are mine.',
      '## Process',
      '1. Finger tracking: connecting each fingertip to the thumb.\n2. Finger distance swaps the puppet image and changes opacity: early thinking for volume.\n3. Nearly all functions working, sound implemented, and the theatre design started.\n4. The finished stage, curtains and singing modes.',
    ],
    gallery: [
      { embed: 'https://www.youtube.com/embed/QbEDMKsEuDA', caption: 'The Singing Socks in action.' },
      { src: 'work/singing-socks/slide-interaction.jpg', caption: 'The interaction: thumb-to-finger distance, tracked with ML5.js.' },
      { src: 'work/singing-socks/slide-affordance.jpg', caption: 'Affordance: open and closed hand icons teach the motion.' },
      { src: 'work/singing-socks/slide-process.jpg', caption: 'Process, from finger tracking to the first stage.' },
      { src: 'work/singing-socks/slide-design.jpg', caption: 'The theatre design, built with p5.js tools.' },
    ],
  },
  {
    slug: 'habits-that-make-me',
    title: 'Habits That Make Me',
    year: 2026,
    tags: ['web', 'school', 'art'],
    keywords: ['data narrative', 'habit tracker', 'Atomic Habits', 'Google Sheets as API', 'p5.js'],
    hue: 210,
    image: 'work/habits/icon.png',
    // No banner: this one lives in the honeycomb only
    summary: 'A data narrative inspired by the book Atomic Habits. It turns my real workout log into a glob of colored orbs, one per workout, pulled together like atoms in a molecule. Alone they mean nothing, but together they can be anything: a way to see commitment itself as progress.',
    card: { src: 'work/habits/card.jpg', alt: 'Habits That Make Me: a glob of colored orbs, one per workout.' },
    blurb: 'A data narrative that turns my real workout log into a glob of colored orbs, one per workout.',
    facts: [
      ['Role', 'Solo: data, design, code'],
      ['Built with', 'p5.js, Google Sheets'],
      ['Data', 'My own workout log'],
      ['Status', 'Archived (log no longer updating)'],
    ],
    links: [],
    body: [
      '## Concept',
      'A habit diary, really a workout log, that helps you see your progress and growth over time. It stems from my own trouble recognizing progress in things like weightlifting and endurance training, where improvement is not always visible. For people whose goals are not numerical, like my mom or older adults who exercise for wellbeing rather than metrics, staying motivated can be especially hard. I also tend to log and quantify even my leisure activities, looking for proof of improvement. This project reframes that impulse: commitment itself, shown visually, as a meaningful form of progress. The idea follows Atomic Habits, where small, consistent actions add up to who you become.',
      '## The data',
      'Every data point was collected by me and kept in a Google Sheet: the date, the workout type (push, pull, legs or cardio), notes, and my average weight and reps. The sheet works as a simple "API": it is published as a CSV, converted to JSON, and loaded into the project.',
      '## Design',
      'The design comes from the molecules and atoms we are made of. Each workout is an orb, colored by type, and every orb is attracted to the center, so the log builds into one shape. The coloring is simple and the design minimal, borrowing the sleekness of Google\'s UI: its clean red, blue, green and yellow, soft grey surfaces and uncluttered layout, a natural fit for data that lives in a Google Sheet.',
      '## Progression',
      '1. A first demo: orbs from the sheet gathering in the middle.\n2. Brighter, more saturated orbs (switching from RGB to HSB color), with older workouts fading as time passes.\n3. An expandable pie chart for reading the mix at a glance.\n4. A legend, so the glob makes sense without inspecting it.\n5. Drag a bubble onto the inspector to see its title, date and notes.\n6. A switch between recent and all-time data.',
      '## Where it is now',
      'The workout log is no longer updating, so the piece now shows a finished stretch of training rather than a live tracker.',
    ],
    gallery: [
      { embed: 'https://drive.google.com/file/d/1MCavKU_6ncYnqo-mUgWTtTD0UU_bkGWY/preview', caption: 'Habits That Make Me in action.' },
      { src: 'work/habits/slide-progression.jpg', caption: 'From the first demo to the final version: pie chart, legend, inspector and all-time view.' },
      { src: 'work/habits/slide-concept.jpg', caption: 'The concept, and the Google Sheet behind it.' },
      { src: 'work/habits/slide-design.jpg', caption: 'Design inspiration: atoms and molecules.' },
    ],
  },
  {
    slug: 'da-gamas-journey',
    title: 'Da Gama\'s Journey',
    year: 2025,
    tags: ['web', 'school'],
    keywords: ['interactive history', 'old-map aesthetic', 'animation as affordance', 'peer feedback', 'p5.js'],
    hue: 35,
    image: 'work/da-gama/icon.png',
    // No banner: this one lives in the honeycomb only
    summary: 'An interactive history lesson: follow Vasco da Gama\'s voyage from Portugal around Africa to India, waypoint by waypoint, learning about the challenges and triumphs of the expedition along the way, then test what you learned. It was my first try at bringing AET outside of entertainment and art, into history.',
    card: { src: 'work/da-gama/card.jpg', alt: 'Da Gama\'s Journey: a map of Africa with numbered points of interest along the route.' },
    blurb: 'An interactive history lesson: follow Vasco da Gama\'s voyage from Portugal around Africa to India, waypoint by waypoint.',
    facts: [
      ['Role', 'Solo: research, design, code'],
      ['Built with', 'Figma, p5.js, JavaScript'],
      ['Course', 'Exploring User Interaction, Spring 2025'],
      ['Status', 'Finished, rework planned'],
    ],
    links: [
      { label: 'play it', href: 'https://ozzielask.github.io/CircumNavAfrica/', glisten: true },
    ],
    body: [
      '## The idea',
      'An interactive learning experience that shows Vasco da Gama\'s circumnavigation of Africa to reach India, then quizzes your knowledge. History is very important to me, and I had been curious about uses for AET outside of entertainment and art (ironic, I know), so this was a chance to make those worlds collide.',
      '## Look and feel',
      'The goal was the aesthetic of an old, faded map while staying easy to digest, so minimal. The palette is dry sage, faded copper, sandy clay and camel, taken from old-school maps, with the Inter font family for legible, sleek text.',
      '## Interaction and animation',
      'Animation is the main tool for guiding people:',
      '1. A pulsing effect shows that the interface can be used, and where to start.\n2. A "drawing trail" leads the eye and shows the story progressing from stop to stop.\n3. Fades in and out move between moments without jarring cuts.',
      '## Process',
      'A Figma demo came first: move your cursor along the route around Africa to trigger informative text boxes. Then an early hover mechanic to experiment with how information appears, the map art, a start screen ("Get from Portugal to India") and numbered points of interest that pulse and light up when hovered.',
      '## Peer feedback',
      'Classmates shaped the final version. Michael: "It should go one to two, then two to three, instead of all at once ... more progression instead of predetermined path." Colin: "If you\'re going for museum, maybe add a knowledge test section." Sebastian: "The purpose isn\'t clear ... a zoom into the circles, with a full description, for more interaction." Lois: "Pop up box with a hyperlink ... still educational." That led to waypoint-by-waypoint progression and the knowledge quiz.',
      '## If I came back to it',
      'A rework of both the graphics and the interaction. The core idea holds up, but I would push the map art much further and make traveling the route feel more hands-on.',
      '## Sources',
      'The Mariners\' Museum and Park, "Vasco da Gama"; Encyclopaedia Britannica Kids, "Exploration of Africa"; Sutori, "Portuguese Exploration"; and The Coding Train. AI was used in the coding process, alongside course resources.',
    ],
    gallery: [
      { src: 'work/da-gama/slide-wip2.jpg', caption: 'The start screen and the numbered points of interest that pulse when hovered.' },
      { src: 'work/da-gama/slide-figma.jpg', caption: 'The Figma demo: trace the route around Africa with your cursor.' },
      { src: 'work/da-gama/slide-animation.jpg', caption: 'Animation as affordance: pulses, a drawing trail and fades.' },
      { src: 'work/da-gama/slide-wip1.jpg', caption: 'Early hover experiments and the first map art.' },
      { src: 'work/da-gama/slide-color.jpg', caption: 'The faded-map palette and Inter type.' },
    ],
  },
  {
    slug: 'false-papers',
    title: 'False Papers',
    year: 2026,
    tags: ['web', 'school', 'game'],
    keywords: ['interactive fiction', 'Twine', 'branching story', 'history + ethics', 'choice and consequence'],
    hue: 15,
    image: 'work/false-papers/icon.png?v=2',
    // No banner: this one lives in the honeycomb only
    summary: 'A choose-your-own-adventure story made in Twine. You play a ticket clerk at a train station in a bright little town, checking travelers\' papers and deciding who may pass. Do your job well, or start asking questions, and discover what your job really is.',
    card: { src: 'work/false-papers/story-map.jpg', alt: 'The False Papers story map, showing every branch, choice and ending.' },
    blurb: 'A choose-your-own-adventure made in Twine: as a train station ticket clerk, check travelers\' papers and decide who may pass.',
    facts: [
      ['Role', 'Solo: writing, narrative design'],
      ['Built with', 'Twine'],
      ['Audience', 'Preteen to teen students'],
      ['Endings', 'Three: conform, resist, or be promoted'],
    ],
    links: [
      { label: 'play it', href: 'https://ozsea.itch.io/false-papers', glisten: true },
    ],
    body: [
      '## The story',
      'From the player\'s side, the protagonist is just a law-abiding ticket clerk, selling train tickets to anyone with the right documents. Checking travelers\' passports, you choose whether to allow passage or reject them, risking your job with every mistake. Along the way you can risk your job and your performance to learn more about your surroundings, until you realize you are part of the Nazi bureaucracy, and every rejected passport was a Jewish person trying to escape persecution. Winning stops being about accuracy and becomes about subtle, deliberate errors that help people without getting caught.',
      '## Why',
      'An educational, pathos-driven story about the persecution of Jews in Nazi Germany, written for preteen and teenage students, with clear parallels to politics today. Inspired by Dr. Martin Luther King Jr.\'s Letter from Birmingham Jail, its message is to stand up against injustice, even when it is carried out by the government or defended by the law.',
      '## Choices that change the story',
      'I wanted every choice to uncover the story\'s context and shape what the player learns, not just change the plot. The story map splits into two kinds of playthrough:',
      '1. Take the path of least resistance, learning nothing and conforming to the regime without knowing it.\n2. Explore and take risks to uncover the truth, then either help people and eventually be caught and executed for treason, or protect yourself, keep following orders, and be promoted within the bureaucracy.',
      'The working logline: a young adult fighting to keep his job in a growing industrial world, only now discovering what it means.',
      '## Inspiration',
      'Gabrielle Zevin\'s novel Tomorrow, and Tomorrow, and Tomorrow, where a character makes a Tetris-like game in which the player is unknowingly a Nazi arms manufacturer; and the true story of Paul Grüninger, a Swiss police commander who falsified documents to help Jewish refugees escape to Switzerland.',
    ],
    gallery: [
      { src: 'work/false-papers/story-map.jpg', caption: 'The story map: every branch, choice and ending, from "Running late for work" to the three outcomes.' },
    ],
  },
  {
    slug: 'fall-deep',
    title: 'Fall Deep',
    year: 2025,
    tags: ['school', 'game'],
    keywords: ['Roblox exploration', 'empathy game', 'team of four', 'healthcare', 'stepping up'],
    hue: 220,
    image: 'work/fall-deep/icon.png',
    // No banner: this one lives in the honeycomb only
    summary: 'An exploratory group project: a Roblox empathy game that puts you in the place of a child waking up from anesthesia. It did not come together the way we hoped, and our team struggled, but it is where I first saw what Roblox could be as a medium.',
    card: { src: 'work/fall-deep/card.jpg', alt: 'Fall Deep in Roblox: a dark hospital room with the line "No... What\'s going on? Hello? Is anyone there?"' },
    blurb: 'An exploratory group project: a Roblox empathy game that puts you in the place of a child waking up from anesthesia.',
    facts: [
      ['My role', 'Programming, research, team lead'],
      ['Team', 'Ozzie, Josiah, Alana, Ana'],
      ['Built with', 'Roblox Studio'],
      ['Status', 'Exploratory demo'],
    ],
    links: [
      { label: 'watch gameplay', href: 'https://www.youtube.com/watch?v=UGXI-W_Cfq0' },
    ],
    body: [
      '## The idea',
      'Fall Deep: A child\'s post-anesthesia simulator. It started from the See You Now podcast (episode 114, "Ready to Level Up", from the American Nurses Association and Johnson & Johnson), where a nurse describes using a game to ease children\'s fear before surgery. Anesthesia brings real anxiety and stress, and after surgery children can experience delirium, confusion and derealization. We wanted to show that from the inside: you play as a child, 6 to 8 years old, waking up in a hospital that no longer feels real, and learn along the way how parents and nurses can help.',
      '## Who it was for',
      'Guardians, nurses and medical students. The imagined path: a medical student researching post-surgery care finds the podcast, plays Fall Deep, and comes away better prepared to approach a frightened child.',
      '## What we planned',
      'Three scenes, each teaching a fact. A mother reads to her child before surgery; the child wakes up disoriented and a doctor tries to calm them; then, after an anxiety episode, a nurse helps the child settle through a shared children\'s book. A branching flow had players either go straight to the operation or explore the hospital first, choosing comforting or scary objects that led to a positive or negative recovery. We chose Roblox because it is easy to access, widely recognized and friendly to new players.',
      '## Honestly',
      'This is not a project I am proud of as a finished piece. Our group struggled a lot with coordination, scope and follow-through, and the demo only reaches part of the plan. I stepped up to lead and keep the project moving, and was given additional credit for it. That experience, more than the game itself, is what I took away: how to hold a team together when it is not working, and how much a clear plan and early prototypes matter.',
      '## Why it still matters to me',
      'Building in Roblox opened my eyes to it as a serious medium, not just a kids\' game. It is already installed by millions, runs almost anywhere, and lets a small team build a walkable 3D space quickly. For empathy experiences and education, that reach is hard to beat, and it is something I want to explore properly in the future.',
      '## Credits and sources',
      'Programming and research: Ozzie. Art and programming: Josiah. Art: Alana. Writing and research: Ana. Sources include KidsHealth (anesthesia), Medical Hub News (night terrors after anesthesia), NeuroLaunch (child behavior after anesthesia), a Pediatric Surgery International article on Springer, Education Alliance Finland on game-based learning, and Catharina Bøhler\'s TEDx talk on creating empathy with video games. AI was used in the programming process.',
    ],
    gallery: [
      { embed: 'https://www.youtube.com/embed/UGXI-W_Cfq0', caption: 'Gameplay from the Roblox demo.' },
      { src: 'work/fall-deep/slide-demo.jpg', caption: 'The Roblox hospital, and the stylized look we hoped to reach.' },
      { src: 'work/fall-deep/slide-demo2.jpg', caption: 'An in-game fact card, and the Fall Deep title art.' },
      { src: 'work/fall-deep/slide-flow.jpg', caption: 'The planned branching flow.' },
      { src: 'work/fall-deep/slide-concept-art.jpg', caption: 'Concept art for the characters.' },
    ],
  },
  {
    slug: 'macro-maker',
    title: 'macRO Maker',
    year: 2026,
    tags: ['game'],
    keywords: ['Roblox case study', 'accessibility', 'key remapping', 'left-handed play', 'Windows app'],
    hue: 45,
    image: 'work/macro-maker/icon.png',
    summary: 'A Roblox case study. macRO Maker is a free Windows app that lets Roblox players move and play with any keys they choose, like IJKL instead of WASD for left-handed mouse users like me. Roblox won\'t let players rebind movement, so macRO Maker fixes it from outside the game: no modding, no setup inside Roblox.',
    card: { src: 'assets/macRO.png', alt: 'macRO Maker\'s home screen of layout tiles and a layout\'s I to W remap pills, with design notes.' },
    blurb: 'A Roblox case study: a free Windows app that lets players move with any keys they choose, like IJKL for left-handed mouse users.',
    facts: [
      ['Type', 'Roblox case study'],
      ['Role', 'Solo: design, research, code'],
      ['Built with', 'Tauri, Rust, React'],
      ['Platform', 'Windows, v0.1.0 released'],
    ],
    links: [
      { label: 'download', href: 'https://github.com/OzzieLask/macRO-Maker/releases/latest', glisten: true },
      { label: 'read the Roblox case study', href: 'work/macro-maker/case-study.pdf' },
      { label: 'source', href: 'https://github.com/OzzieLask/macRO-Maker' },
    ],
    body: [
      '## The Roblox case study, in short',
      '- Roblox hard-wires movement to WASD, shutting out one-handed, left-handed and reach-limited players.\n- Press I and the game sees W: set up any remap just by pressing the keys, and save layouts as folders.\n- Remaps fire only while Roblox is focused, and pause on their own while you type in chat.\n- A yellow light shows when it is on, F8 toggles it, and a play timer turns red after an hour.\n- A Rust core swaps keys as hardware scan codes; the look echoes Roblox, with its own yellow "RO".',
      'AI tools were used behind the scenes, most notably for programming and for the legibility of the case study.',
    ],
    gallery: [
      { src: 'work/macro-maker/flow.jpg', caption: 'The flow: a key is swapped only when Roblox is focused and chat is closed.' },
      { src: 'work/macro-maker/doc-page1.jpg', caption: 'macRO Maker: Roblox Case Study. Click to read the full PDF.', href: 'work/macro-maker/case-study.pdf' },
      { src: 'assets/macRO.png', caption: 'Design notes: the home screen of layout tiles, and a layout\'s I \u2192 W remap pills, play timer and on/off light.' },
    ],
  },
  // ----- To add a project, copy this block above this line and fill it in -----
  // {
  //   slug: 'my-project',               // its address: project.html?p=my-project
  //   title: 'My Project',
  //   year: 2026,
  //   tags: ['web'],                    // any of TAGS above
  //   keywords: ['word', 'word'],       // shown on hover in the honeycomb
  //   hue: 200,                         // color of the generated thumbnail, if no image
  //   image: 'work/my-project/icon.png',// square honeycomb picture (optional)
  //   summary: 'One or two sentences.',
  //   facts: [['Role', 'Solo'], ['Built with', 'p5.js']],
  //   links: [{ label: 'play it', href: 'https://...', glisten: true }],
  //   body: ['## A heading', 'A paragraph.'],
  //   gallery: [{ src: 'work/my-project/shot.jpg', caption: 'A caption.' }],
  // },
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
