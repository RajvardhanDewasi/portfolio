export const me = {
  name: "Rajvardhan Dewasi",
  github: "RajvardhanDewasi",
  email: "rajvardhandewasi25@gmail.com",
  linkedin: "https://www.linkedin.com/in/rajvardhandewasi/",
  resume: "/resume.pdf",
  leetcode: "RajvardhanDewasi",
  codeforces: "rajvardhandewasi",
  location: "Bengaluru, Karnataka, India",
  portrait: "/rajvardhan.webp",
};
export const github = "https://github.com/" + me.github;
export const study = {
  school: "CMR University",
  degree: "B.Tech",
  dates: "2024–2028",
  grade: "8.55/10",
  focus: "Computer science",
  year: "Third-year",
  hackathon: "Smart India Hackathon 2025",
  contribution:
    "I worked on responsive layouts and interactive lessons for DisasterED, a disaster preparedness app built with FlutterFlow.",
};
export const sections = [
  "home",
  "about",
  "skills",
  "projects",
  "experience",
  "achievements",
  "contact",
] as const;
export const projects = [
  {
    slug: "triagedesk",
    id: "triage",
    name: "TriageDesk",
    featured: true,
    features: [
      "Guided incident intake",
      "Evidence checks for Gemini output",
      "Dispatcher script and separate handover",
    ],
    type: "Emergency communication",
    date: "December 2026",
    repo: "TriageDesk",
    live: "https://triagedeskh2s.netlify.app/",
    stack: ["JavaScript", "Node.js", "Gemini", "Service workers", "Netlify Functions"],
    summary: "A call script and responder handover from a bystander’s account.",
    alt: "TriageDesk emergency intake screen with a call action and guided check",
    problem:
      "A bystander may know exactly what happened and still struggle to tell a dispatcher in a useful order. An incomplete account also leaves room for a model to infer details nobody reported.",
    solution:
      "I used Gemini to extract candidate details, then checked them against the input. A rules engine sets a minimum urgency level. The handover keeps medical notes separate from the dispatcher script.",
    work: "For this hackathon project I worked on the path from free text to a reviewable incident form, including the local check that runs without a model response.",
    flow: [
      "Text or guided answers",
      "Rules + optional Gemini",
      "Evidence checks",
      "Dispatcher script",
    ],
    challenge:
      "A model can sound certain about missing facts. The verifier rejects unsupported fields, and the interface asks the user to confirm photo observations.",
    lesson:
      "I got better results by giving the model a narrow task. Extracting a possible observation and deciding what belongs in a report are separate decisions.",
    next: "I would test the wording with dispatch professionals and measure how quickly people can correct an inaccurate detail.",
  },
  {
    slug: "paper-trading",
    id: "paper",
    name: "Paper Trading Simulator",
    featured: true,
    features: [
      "Authenticated practice accounts",
      "Stock and crypto orders",
      "Balance, holdings and order history",
    ],
    type: "Database systems",
    date: "August 2026",
    repo: "paper-trading",
    live: "",
    stack: ["React", "Node.js", "Express", "PostgreSQL", "JavaScript", "SQL", "JWT"],
    summary: "A virtual trading account for practising stock and crypto orders.",
    alt: "PaperTrade simulator landing page from the React project",
    problem:
      "A practice trade changes several records at once. If cash changes without a matching holding or transaction, the portfolio stops making sense.",
    solution:
      "The simulator gives each user a virtual balance, a portfolio and a history of orders. The server checks the asset price and available funds before applying a purchase.",
    work: "I connected the React trading screens to authenticated Express routes and wrote database operations for balances, holdings and trade history.",
    flow: ["React order form", "JWT middleware", "Express trade route", "PostgreSQL transaction"],
    challenge:
      "A buy involves several writes. I grouped them in a transaction so an error can roll back the changes together.",
    lesson:
      "Working through a single buy order made transaction boundaries concrete for me. I could trace how each screen depends on the same database state.",
    next: "I would add concurrent order tests, lock the relevant balance row during a purchase and use decimal-safe arithmetic for prices.",
  },
  {
    slug: "agrisense",
    id: "agri",
    name: "AgriSense",
    featured: true,
    features: [
      "Linked field and crop records",
      "Expenses and harvest tracking",
      "Shared dashboard with session data",
    ],
    type: "Agricultural software",
    date: "August 2026",
    repo: "agrisense-frontend",
    live: "https://agrisense-frontend-three.vercel.app/",
    stack: ["React", "JavaScript", "Tailwind CSS", "Vite", "React Context"],
    summary: "A farm management demo connecting fields, crops, expenses and harvests.",
    alt: "AgriSense farm management demo dashboard",
    problem:
      "A harvest figure means little without the field, crop and expenses behind it. I wanted to see how those records could fit together on a small screen.",
    solution:
      "AgriSense separates the tasks into dedicated views with a shared dashboard. The public demo starts with sample records and resets on refresh.",
    work: "I built the dashboard layout, reusable form controls and the shared React state that connects farms to their fields and crops.",
    flow: ["Demo records", "Context provider", "Farm and crop views", "Dashboard totals"],
    challenge:
      "A field can appear in several views. Keeping a single source of records in Context lets each view read the same changes during a session.",
    lesson:
      "Building the navigation made me think about the data model first. The relationships between records helped decide which fields belonged in each form.",
    next: "I would add persistent storage and account access, then test field entry on phones with intermittent connectivity.",
  },
];
export const skills = [
  ["Programming languages", "Python", "JavaScript", "SQL", "Java", "C++", "C"],
  ["Frontend development", "React", "Tailwind CSS", "React Context", "HTML", "CSS"],
  ["Backend development", "Node.js", "Express", "JWT", "Netlify Functions", "Gemini"],
  ["Databases", "PostgreSQL", "SQL"],
  ["Developer tools", "Git", "VS Code", "IntelliJ IDEA", "GitHub", "Vite", "Netlify"],
  [
    "Computer science fundamentals",
    "Data structures",
    "Algorithms",
    "Transactions",
    "State management",
    "Evidence validation",
  ],
];
export type Project = (typeof projects)[number];
export const award = {
  event: "PromptWars × Macbease",
  place: "1st place",
  program: "Build with AI",
  project: projects.find((p) => p.id === "triage")!,
  story:
    "I won first place with TriageDesk. It turns a bystander’s account of an emergency into a short call script and flags details that still need confirmation.",
};
export const milestones = [
  { project: award.project, kind: "Hackathon", desc: award.story, prize: award.event },
  {
    project: projects.find((p) => p.id === "agri")!,
    kind: "Frontend milestone",
    desc: "Published a working farm management demo with connected records.",
  },
  {
    project: projects.find((p) => p.id === "paper")!,
    kind: "Database project",
    desc: "Connected a virtual portfolio to an authenticated trading API and PostgreSQL.",
  },
];
export const journey = [
  {
    period: study.dates,
    title: study.school,
    detail: study.degree + " · " + study.focus + " · GPA " + study.grade,
    text: "My coursework covers data structures, algorithms and database management.",
  },
  { period: "2025", title: "DisasterED", detail: study.hackathon, text: study.contribution },
  {
    period: "2024",
    title: "Pacman",
    detail: "University project · Python and Pygame",
    text: "I implemented movement, collision detection and scoring, then tuned the controls through playtesting.",
  },
];
