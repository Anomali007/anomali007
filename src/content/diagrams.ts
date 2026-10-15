/**
 * Isometric stories. Each project is a short, looping, step-through scene that
 * shows what the product does for the person using it. Every beat is grounded
 * in the CV or in this site's own project copy (the `source` field records
 * where). Nothing here states users, customers, throughput, revenue, or
 * outcomes, and no security internals are shown. Props are placed by (u, v):
 * u runs left to right across a platform, v runs back to front.
 */
export type IsoShape = "cube" | "tall" | "flat" | "orb";
export type IsoLayer = { id: string; label: string };
export type IsoNode = {
  id: string;
  layer: string;
  u: number;
  v: number;
  label: string;
  tip: string;
  shape?: IsoShape;
};
export type IsoEdge = { from: string; to: string; dashed?: boolean };
export type IsoBeat = {
  caption: string;
  /** Props that appear at this beat (they stay until the story loops). */
  show: string[];
  /** Animated flows during this beat. */
  flows?: [string, string][];
  /** A short callout next to a prop. */
  say?: { id: string; text: string };
  /** Where this beat comes from (CV section or page copy). Not displayed. */
  source: string;
};
export type IsoDiagram = {
  id: string;
  title: string;
  caption: string;
  /** Bottom layer first. */
  layers: IsoLayer[];
  nodes: IsoNode[];
  /** Static edges, used by the system map only. */
  edges?: IsoEdge[];
  /** Story beats. Absent means a static scene. */
  beats?: IsoBeat[];
};

const CAPTION = "Illustration of how it works for the person using it.";

