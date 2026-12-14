/* ==========================================================================
   ALL SITE CONTENT — edit this file only.
   Wrap words in *asterisks* for the red accent.
   Empty link = shown but not clickable until you add the real URL.
   ========================================================================== */

export const site = {
  name: 'SAHIL JADHAV',
  initials: 'SJ',
  title: 'Sahil Jadhav — Android & Application Developer',
  builtBy: 'Built by Sahil Jadhav',
};

export const nav = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
];

export const ticker = ['ANDROID DEVELOPMENT', 'KOTLIN', 'JAVA', 'JAVASCRIPT', 'HTML', 'CSS', 'PYTHON', 'GITHUB', 'AI DEVELOPMENT', 'GITHUB ACTIONS'];

export const hero = {
  giant: 'PORTFOLIO',
  hello: "Hello, I'm",
  nameLines: ['SAHIL', 'JADHAV'],
  role: 'ANDROID & APPLICATION DEVELOPER',
  desc: 'Building practical Android applications, software tools and digital products — turning ideas into functional applications through independent development, AI-assisted workflows and continuous experimentation.',
  cta: { label: 'Say hello', href: '#contact' },
  ctaLink: { label: 'Get in touch', href: '#contact' },
  card: {
    kicker: 'CURRENTLY',
    place: 'NASHIK, MAHARASHTRA, INDIA',
    title: 'Building Android apps, tools and AI projects',
    sub: 'Kotlin, Java, JavaScript and Python — tested on real devices.',
  },
  stats: [
    { value: 4, suffix: '+', label: 'Featured projects' },
    { value: 14, suffix: '', label: 'DSP tests passed' },
    { value: 1, suffix: '', label: 'TV app tested on real device' },
  ],
};

export const about = {
  kicker: '01 / ABOUT',
  title: 'Background & Philosophy',
  meta: [
    ['BASED IN', 'Nashik, Maharashtra, India'],
    ['SPEAKS', 'Marathi, Hindi, English'],
    ['FOCUS', 'Android, application development, AI'],
  ],
  paragraph:
    'I am an independent Android and application developer passionate about turning ideas into functional software. I build *Android applications,* web-based tools and offline-first software while exploring artificial intelligence and new technologies. I use tools like Kotlin, Java, JavaScript and Python, along with AI-assisted development and GitHub Actions, to bring projects to life. I believe great software is not just about writing code — it is about *solving problems, testing ideas* and creating technology that people can actually use.',
  cards: [
    { n: '01', t: 'Build, test, improve', d: 'I focus on creating functional applications, testing them on real devices and continuously improving the experience.' },
    { n: '02', t: 'Technology with purpose', d: 'I believe software should solve practical problems, remain accessible and deliver genuine value.' },
    { n: '03', t: 'Learn by creating', d: 'Every project is an opportunity to explore new technologies, experiment with ideas and develop better solutions.' },
  ],
};

export const work = {
  kicker: '02 / SELECTED WORK',
  headline: ["THINGS I'VE", '*SHIPPED.*'],
  intro: 'Android apps, web tools and an AI project — built independently, tested and improved along the way.',
  projects: [
    { title: 'KODAK TV REMOTE', desc: 'An Android TV remote application featuring device connectivity, remote-control functionality and real-world testing.', tags: ['Android', 'Kotlin', 'Java', 'ConnectSDK'], metric: 'LIVE', metricLabel: 'device tested', year: '2026' },
    { title: 'PDF STUDIO', desc: 'An offline PDF toolkit bringing multiple document-management and PDF utilities together in one Android application.', tags: ['Android', 'Kotlin', 'Java'], metric: '26', metricLabel: 'tools planned', year: '2026' },
    { title: '8D AUDIO CONVERTER', desc: 'An audio processing application featuring custom DSP implementation and audio conversion capabilities.', tags: ['Android', 'Kotlin', 'Media3', 'DSP'], metric: '14', metricLabel: 'DSP tests passed', year: '2026' },
    { title: 'SJ TOOL HUB', desc: 'A web-based collection of useful tools designed with a modern interface and easy accessibility.', tags: ['HTML', 'CSS', 'JavaScript', 'GitHub Pages'], metric: 'WEB', metricLabel: 'online tool platform', year: '2026' },
    { title: 'MARGRAKSHAK', desc: 'An AI and machine learning project focused on predicting road risk levels using road and environmental conditions.', tags: ['Python', 'Gemma', 'LoRA', 'PyTorch'], metric: 'ML', metricLabel: 'risk prediction model', year: '2026' },
  ],
};

