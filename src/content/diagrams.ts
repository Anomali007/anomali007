/**
 * Text for the isometric stories. Each step has a short plain-English title,
 * a one-line explanation, and a `source` recording where it comes from (the
 * CV, the live site, or this site's own project copy). Nothing here states
 * users, customers, plays, throughput, revenue, or outcomes. The visuals for
 * each story live in components/motion/scenes.ts and must keep the same beat
 * order.
 */
export type Beat = { title: string; caption: string; source: string };
export type Story = { id: string; title: string; caption: string; beats: Beat[] };

const CAPTION = "Illustration of how it works for the person using it.";

export const diagrams: Record<string, Story> = {
  knowmessenger: {
    id: "knowmessenger",
    title: "KnowMessenger",
    caption: CAPTION,
    beats: [
      { title: "Drop in your files", caption: "Notes and files go into your private vault.", source: "cv.md KnowMessenger bank: personal-vault web app, presigned private uploads" },
      { title: "Ask, and get answers from your own files", caption: "Ask a question in the AI chat. The answer is about your own files.", source: "cv.md: AI chat over the user's own notes and files" },
      { title: "A model for each task", caption: "Each task gets a model suited to it: a small fast model for titles, vision models for images, a default model for chat. Bring your own OpenAI or Anthropic key.", source: "cv.md KnowMessenger: Multi-model layer (verified in code)" },
      { title: "Share, then revoke", caption: "Share a card, and revoke the link whenever you want.", source: "cv.md: public revocable share cards" },
      { title: "Export or delete everything", caption: "Take it all out, or delete it, across every data store.", source: "cv.md: count-enforced account export and delete spanning its data stores" },
    ],
  },
  "ai-voice-receptionist": {
    id: "ai-voice-receptionist",
    title: "AI Voice Receptionist",
    caption: CAPTION,
    beats: [
      { title: "A call comes in", caption: "Someone phones a service business.", source: "cv.md: inbound call handling for a paying business" },
      { title: "The AI listens live", caption: "It answers and listens in real time.", source: "cv.md: Vapi real-time STT to LLM to TTS pipeline" },
      { title: "It asks the right questions", caption: "A language model decides the reply and asks qualifying questions.", source: "cv.md: lead qualification" },
      { title: "It answers in voice", caption: "The reply is spoken back to the caller.", source: "cv.md: real-time STT to LLM to TTS pipeline" },
      { title: "The business gets the lead", caption: "The business gets a qualified lead and a routed appointment.", source: "cv.md: lead qualification and appointment routing" },
    ],
  },
  "yachttransport-ai": {
    id: "yachttransport-ai",
    title: "yachttransport.ai",
    caption: CAPTION,
    beats: [
      { title: "Ask for a quote", caption: "A customer asks for a quote to ship a yacht.", source: "projects.ts yachttransport.ai: quoting platform for global yacht shipping" },
      { title: "Pricing is calculated", caption: "Pricing comes from PostgreSQL-backed pricing logic.", source: "cv.md: Postgres-backed pricing logic and data models" },
      { title: "Share the quote", caption: "The quote can be shared.", source: "cv.md: quote sharing" },
      { title: "Confirm the booking", caption: "A booking is confirmed.", source: "cv.md: booking workflows" },
      { title: "Operations take over", caption: "The role-based operations dashboard picks it up.", source: "cv.md: role-based dashboards" },
    ],
  },
  "beat-the-odds": {
    id: "beat-the-odds",
    title: "Beat The Odds",
    caption: CAPTION,
    beats: [
      { title: "Three ways in", caption: "Kiosk, web, and mobile.", source: "cv.md: web and kiosk experiences; mobile confirmed by Mali" },
      { title: "One shared platform", caption: "They all run on one shared platform.", source: "cv.md: Next.js monorepo and core platform systems" },
      { title: "Real-time games", caption: "The games run in real time.", source: "cv.md: real-time fantasy sports network" },
      { title: "Run the operation", caption: "Admin tooling and dashboards run the operation.", source: "cv.md: admin tooling and operational dashboards" },
      { title: "Ship with confidence", caption: "Every change goes through PR previews and smoke checks.", source: "cv.md: deployment, end-to-end, PR preview, and smoke-check workflows" },
    ],
  },
  "city-muncher": {
    id: "city-muncher",
    title: "City Muncher",
    caption: CAPTION,
    beats: [
      { title: "Pick a city", caption: "There are ten playable cities.", source: "Mali's resume line (10 playable cities) via coordinator" },
      { title: "Real streets and buildings", caption: "Building footprints come from OpenStreetMap open data and become a 3D city.", source: "Mali via coordinator: OpenStreetMap footprints, real city geometry" },
      { title: "Steer the void", caption: "You steer a void through real downtown streets.", source: "citymuncher.com page description" },
      { title: "Swallow the city", caption: "It swallows the city, block by block.", source: "citymuncher.com page description" },
      { title: "Play free in your browser", caption: "Free in the browser, served from a Cloudflare Worker with a D1 database.", source: "citymuncher.com page description; Mali's resume line" },
    ],
  },
  clawnoly: {
    id: "clawnoly",
    title: "Clawnoly",
    caption: CAPTION,
    beats: [
      { title: "Spawn several agents", caption: "Start several coding agents from one workspace.", source: "cv.md Clawnoly: agent spawn through MCP tools" },
      { title: "Each gets its own terminal", caption: "Each works in its own persistent terminal session, streaming back.", source: "cv.md: spawn, stream, send; persistent sessions (Clawnoly page)" },
      { title: "One needs a decision", caption: "An agent reaches something only a person should decide.", source: "cv.md: human decision queue" },
      { title: "It waits for you", caption: "The decision lands in the human decision queue.", source: "cv.md: human decision queue" },
      { title: "You decide, work continues", caption: "The person decides, and the agent carries on.", source: "Clawnoly page: decisions requiring a person enter a dedicated queue" },
    ],
  },
  "token-holder": {
    id: "token-holder",
    title: "Token Holder",
    caption: CAPTION,
    beats: [
      { title: "An agent asks for data", caption: "An AI agent asks for some data.", source: "cv.md Token Holder: data-access and audit layer between AI agents and data" },
      { title: "It gets a scoped grant", caption: "Token Holder gives it a scoped grant.", source: "cv.md: grant plane; identity levels" },
      { title: "It reads only what is allowed", caption: "The agent reads only what the grant allows.", source: "cv.md: data-access layer" },
      { title: "Everything is logged", caption: "Every read and write is logged and tamper-evident.", source: "cv.md: audit plane; tamper-evident wording" },
    ],
  },
  "mass-lead-connect": {
    id: "mass-lead-connect",
    title: "MASS Lab Connect",
    caption: CAPTION,
    beats: [
      { title: "Interview the people", caption: "Owner and staff are interviewed, one role at a time.", source: "mass-lead-connect case study: staff interviews, one structured record per role" },
      { title: "Turn answers into records", caption: "Each interview becomes a structured record.", source: "case study: structured output that can be inspected" },
      { title: "Merge and flag gaps", caption: "Records are merged and gaps are flagged.", source: "case study: extraction, merging, and gap detection as separate steps" },
      { title: "Draw the map", caption: "A map of how the work runs is drawn, each finding tied to who said it.", source: "case study: map rendering; findings keep their source" },
      { title: "A person reviews it", caption: "A person decides what is causal.", source: "case study: a human makes the causal call" },
    ],
  },
  "home-team-education": {
    id: "home-team-education",
    title: "Home Team Education",
    caption: CAPTION,
    beats: [
      { title: "A public website", caption: "The public face of the platform.", source: "projects.ts Home Team Education: public website" },
      { title: "An authenticated API", caption: "An authenticated API sits behind the platform.", source: "projects.ts: authenticated API" },
      { title: "An admin interface", caption: "Staff manage the platform from an admin interface.", source: "projects.ts: admin interface" },
      { title: "A login-gated data room", caption: "A data-room surface behind a login.", source: "cv.md: admin and data-room surfaces login-gated" },
      { title: "Three environments", caption: "Development, QA, and production environments all run.", source: "projects.ts: separate dev, QA, and production environments" },
    ],
  },
  system: {
    id: "system",
    title: "How the work fits together",
    caption: "Illustration of how the projects relate to the person who builds them.",
    beats: [],
  },
};

/** Project-page slug to story id, for projects with a grounded story. */
export const projectDiagram: Record<string, string> = {
  knowmessenger: "knowmessenger",
  "city-muncher": "city-muncher",
  "token-holder": "token-holder",
  clawnoly: "clawnoly",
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
  "city-muncher",
  "beat-the-odds",
  "clawnoly",
  "token-holder",
  "mass-lead-connect",
  "home-team-education",
];
