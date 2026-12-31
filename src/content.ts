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
  "projects",
  "about",
  "skills",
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
    insight:
      "I built a review step that checks AI-extracted details against the original account before they enter a handover.",
    highlights: ["JavaScript", "Node.js", "Gemini"],
    source: "src/domain/verifier.js",
    flow: ["Incident account", "Local rules", "Review", "Call script and handover"],
    caption:
      "Local checks run without a network connection. Optional Gemini suggestions pass through evidence checks before review. TriageDesk does not diagnose, dispatch help or place a call.",
    example:
      "If the account only mentions a bus stop, a street number suggested by the model has no supporting text. The location still needs confirmation.",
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
    insight:
      "I grouped the balance, holdings and trade history updates in one PostgreSQL transaction so a failed order can roll back.",
    highlights: ["React", "Express", "PostgreSQL"],
    source: "backend/routes/trade.js",
    flow: ["Authenticated order", "PostgreSQL transaction", "Commit"],
    caption:
      "The Express route starts a transaction, checks the order and inserts the trade. A trigger updates cash. An error before commit rolls back all related writes.",
    example:
      "If the holdings update fails after the trade is recorded, rollback removes the new trade and restores the previous balance.",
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
    insight:
      "I used React Context to keep fields, crops and dashboard totals in sync during a demo session.",
    highlights: ["React", "React Context", "Tailwind CSS"],
    source: "src/context/AppContext.jsx",
    flow: ["Demo data and edits", "Shared React Context", "Views"],
    caption:
      "Field records, crop views and dashboard totals all read the same in-memory state. Refreshing the public demo restores its sample data.",
    example:
      "Adding a harvest multiplies quantity by selling price. The dashboard includes that revenue in the estimated profit for the session.",
    challenge:
      "A field can appear in several views. Keeping a single source of records in Context lets each view read the same changes during a session.",
    lesson:
      "Building the navigation made me think about the data model first. The relationships between records helped decide which fields belonged in each form.",
    next: "I would add persistent storage and account access, then test field entry on phones with intermittent connectivity.",
  },
  {
    slug: "techgiteasy",
    id: "tech",
    name: "TechGitEasy",
    featured: false,
    features: ["Source-linked dependencies", "Impact analysis", "Test discovery"],
    type: "Developer tools",
    date: "December 2026",
    repo: "TechGitEasy",
    live: "https://techgiteasy.vercel.app/",
    stack: ["TypeScript", "Next.js", "React", "JavaScript"],
    highlights: ["TypeScript", "Next.js", "React"],
    alt: "TechGitEasy dependency graph with network.ts selected and its importers highlighted",
    summary: "A browser workspace for exploring the impact of JavaScript and TypeScript changes.",
    insight:
      "I connected dependency paths to source locations so developers can inspect why a change might affect another module.",
    problem:
      "A search for a function name can miss dependencies several imports away. That makes it hard to choose what to review after a change.",
    solution:
      "The workspace turns supported imports into a graph. Following incoming edges reveals direct and indirect dependents.",
    work: "I built a browser-based workflow for exploring a repository, tracing callers and choosing regression tests. The key decision was to make the path behind each result inspectable.",
    source: "src/analysis/graph/network.ts",
    flow: ["JS or TS files", "Dependency graph", "Reverse traversal", "Review paths"],
    caption:
      "A traversal follows imports back to callers. The workspace links supported relationships to the source for review.",
    example:
      "In the published architecture view, trace.ts imports network.ts. Following the chain through job.ts leads to review.tsx.",
    challenge:
      "Cycles can send a traversal back to a module it already visited. Tracking visited modules bounds the search.",
    lesson:
      "A path through named source files is more useful during review than a count of potentially affected files.",
    next: "I would compare suggested test paths with coverage from more repositories, especially those that load modules dynamically.",
  },
];
export const skills = [
  ["Programming languages", "TypeScript", "Python", "JavaScript", "SQL", "Java", "C++", "C"],
  ["Frontend development", "React", "Next.js", "Tailwind CSS", "React Context", "HTML", "CSS"],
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
  {
    project: award.project,
    kind: "Hackathon",
    desc: "TriageDesk won first place in Build with AI. My entry focused on keeping unconfirmed details out of an emergency handover.",
    prize: award.event,
  },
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
  {
    period: "2025",
    title: "DisasterED",
    detail: "Student hackathon · " + study.hackathon,
    text: study.contribution,
  },
  {
    period: "2024",
    title: "Pacman",
    detail: "University project · Python and Pygame",
    text: "I implemented movement, collision detection and scoring, then tuned the controls through playtesting.",
  },
];