export const experience = {
  kicker: '03 / TRACK RECORD',
  headline: ['FAST HANDS.', '*REAL RESULTS.*'],
  stat: { value: 14, suffix: '' },
  caption: 'DSP tests passed in the 8D Audio Converter.',
  rows: [
    { t: 'Independent Developer', s: 'SELF-DIRECTED SOFTWARE PROJECTS', y: '2026', now: true },
    { t: 'Android Application Development', s: 'KOTLIN · JAVA · ANDROID', y: '2026' },
    { t: 'Web Development', s: 'HTML · CSS · JAVASCRIPT', y: '2026' },
    { t: 'AI & Machine Learning', s: 'PYTHON · GEMMA · LORA', y: '2026' },
    { t: 'Automated Application Builds', s: 'GITHUB ACTIONS · GRADLE', y: '2026' },
  ],
};

export const credo = {
  headline: ['LESS TALK.', '*MORE BUILDS.*'],
  para: 'Great software is not just about writing code — it is about solving problems, testing ideas and creating technology that people can actually use.',
  card: { top: 'RULE #1', text: 'BUILD. TEST. IMPROVE.', bottom: "SAHIL'S HOUSE RULE" },
};

export const toolkit = {
  kicker: '04 / CAPABILITIES',
  headline: ['THE', '*TOOLKIT.*'],
  intro: 'Android first, with web, AI and automation alongside. Here is what I work with.',
  cards: [
    { t: 'Android Development', d: 'Building Android applications with a focus on functionality, usability and device compatibility.', tags: ['Kotlin', 'Java', 'Android SDK', 'Jetpack Compose'] },
    { t: 'Web Development', d: 'Creating responsive websites and interactive browser-based applications.', tags: ['HTML', 'CSS', 'JavaScript'] },
    { t: 'AI & Machine Learning', d: 'Exploring language models, model training and practical machine learning applications.', tags: ['Python', 'Gemma', 'LoRA', 'PyTorch'] },
    { t: 'Offline-First Applications', d: 'Developing applications designed to provide useful functionality without depending entirely on internet connectivity.', tags: ['Android', 'Kotlin', 'SQLite', 'Room'] },
    { t: 'Build & Automation', d: 'Managing source code, automating builds and streamlining application development workflows.', tags: ['Git', 'GitHub', 'GitHub Actions', 'Gradle'] },
    { t: 'AI-Assisted Development', d: 'Using AI-powered development tools to accelerate implementation, explore solutions and improve development workflows.', tags: ['AI Tools', 'GitHub', 'Automation'] },
  ],
};

export const contact = {
  kicker: '05 / CONTACT',
  headline: ["LET'S BUILD", '*SOMETHING*', '*BOLD.*'],
  text: 'Have an idea, a project or just want to say hello? Reach out.',
  email: 'sahiljagannathjadhav2008@gmail.com', // shown as plain text (not a mailto link); the button copies it
  button: 'Copy email',
  links: [
    { label: 'GITHUB', value: 'github.com/sahiljagannathjadhav2008-oss', href: 'https://github.com/sahiljagannathjadhav2008-oss' },
    { label: 'LINKEDIN', value: 'coming soon', href: '' },
  ], // empty href = shown but not clickable until you add the real URL
  sphereCaption: 'THE WHOLE TEAM IS ALREADY HERE',
  footerLeft: 'NASHIK · IST',
  footerRight: 'BUILT WITH CARE',
};

export const theme = {
  bg: '#050505',
  red: '#ff2a1f',
  red2: '#ff5a3c',
};

/* The agent team: id, role label shown on the cursor, colour. 16 agents. */
export const agents = [
  { id: 'a01', role: 'LAYOUT', color: '#ffd23f' },
  { id: 'a02', role: 'ASSET', color: '#ff8a2b' },
  { id: 'a03', role: 'TYPE', color: '#a97bff' },
  { id: 'a04', role: 'COPY', color: '#3da5ff' },
  { id: 'a05', role: 'UI', color: '#3ddc84' },
  { id: 'a06', role: 'BUILD', color: '#ff4a4a' },
  { id: 'a07', role: 'MOTION', color: '#ff5fd2' },
  { id: 'a08', role: 'DATA', color: '#ffd23f' },
  { id: 'a09', role: 'GRID', color: '#3da5ff' },
  { id: 'a10', role: 'COLOR', color: '#ff8a2b' },
  { id: 'a11', role: 'ICON', color: '#3ddc84' },
  { id: 'a12', role: 'A11Y', color: '#a97bff' },
  { id: 'a13', role: 'PERF', color: '#ff4a4a' },
  { id: 'a14', role: 'SEO', color: '#ff5fd2' },
  { id: 'a15', role: 'QA', color: '#3da5ff' },
  { id: 'a16', role: 'SHIP', color: '#ffd23f' },
];