export const diagrams: Record<string, IsoDiagram> = {
  knowmessenger: {
    id: "knowmessenger",
    title: "KnowMessenger",
    caption: CAPTION,
    layers: [
      { id: "shared", label: "SHARED OUTSIDE" },
      { id: "vault", label: "YOUR VAULT" },
      { id: "you", label: "YOU" },
    ],
    nodes: [
      { id: "you", layer: "you", u: -2.6, v: 0.5, label: "You", tip: "A person with their own notes and files", shape: "orb" },
      { id: "chat", layer: "you", u: 1.8, v: -0.5, label: "AI chat", tip: "Ask questions in plain language", shape: "flat" },
      { id: "vault", layer: "vault", u: -2.8, v: 0.4, label: "Private vault", tip: "Your notes and files, uploaded privately", shape: "tall" },
      { id: "models", layer: "vault", u: 0, v: -0.5, label: "Models", tip: "A model suited to each task; bring your own OpenAI or Anthropic key", shape: "cube" },
      { id: "export", layer: "vault", u: 2.8, v: 0.4, label: "Export / delete", tip: "Take everything out, or delete it all", shape: "cube" },
      { id: "share", layer: "shared", u: 0, v: 0, label: "Share card", tip: "A public card you can revoke", shape: "flat" },
    ],
    beats: [
      { caption: "Drop notes and files into your private vault.", show: ["you", "vault"], flows: [["you", "vault"]], source: "cv.md KnowMessenger bank: personal-vault web app, presigned private uploads" },
      { caption: "Ask a question in the AI chat. The answer is about your own files.", show: ["chat"], flows: [["you", "chat"], ["vault", "chat"]], say: { id: "chat", text: "Ask about your own files" }, source: "cv.md: AI chat over the user's own notes and files" },
      { caption: "Each task gets a model suited to it: a small fast model for titles, vision models for images, a default model for chat. Bring your own OpenAI or Anthropic key.", show: ["models"], flows: [["chat", "models"]], say: { id: "models", text: "Bring your own key" }, source: "cv.md KnowMessenger: Multi-model layer (verified in code)" },
      { caption: "Share a card, and revoke the link whenever you want.", show: ["share"], flows: [["chat", "share"]], say: { id: "share", text: "Revocable" }, source: "cv.md: public revocable share cards" },
      { caption: "Export or delete everything, across every data store.", show: ["export"], flows: [["vault", "export"]], source: "cv.md: count-enforced account export and delete spanning its data stores" },
    ],
  },
  "ai-voice-receptionist": {
    id: "ai-voice-receptionist",
    title: "AI Voice Receptionist",
    caption: CAPTION,
    layers: [
      { id: "business", label: "THE BUSINESS" },
      { id: "ai", label: "VOICE AI" },
      { id: "call", label: "THE CALL" },
    ],
    nodes: [
      { id: "caller", layer: "call", u: -2.6, v: 0.5, label: "Caller", tip: "Someone phoning a service business", shape: "orb" },
      { id: "phone", layer: "call", u: 1.6, v: -0.5, label: "Inbound call", tip: "The phone line", shape: "flat" },
      { id: "listen", layer: "ai", u: -2.8, v: 0.5, label: "Speech to text", tip: "Listens in real time", shape: "cube" },
      { id: "think", layer: "ai", u: 0, v: -0.5, label: "Language model", tip: "Decides the reply and what to ask next", shape: "tall" },
      { id: "speak", layer: "ai", u: 2.8, v: 0.5, label: "Text to speech", tip: "Answers back in voice", shape: "cube" },
      { id: "lead", layer: "business", u: -1.8, v: 0, label: "Qualified lead", tip: "The business sees who called and why", shape: "flat" },
      { id: "appt", layer: "business", u: 1.8, v: 0, label: "Appointment", tip: "Routed to the business", shape: "flat" },
    ],
    beats: [
      { caption: "A call comes in to a service business.", show: ["caller", "phone"], flows: [["caller", "phone"]], source: "cv.md: inbound call handling for a paying business" },
      { caption: "The AI answers and listens in real time.", show: ["listen"], flows: [["phone", "listen"]], source: "cv.md: Vapi real-time STT to LLM to TTS pipeline" },
      { caption: "A language model decides the reply and asks qualifying questions.", show: ["think"], flows: [["listen", "think"]], say: { id: "think", text: "Qualifying questions" }, source: "cv.md: lead qualification" },
      { caption: "It answers back in voice.", show: ["speak"], flows: [["think", "speak"], ["speak", "caller"]], source: "cv.md: real-time STT to LLM to TTS pipeline" },
      { caption: "The business gets a qualified lead and a routed appointment.", show: ["lead", "appt"], flows: [["think", "lead"], ["think", "appt"]], source: "cv.md: lead qualification and appointment routing" },
    ],
  },
  "yachttransport-ai": {
    id: "yachttransport-ai",
    title: "yachttransport.ai",
    caption: CAPTION,
    layers: [
      { id: "ops", label: "OPERATIONS" },
      { id: "platform", label: "THE PLATFORM" },
      { id: "customer", label: "THE CUSTOMER" },
    ],
    nodes: [
      { id: "cust", layer: "customer", u: -2.4, v: -0.5, label: "Customer", tip: "Someone shipping a yacht", shape: "orb" },
      { id: "quote", layer: "customer", u: 1.8, v: 0.5, label: "Quote", tip: "A quote for global yacht shipping", shape: "flat" },
      { id: "pricing", layer: "platform", u: -2, v: 0, label: "Pricing", tip: "Calculated by PostgreSQL-backed pricing logic", shape: "tall" },
      { id: "book", layer: "platform", u: 2, v: 0, label: "Booking", tip: "Booking workflows", shape: "cube" },
      { id: "dash", layer: "ops", u: 0, v: 0, label: "Ops dashboard", tip: "Role-based operations dashboard", shape: "flat" },
    ],
    beats: [
      { caption: "A customer asks for a quote to ship a yacht.", show: ["cust", "quote"], flows: [["cust", "quote"]], source: "projects.ts yachttransport.ai: quoting platform for global yacht shipping" },
      { caption: "Pricing is calculated from PostgreSQL-backed pricing logic.", show: ["pricing"], flows: [["quote", "pricing"]], source: "cv.md: Postgres-backed pricing logic and data models" },
      { caption: "The quote can be shared.", show: [], flows: [["pricing", "quote"]], say: { id: "quote", text: "Shareable" }, source: "cv.md: quote sharing" },
      { caption: "A booking is confirmed.", show: ["book"], flows: [["quote", "book"]], source: "cv.md: booking workflows" },
      { caption: "The role-based operations dashboard picks it up.", show: ["dash"], flows: [["book", "dash"]], source: "cv.md: role-based dashboards" },
    ],
  },
  "beat-the-odds": {
    id: "beat-the-odds",
    title: "Beat The Odds",
    caption: CAPTION,
    layers: [
      { id: "platform", label: "THE PLATFORM" },
      { id: "ways", label: "WAYS IN" },
    ],
    nodes: [
      { id: "kiosk", layer: "ways", u: -2.8, v: 0.5, label: "Kiosk", tip: "In-venue kiosk experience", shape: "tall" },
      { id: "web", layer: "ways", u: 0, v: -0.5, label: "Web", tip: "Browser experience", shape: "flat" },
      { id: "mobile", layer: "ways", u: 2.8, v: 0.5, label: "Mobile", tip: "React Native app", shape: "flat" },
      { id: "core", layer: "platform", u: 0, v: 0.4, label: "Shared platform", tip: "One Next.js monorepo with shared packages", shape: "tall" },
      { id: "admin", layer: "platform", u: -3, v: -0.2, label: "Admin tools", tip: "Operational dashboards", shape: "flat" },
      { id: "ship", layer: "platform", u: 3, v: -0.2, label: "PR previews", tip: "Deployment, end-to-end, and smoke checks", shape: "cube" },
    ],
    beats: [
      { caption: "Kiosk, web, and mobile are three ways in.", show: ["kiosk", "web", "mobile"], source: "cv.md: web and kiosk experiences; mobile confirmed by Mali" },
      { caption: "They all run on one shared platform.", show: ["core"], flows: [["kiosk", "core"], ["web", "core"], ["mobile", "core"]], source: "cv.md: Next.js monorepo and core platform systems" },
      { caption: "The games run in real time.", show: [], flows: [["core", "web"], ["core", "kiosk"]], say: { id: "core", text: "Real time" }, source: "cv.md: real-time fantasy sports network" },
      { caption: "Admin tooling and dashboards run the operation.", show: ["admin"], flows: [["admin", "core"]], source: "cv.md: admin tooling and operational dashboards" },
      { caption: "Every change ships through PR previews and smoke checks.", show: ["ship"], flows: [["ship", "core"]], source: "cv.md: deployment, end-to-end, PR preview, and smoke-check workflows" },
    ],
  },
  "bto-arcade": {
    id: "bto-arcade",
    title: "City Muncher and Ball Pit",
    caption: CAPTION,
    layers: [
      { id: "engine", label: "SHARED ENGINE" },
      { id: "play", label: "WHAT YOU PLAY" },
    ],
    nodes: [
      { id: "city", layer: "play", u: -2.8, v: -0.5, label: "A city", tip: "Pick a city", shape: "orb" },
      { id: "grid", layer: "play", u: -0.2, v: -0.5, label: "Street grid", tip: "The streets become the level", shape: "flat" },
      { id: "muncher", layer: "play", u: 2.8, v: -0.5, label: "City Muncher", tip: "A muncher runs the streets eating pellets", shape: "orb" },
      { id: "logic", layer: "engine", u: -1.6, v: 0, label: "Game logic", tip: "Shared TypeScript, kept apart from drawing", shape: "tall" },
      { id: "pit", layer: "engine", u: 2, v: 0, label: "Ball Pit", tip: "A second game on the same engine pattern", shape: "cube" },
    ],
    beats: [
      { caption: "Pick a city.", show: ["city"], source: "Mali via coordinator brief (City Muncher live at citymuncher.com)" },
      { caption: "Its streets become a grid level.", show: ["grid"], flows: [["city", "grid"]], source: "Mali via coordinator brief: city blocks become a playable level" },
      { caption: "A muncher runs the streets, eating pellets.", show: ["muncher"], flows: [["grid", "muncher"]], say: { id: "muncher", text: "Eat every pellet" }, source: "projects.ts BTO Arcade; sketch of the game" },
      { caption: "The rules live in a shared engine, apart from the drawing code.", show: ["logic"], flows: [["muncher", "logic"]], source: "projects.ts BTO Arcade: game logic in shared TypeScript modules separate from rendering" },
      { caption: "The same engine pattern powers Ball Pit.", show: ["pit"], flows: [["logic", "pit"]], source: "projects.ts BTO Arcade: City Muncher and Ball Pit" },
    ],
  },
  clawnoly: {
    id: "clawnoly",
    title: "Clawnoly",
    caption: CAPTION,
    layers: [
      { id: "person", label: "THE PERSON" },
      { id: "work", label: "TERMINAL SESSIONS" },
      { id: "agents", label: "CODING AGENTS" },
    ],
    nodes: [
      { id: "a1", layer: "agents", u: -2.8, v: 0.5, label: "Agent", tip: "A coding agent", shape: "orb" },
      { id: "a2", layer: "agents", u: 0, v: -0.5, label: "Agent", tip: "A coding agent", shape: "orb" },
      { id: "a3", layer: "agents", u: 2.8, v: 0.5, label: "Agent", tip: "A coding agent", shape: "orb" },
      { id: "t1", layer: "work", u: -2.8, v: 0.5, label: "Terminal", tip: "A persistent terminal session", shape: "cube" },
      { id: "t2", layer: "work", u: 0, v: -0.5, label: "Terminal", tip: "A persistent terminal session", shape: "cube" },
      { id: "t3", layer: "work", u: 2.8, v: 0.5, label: "Terminal", tip: "A persistent terminal session", shape: "cube" },
      { id: "queue", layer: "person", u: 1.8, v: 0, label: "Decision queue", tip: "Decisions that need a person land here", shape: "flat" },
      { id: "human", layer: "person", u: -2, v: 0, label: "You", tip: "The person who decides", shape: "orb" },
    ],
    beats: [
      { caption: "Spawn several coding agents from one workspace.", show: ["a1", "a2", "a3"], source: "cv.md Clawnoly: agent spawn through MCP tools" },
      { caption: "Each works in its own persistent terminal session, streaming back.", show: ["t1", "t2", "t3"], flows: [["a1", "t1"], ["a2", "t2"], ["a3", "t3"]], source: "cv.md: spawn, stream, send; persistent sessions (Clawnoly page)" },
      { caption: "One agent needs a decision.", show: ["queue"], flows: [["t2", "queue"]], say: { id: "t2", text: "Needs a decision" }, source: "cv.md: human decision queue" },
      { caption: "It lands in the human decision queue.", show: [], flows: [["t2", "queue"]], say: { id: "queue", text: "Waiting for a person" }, source: "cv.md: human decision queue" },
      { caption: "The person decides, and the agent carries on.", show: ["human"], flows: [["human", "queue"], ["queue", "t2"]], source: "Clawnoly page: decisions requiring a person enter a dedicated queue" },
    ],
  },
  "token-holder": {
    id: "token-holder",
    title: "Token Holder",
    caption: CAPTION,
    layers: [
      { id: "data", label: "THE DATA" },
      { id: "gate", label: "TOKEN HOLDER" },
      { id: "agent", label: "THE AI AGENT" },
    ],
    nodes: [
      { id: "agent", layer: "agent", u: 0, v: 0, label: "AI agent", tip: "An agent that needs some data", shape: "orb" },
      { id: "grant", layer: "gate", u: -2.8, v: 0.5, label: "Scoped grant", tip: "What this agent may read", shape: "flat" },
      { id: "gate", layer: "gate", u: 0, v: -0.5, label: "Token Holder", tip: "Sits between agents and data", shape: "tall" },
      { id: "log", layer: "gate", u: 2.8, v: 0.5, label: "Audit log", tip: "Every read and write is logged and tamper-evident", shape: "flat" },
      { id: "data", layer: "data", u: -1.8, v: 0, label: "Allowed data", tip: "Only what the grant covers", shape: "cube" },
      { id: "other", layer: "data", u: 1.8, v: 0, label: "Everything else", tip: "Stays out of reach", shape: "cube" },
    ],
    beats: [
      { caption: "An AI agent asks for some data.", show: ["agent"], say: { id: "agent", text: "I need some data" }, source: "cv.md Token Holder: data-access and audit layer between AI agents and data" },
      { caption: "Token Holder gives it a scoped grant.", show: ["gate", "grant"], flows: [["agent", "gate"], ["gate", "grant"], ["grant", "agent"]], source: "cv.md: grant plane; identity levels" },
      { caption: "The agent reads only what the grant allows.", show: ["data", "other"], flows: [["agent", "data"]], source: "cv.md: data-access layer" },
      { caption: "Every read and write is logged and tamper-evident.", show: ["log"], flows: [["gate", "log"]], source: "cv.md: audit plane; tamper-evident wording" },
    ],
  },
  "mass-lead-connect": {
    id: "mass-lead-connect",
    title: "MASS Lab Connect",
    caption: CAPTION,
    layers: [
      { id: "output", label: "THE RESULT" },
      { id: "steps", label: "HOW IT IS BUILT" },
      { id: "people", label: "THE INTERVIEWS" },
    ],
    nodes: [
      { id: "p1", layer: "people", u: -2.4, v: 0.5, label: "Owner", tip: "A business owner", shape: "orb" },
      { id: "p2", layer: "people", u: 1.2, v: -0.5, label: "Staff", tip: "Staff, interviewed one role at a time", shape: "orb" },
      { id: "rec", layer: "steps", u: -2.4, v: 0.4, label: "Records", tip: "One structured record per role", shape: "cube" },
      { id: "merge", layer: "steps", u: 1.4, v: -0.4, label: "Merge + gaps", tip: "Separate, inspectable steps", shape: "cube" },
      { id: "map", layer: "output", u: -1.2, v: 0, label: "Process map", tip: "How the work actually runs, each finding tied to who said it", shape: "flat" },
      { id: "human", layer: "output", u: 2.6, v: 0, label: "Reviewer", tip: "A person decides what is causal", shape: "orb" },
    ],
    beats: [
      { caption: "Owner and staff are interviewed, one role at a time.", show: ["p1", "p2"], source: "mass-lead-connect case study: staff interviews, one structured record per role" },
      { caption: "Each interview becomes a structured record.", show: ["rec"], flows: [["p1", "rec"], ["p2", "rec"]], source: "case study: structured output that can be inspected" },
      { caption: "Records are merged and gaps are flagged.", show: ["merge"], flows: [["rec", "merge"]], source: "case study: extraction, merging, and gap detection as separate steps" },
      { caption: "A map of how the work runs is drawn, each finding tied to who said it.", show: ["map"], flows: [["merge", "map"]], source: "case study: map rendering; findings keep their source" },
      { caption: "A person reviews it and decides what is causal.", show: ["human"], flows: [["human", "map"]], source: "case study: a human makes the causal call" },
    ],
  },
  "home-team-education": {
    id: "home-team-education",
    title: "Home Team Education",
    caption: CAPTION,
    layers: [
      { id: "env", label: "ENVIRONMENTS" },
      { id: "api", label: "THE PLATFORM" },
      { id: "surfaces", label: "WHAT PEOPLE USE" },
    ],
    nodes: [
      { id: "site", layer: "surfaces", u: -2.8, v: 0.5, label: "Public site", tip: "The public website", shape: "flat" },
      { id: "admin", layer: "surfaces", u: 0, v: -0.5, label: "Admin", tip: "The admin interface", shape: "flat" },
      { id: "room", layer: "surfaces", u: 2.8, v: 0.5, label: "Data room", tip: "A login-gated data-room surface", shape: "flat" },
      { id: "api", layer: "api", u: 0, v: 0, label: "Authenticated API", tip: "Behind the admin and data-room surfaces", shape: "tall" },
      { id: "dev", layer: "env", u: -2.6, v: 0, label: "dev", tip: "Development environment", shape: "cube" },
      { id: "qa", layer: "env", u: 0, v: 0, label: "QA", tip: "QA environment", shape: "cube" },
      { id: "prod", layer: "env", u: 2.6, v: 0, label: "prod", tip: "Production environment", shape: "cube" },
    ],
    beats: [
      { caption: "A public website.", show: ["site"], source: "projects.ts Home Team Education: public website" },
      { caption: "An authenticated API sits behind the platform.", show: ["api"], flows: [["site", "api"]], source: "projects.ts: authenticated API" },
      { caption: "An admin interface manages it.", show: ["admin"], flows: [["admin", "api"]], source: "projects.ts: admin interface" },
      { caption: "A login-gated data-room surface.", show: ["room"], flows: [["room", "api"]], source: "cv.md: admin and data-room surfaces login-gated" },
      { caption: "Development, QA, and production environments all run.", show: ["dev", "qa", "prod"], flows: [["api", "dev"], ["api", "qa"], ["api", "prod"]], source: "projects.ts: separate dev, QA, and production environments" },
    ],
  },
  system: {
    id: "system",
    title: "How the work fits together",
    caption: "Illustration of how the projects relate to the person who builds them.",
    layers: [
      { id: "me", label: "ME" },
      { id: "tools", label: "TOOLING I BUILD WITH" },
      { id: "products", label: "PRODUCTS AND CLIENT WORK" },
    ],
    nodes: [
      { id: "me", layer: "me", u: 0, v: 0, label: "Mali", tip: "Founder and full-stack engineer", shape: "orb" },
      { id: "clawnoly", layer: "tools", u: 0, v: 0, label: "Clawnoly", tip: "My agent workspace, used daily across repositories", shape: "cube" },
      { id: "km", layer: "products", u: -3.2, v: 0.6, label: "KnowMessenger", tip: "AI workspace over your own notes and files", shape: "cube" },
      { id: "mlc", layer: "products", u: -1.6, v: -0.6, label: "MASS Lab Connect", tip: "Communications and onboarding software", shape: "cube" },
      { id: "th", layer: "products", u: 0, v: 0.6, label: "Token Holder", tip: "Access control and an audit trail for AI agents", shape: "cube" },
      { id: "bto", layer: "products", u: 1.6, v: -0.6, label: "Beat The Odds", tip: "Web and kiosk platform; I am Co-Founder and CTO", shape: "cube" },
      { id: "yt", layer: "products", u: 3.2, v: 0.6, label: "yachttransport.ai", tip: "Client work: quoting and booking platform", shape: "cube" },
    ],
    edges: [
      { from: "me", to: "clawnoly" },
      { from: "clawnoly", to: "km", dashed: true },
      { from: "clawnoly", to: "mlc", dashed: true },
      { from: "clawnoly", to: "bto", dashed: true },
    ],
  },
};

/** Project-page slug to story id, for projects with a grounded story. */
export const projectDiagram: Record<string, string> = {
  knowmessenger: "knowmessenger",
  "token-holder": "token-holder",
  clawnoly: "clawnoly",
  "bto-arcade": "bto-arcade",
  "yachttransport-ai": "yachttransport-ai",
  "ai-voice-receptionist": "ai-voice-receptionist",
  "beat-the-odds": "beat-the-odds",
  "home-team-education": "home-team-education",
  "mass-lead-connect": "mass-lead-connect",
};

export const viewerOrder = [
  "knowmessenger",
  "ai-voice-receptionist",
  "yachttransport-ai",
  "beat-the-odds",
  "bto-arcade",
  "clawnoly",
  "token-holder",
  "mass-lead-connect",
  "home-team-education",
];
