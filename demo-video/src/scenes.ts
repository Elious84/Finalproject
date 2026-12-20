// Scene script for the JEB Incubator demo video.
// Times (t, from, to) are seconds in the recorded source clips.

export type Seg =
  | { from: number; to: number; rate?: number }
  | { freeze: number; dur: number };

export type Step = { t: number; title: string; note?: string; path?: string };
export type Zoom = { t: number; s: number; x: number; y: number };

export type FootageScene = {
  kind: "footage";
  id: string;
  chapter: string; // "02"
  kicker: string; // small label on chapter card
  title: string; // big title
  subtitle: string; // chapter card subtitle
  who: string; // badge in browser chrome
  clip: string;
  segs: Seg[];
  steps: Step[];
  concepts: { k: string; v: string }[];
  zooms?: Zoom[];
};

export const FOOTAGE: FootageScene[] = [
  {
    kind: "footage",
    id: "home",
    chapter: "01",
    kicker: "Visitor",
    title: "First impression",
    subtitle: "No account needed to discover the incubator",
    who: "Visitor",
    clip: "clips/home.mp4",
    segs: [
      { from: 1.8, to: 6, rate: 1 },
      { from: 6, to: 28, rate: 2.6 },
      { from: 28, to: 33.2, rate: 1 },
      { freeze: 33.2, dur: 1.2 },
    ],
    steps: [
      { t: 1.8, title: "Landing page", note: "Public, fast, works on any device.", path: "/" },
      { t: 8, title: "What we offer", note: "Value for founders, investors, partners." },
      { t: 29, title: "Live startup preview", note: "Loaded from the API, not hard-coded." },
    ],
    concepts: [
      { k: "Architecture", v: "Client–server" },
      { k: "Front-end", v: "React single-page app" },
    ],
  },
  {
    kind: "footage",
    id: "catalog",
    chapter: "02",
    kicker: "Visitor · Investor",
    title: "Find the right startup",
    subtitle: "Search and filters on one shared catalog",
    who: "Visitor",
    clip: "clips/catalog.mp4",
    segs: [
      { from: 1.2, to: 20.9, rate: 1.1 },
      { freeze: 20.9, dur: 1.5 },
    ],
    steps: [
      { t: 1.7, title: "10 startups, one catalog", note: "No more scattered spreadsheets.", path: "/startups" },
      { t: 3.2, title: "Instant search", note: "“health” → 2 matching projects." },
      { t: 7.7, title: "Filter by sector", note: "Multi-select: HealthTech." },
      { t: 12.36, title: "Filter by maturity", note: "Filters combine → PetCare+." },
      { t: 17.3, title: "Startup profile", note: "Maturity, contact, needs, founders.", path: "/startups/petcare" },
    ],
    concepts: [
      { k: "Use case", v: "Browse & filter startups" },
      { k: "Performance", v: "Server cache · 10 min TTL" },
      { k: "Testing", v: "Each filter = an equivalence class" },
    ],
  },
  {
    kind: "footage",
    id: "news",
    chapter: "03",
    kicker: "Visitor",
    title: "News & events",
    subtitle: "What is happening inside the incubator",
    who: "Visitor",
    clip: "clips/newsEvents.mp4",
    segs: [
      { from: 1.6, to: 9.6, rate: 1.15 },
      { from: 15.9, to: 22.6, rate: 1 },
      { freeze: 22.6, dur: 1.2 },
    ],
    steps: [
      { t: 2.1, title: "News feed", note: "Funding, awards, partnerships.", path: "/news" },
      { t: 3.4, title: "Filter by category", note: "One click → only “Funding”." },
      { t: 16.3, title: "Events calendar", note: "Pitch training, Demo Day, meetups.", path: "/events" },
      { t: 17.8, title: "Agenda view", note: "Same data, another view." },
    ],
    concepts: [
      { k: "Design", v: "One model, several views" },
      { k: "Use case", v: "Follow the ecosystem" },
    ],
  },
  {
    kind: "footage",
    id: "errors",
    chapter: "04",
    kicker: "Edge cases",
    title: "When things go wrong",
    subtitle: "Errors are expected, explained and recoverable",
    who: "Visitor",
    clip: "clips/errors.mp4",
    segs: [
      { from: 0, to: 9.4, rate: 1.25 },
      { from: 10.75, to: 20.2, rate: 1.25 },
      { freeze: 20.2, dur: 3 },
    ],
    steps: [
      { t: 0.2, title: "Wrong password", note: "Marc mistypes his password.", path: "/login" },
      { t: 6.3, title: "Clear error, nothing lost", note: "Email stays filled: just retry." },
      { t: 11.05, title: "Sign up, 7-char password", note: "Rule: at least 8 characters.", path: "/register" },
      { t: 19.0, title: "Rejected by the server", note: "Readable message, form kept." },
    ],
    concepts: [
      { k: "Boundary value", v: "7 chars ✗ · 8 chars ✓" },
      { k: "Usability", v: "Error prevention & recovery" },
      { k: "Security", v: "Validation on the server" },
    ],
    zooms: [
      { t: 0, s: 1.0, x: 0.5, y: 0.5 },
      { t: 1.2, s: 2.0, x: 0.5, y: 0.28 },
      { t: 10.6, s: 2.0, x: 0.5, y: 0.28 },
      { t: 11.4, s: 1.15, x: 0.5, y: 0.47 },
    ],
  },
  {
    kind: "footage",
    id: "investor",
    chapter: "05",
    kicker: "Marc · Investor",
    title: "Contact a founder",
    subtitle: "From discovery to conversation in a few clicks",
    who: "Marc · Investor",
    clip: "clips/investor.mp4",
    segs: [
      { from: 0.3, to: 6.6, rate: 3 },
      { from: 6.6, to: 19.2, rate: 1 },
      { freeze: 19.2, dur: 2.6 },
    ],
    steps: [
      { t: 0.3, title: "Marc signs in", note: "Token-based authentication.", path: "/login" },
      { t: 7, title: "Searches “PetCare”", note: "One result in the catalog.", path: "/startups" },
      { t: 13.0, title: "Contact the founder", note: "Lina is linked to her startup." },
      { t: 14.9, title: "Writes a message", note: "Optional first message." },
      { t: 17.6, title: "Conversation created", note: "POST /direct-messages → PostgreSQL.", path: "/messages" },
    ],
    concepts: [
      { k: "Sequence diagram", v: "“Send a direct message”, live" },
      { k: "Auth", v: "Protected route (Sanctum)" },
    ],
  },
  {
    kind: "footage",
    id: "founder",
    chapter: "06",
    kicker: "Lina · Founder",
    title: "The founder answers",
    subtitle: "Reply, then keep the startup profile up to date",
    who: "Lina · Founder",
    clip: "clips/founder.mp4",
    segs: [
      { from: 0.3, to: 7.6, rate: 3 },
      { from: 7.6, to: 27.85, rate: 1.1 },
      { freeze: 27.85, dur: 2.4 },
    ],
    steps: [
      { t: 0.3, title: "Lina signs in", path: "/login" },
      { t: 7.8, title: "Marc’s message is there", note: "Polling every 3 s, no refresh.", path: "/messages" },
      { t: 13.35, title: "Lina replies", note: "Same flow, other direction." },
      { t: 19.57, title: "My startups", note: "Founder space: her own startup.", path: "/startup" },
      { t: 22.98, title: "Maturity: Prototype → MVP", note: "Edit form with validation." },
      { t: 27.0, title: "Saved for everyone", note: "Catalog and admin see it too." },
    ],
    concepts: [
      { k: "Trade-off", v: "Polling (3 s) vs WebSockets" },
      { k: "Data", v: "Single source of truth" },
    ],
  },
  {
    kind: "footage",
    id: "admin",
    chapter: "07",
    kicker: "Sofia · Admin",
    title: "Run the incubator",
    subtitle: "One back-office for every entity",
    who: "Sofia · Admin",
    clip: "clips/admin.mp4",
    segs: [
      { from: 0.3, to: 9.6, rate: 3 },
      { from: 9.6, to: 30, rate: 1.1 },
      { freeze: 29.95, dur: 1.8 },
    ],
    steps: [
      { t: 0.3, title: "Sofia signs in", path: "/login" },
      { t: 9.84, title: "Dashboard", note: "Live counts and latest activity.", path: "/admin" },
      { t: 14.03, title: "Manage startups", note: "Search, edit, delete.", path: "/admin/startups" },
      { t: 19.54, title: "Manage events", path: "/admin/events" },
      { t: 22.71, title: "Users & roles", note: "Founder, investor, admin.", path: "/admin/users" },
      { t: 27.43, title: "Publish news", note: "Appears in the public feed.", path: "/admin/news" },
    ],
    concepts: [
      { k: "Security", v: "Role-based access" },
      { k: "Layers", v: "Route → Controller → Model" },
      { k: "Features", v: "CRUD on every entity" },
    ],
  },
];
