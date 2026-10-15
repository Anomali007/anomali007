import type { PropSpec } from "./props";

/**
 * Visual scenes for the isometric stories. One composed diorama per project:
 * every prop for the whole story sits on one board, and each beat lights the
 * props it is about and animates the action. Beat text lives in
 * content/diagrams.ts; the beat order here must match it.
 */
export type Keyframes = [number, number][];
export type Fly = {
  t: "file" | "card" | "ask" | "answer" | "dot" | "wave";
  from: string;
  to: string;
  n?: number;
  arc?: number;
  delay?: number;
};
export type SceneBeat = {
  lit: string[];
  /** State targets per prop: keyframes of [fractionOfBeat, value]. */
  set?: Record<string, Record<string, Keyframes>>;
  fly?: Fly[];
  say?: { id: string; text: string };
};
export type Pad = { x: number; y: number; w: number; d: number; label: string };
export type Scene = {
  id: string;
  /** Board size in world units. */
  size: number;
  pads: Pad[];
  props: PropSpec[];
  beats: SceneBeat[];
  /** Static links for scenes with no beats (the system map). */
  links?: [string, string, boolean][];
};

/** Screen-right (u) and toward-viewer (v) to world x, y. */
const SC = 0.86;
const VS = 1.55;
const uv = (u: number, v0: number) => {
  const v = v0 * VS;
  return { x: +((u + v) * 0.7071 * SC).toFixed(3), y: +((v - u) * 0.7071 * SC).toFixed(3) };
};
const pad = (u: number, v: number, w: number, d: number, label: string): Pad => ({ ...uv(u, v), w: w * SC, d: d * SC * 1.0, label });
const K = (...k: [number, number][]): Keyframes => k;

export const scenes: Record<string, Scene> = {
  knowmessenger: {
    id: "knowmessenger",
    size: 10.6,
    pads: [pad(-4.6, 0.4, 3.6, 3.6, "YOU"), pad(-0.4, -0.3, 3.4, 3.2, "YOUR VAULT"), pad(4.6, -0.2, 3.4, 4.2, "SHARED")],
    props: [
      { ...uv(-5.4, 1.4), id: "you", kind: "person", h: 1.6, label: "You", tip: "A person with their own notes and files", lab: [-0.1, -0.3] },
      { ...uv(-3.6, 0.2), id: "chat", kind: "laptop", screen: "chat", h: 1.9, label: "AI chat", tip: "Ask questions in plain language", from: 1 },
      { ...uv(-4.6, -1.8), id: "files", kind: "docs", h: 0.8, label: "Notes and files", tip: "Your notes and files", from: 0 },
      { ...uv(-0.6, -0.3), id: "vault", kind: "vault", rot: 0, h: 2.6, label: "Private vault", tip: "Your notes and files, uploaded privately", init: { door: 0 } },
      { ...uv(1.2, 2.3), id: "models", kind: "chip", h: 0.4, label: "Models", tip: "A model suited to each task; bring your own OpenAI or Anthropic key", from: 2 },
      { ...uv(4.8, -1.4), id: "share", kind: "card", v: "link", h: 0.3, label: "Share card", tip: "A public card you can revoke", from: 3, init: { revoked: 0 } },
      { ...uv(4.6, 1.8), id: "export", kind: "crate", h: 1.2, label: "Export / delete", tip: "Take everything out, or delete it all", from: 4, init: { pack: 0 } },
    ],
    beats: [
      { lit: ["you", "files", "vault"], set: { vault: { door: K([0, 1], [0.68, 0]) } }, fly: [{ t: "file", from: "files", to: "vault", n: 3, arc: 1.4 }] },
      { lit: ["you", "chat", "vault"], fly: [{ t: "ask", from: "chat", to: "vault", arc: 1.2 }, { t: "answer", from: "vault", to: "chat", delay: 0.5, arc: 1.2 }], say: { id: "chat", text: "Ask about your own files" } },
      { lit: ["chat", "models"], fly: [{ t: "dot", from: "chat", to: "models", n: 3, arc: 0.8 }], say: { id: "models", text: "Bring your own key" } },
      { lit: ["chat", "share"], set: { share: { revoked: K([0, 0], [0.62, 1]) } }, fly: [{ t: "card", from: "chat", to: "share", arc: 1.3 }], say: { id: "share", text: "Revocable" } },
      { lit: ["vault", "export"], set: { vault: { door: K([0, 1], [0.7, 0]) }, export: { pack: K([0, 0], [0.7, 1]) } }, fly: [{ t: "file", from: "vault", to: "export", n: 3, arc: 1.2 }] },
    ],
  },
  "ai-voice-receptionist": {
    id: "ai-voice-receptionist",
    size: 10.6,
    pads: [pad(-4.6, 1.0, 3.8, 3.4, "THE CALL"), pad(-0.4, -0.2, 6.4, 3.4, "VOICE AI"), pad(4.6, 0.4, 3.6, 4.4, "THE BUSINESS")],
    props: [
      { ...uv(-5.6, 1.6), id: "caller", kind: "person", v: "alt", h: 1.6, label: "Caller", tip: "Someone phoning a service business" },
      { ...uv(-3.4, 1.0), id: "phone", kind: "handset", h: 1.0, label: "Inbound call", tip: "The phone line", init: { ring: 0 } },
      { ...uv(-1.9, -1.2), id: "listen", kind: "chip", h: 0.4, label: "Speech to text", tip: "Listens in real time", from: 1 },
      { ...uv(0.5, 0.6), id: "think", kind: "chip", h: 0.4, label: "Language model", tip: "Decides the reply and what to ask next", from: 2 },
      { ...uv(2.3, -1.0), id: "speak", kind: "chip", h: 0.4, label: "Text to speech", tip: "Answers back in voice", from: 3 },
      { ...uv(5.4, -1.3), id: "appt", kind: "monitor", screen: "calendar", h: 2.3, label: "Appointment", tip: "Routed to the business", from: 4, init: { filled: 0 } },
      { ...uv(4.4, 2.0), id: "lead", kind: "card", v: "brass", h: 0.3, label: "Qualified lead", tip: "The business sees who called and why", from: 4 },
      { ...uv(6.2, 1.4), id: "dash", kind: "monitor", screen: "bars", h: 2.3, label: "Business", tip: "The business dashboard", from: 4 },
    ],
    beats: [
      { lit: ["caller", "phone"], set: { phone: { ring: K([0, 1]) } }, fly: [{ t: "dot", from: "caller", to: "phone", arc: 0.8 }] },
      { lit: ["phone", "listen"], fly: [{ t: "wave", from: "phone", to: "listen", n: 3, arc: 1.0 }] },
      { lit: ["listen", "think"], fly: [{ t: "wave", from: "listen", to: "think", n: 2, arc: 1.0 }, { t: "ask", from: "think", to: "caller", delay: 0.4, arc: 1.5 }], say: { id: "think", text: "Qualifying questions" } },
      { lit: ["think", "speak", "caller"], fly: [{ t: "dot", from: "think", to: "speak", arc: 0.8 }, { t: "wave", from: "speak", to: "caller", n: 2, delay: 0.3, arc: 1.4 }] },
      { lit: ["think", "appt", "lead", "dash"], set: { appt: { filled: K([0, 0], [0.55, 1]) } }, fly: [{ t: "card", from: "think", to: "appt", arc: 1.4 }, { t: "card", from: "think", to: "lead", delay: 0.15, arc: 1.2 }, { t: "dot", from: "lead", to: "dash", delay: 0.5, arc: 1.0 }] },
    ],
  },
  "yachttransport-ai": {
    id: "yachttransport-ai",
    size: 10.6,
    pads: [pad(-4.6, 0.6, 3.8, 4.4, "THE CUSTOMER"), pad(0.2, 0, 3.6, 4.6, "THE PLATFORM"), pad(5.0, 0.2, 3.2, 4.2, "OPERATIONS")],
    props: [
      { ...uv(-5.6, 2.0), id: "cust", kind: "person", h: 1.6, label: "Customer", tip: "Someone shipping a yacht" },
      { ...uv(-3.6, 1.2), id: "laptop", kind: "laptop", screen: "list", h: 1.9, label: "Request", tip: "Asks for a quote", from: 0 },
      { ...uv(-4.4, -1.6), id: "yacht", kind: "yacht", h: 1.8, label: "The yacht", tip: "A yacht to ship", from: 0 },
      { ...uv(-1.2, -0.6), id: "quote", kind: "card", h: 0.3, label: "Quote", tip: "A quote for global yacht shipping", from: 0 },
      { ...uv(0.9, -1.8), id: "pricing", kind: "monitor", screen: "bars", h: 2.3, label: "Pricing", tip: "Calculated by PostgreSQL-backed pricing logic", from: 1, init: { grow: 0.2 } },
      { ...uv(1.6, 1.8), id: "booking", kind: "card", v: "ticket", h: 0.3, label: "Booking", tip: "Booking workflows", from: 3 },
      { ...uv(5.2, -0.6), id: "dash", kind: "monitor", screen: "bars", h: 2.3, label: "Ops dashboard", tip: "Role-based operations dashboard", from: 4, init: { hot: 0, grow: 0.7 } },
    ],
    beats: [
      { lit: ["cust", "laptop", "yacht", "quote"], fly: [{ t: "card", from: "laptop", to: "quote", arc: 1.2 }] },
      { lit: ["quote", "pricing"], set: { pricing: { grow: K([0, 0.15], [0.7, 1]) } }, fly: [{ t: "dot", from: "quote", to: "pricing", n: 3, arc: 1.0 }] },
      { lit: ["quote", "cust"], fly: [{ t: "card", from: "pricing", to: "quote", arc: 1.0 }, { t: "card", from: "quote", to: "cust", delay: 0.45, arc: 1.5 }], say: { id: "quote", text: "Shareable" } },
      { lit: ["quote", "booking"], fly: [{ t: "card", from: "quote", to: "booking", arc: 1.3 }] },
      { lit: ["booking", "dash"], set: { dash: { hot: K([0, 1]), grow: K([0, 0.7], [0.6, 1]) } }, fly: [{ t: "dot", from: "booking", to: "dash", n: 3, arc: 1.2 }] },
    ],
  },
  "beat-the-odds": {
    id: "beat-the-odds",
    size: 10.6,
    pads: [pad(-4.4, 0.4, 4.4, 5.6, "WAYS IN"), pad(0.4, 0.4, 3.6, 3.6, "THE PLATFORM"), pad(5.0, 0.4, 3.4, 5.0, "OPERATIONS")],
    props: [
      { ...uv(-5.4, 1.6), id: "kiosk", kind: "kiosk", h: 2.6, label: "Kiosk", tip: "In-venue kiosk experience" },
      { ...uv(-3.4, -1.8), id: "web", kind: "monitor", screen: "browser", h: 2.3, label: "Web", tip: "Browser experience" },
      { ...uv(-3.2, 2.0), id: "mobile", kind: "phone", h: 1.5, label: "Mobile", tip: "React Native app" },
      { ...uv(0.6, 0.2), id: "core", kind: "server", h: 2.3, label: "Shared platform", tip: "One Next.js monorepo with shared packages", from: 1 },
      { ...uv(5.0, -1.4), id: "admin", kind: "monitor", screen: "bars", h: 2.3, label: "Admin tools", tip: "Operational dashboards", from: 3 },
      { ...uv(4.6, 2.0), id: "ship", kind: "card", v: "brass", h: 0.3, label: "PR previews", tip: "Deployment, end-to-end, and smoke checks", from: 4 },
    ],
    beats: [
      { lit: ["kiosk", "web", "mobile"], fly: [] },
      { lit: ["core", "kiosk", "web", "mobile"], fly: [{ t: "dot", from: "kiosk", to: "core", n: 2, arc: 1.0 }, { t: "dot", from: "web", to: "core", n: 2, delay: 0.1, arc: 1.0 }, { t: "dot", from: "mobile", to: "core", n: 2, delay: 0.2, arc: 1.0 }] },
      { lit: ["core", "web", "kiosk"], fly: [{ t: "dot", from: "core", to: "web", n: 3, arc: 1.0 }, { t: "dot", from: "core", to: "kiosk", n: 3, delay: 0.2, arc: 1.0 }], say: { id: "core", text: "Real time" } },
      { lit: ["admin", "core"], fly: [{ t: "dot", from: "admin", to: "core", n: 3, arc: 1.0 }] },
      { lit: ["ship", "core"], fly: [{ t: "card", from: "ship", to: "core", arc: 1.4 }] },
    ],
  },
  "city-muncher": {
    id: "city-muncher",
    size: 10.6,
    pads: [pad(-4.8, 0.6, 3.6, 4.6, "PICK A CITY"), pad(0.6, 0, 6.8, 6.4, "THE CITY"), pad(5.8, 1.6, 3.0, 4.2, "IN YOUR BROWSER")],
    props: [
      { ...uv(-5.2, 1.2), id: "cities", kind: "docs", h: 0.8, label: "10 playable cities", tip: "Ten playable cities", from: 0 },
      { ...uv(-4.0, -1.6), id: "osm", kind: "card", h: 0.3, label: "OpenStreetMap footprints", tip: "Real building footprints from open map data", from: 1 },
      { ...uv(-1.6, -1.8), id: "b1", kind: "building", h: 2.2, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(0.8, -2.0), id: "b2", kind: "building", v: "alt", h: 3.0, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(3.0, -1.2), id: "b3", kind: "building", h: 1.8, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(-2.2, 0.4), id: "b4", kind: "building", v: "alt", h: 2.6, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(0.2, 0.6), id: "b5", kind: "building", h: 3.4, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(2.4, 1.0), id: "b6", kind: "building", v: "alt", h: 2.0, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(-1.0, 2.4), id: "b7", kind: "building", h: 1.8, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(1.4, 2.8), id: "b8", kind: "building", v: "alt", h: 2.4, tip: "A building from real city geometry", init: { grow: 0, eaten: 0 } },
      { ...uv(-3.2, 2.6), id: "void", kind: "void", h: 0.6, label: "The void", tip: "You steer a void through the streets", from: 2, init: { ox: 0, oy: 0 } },
      { ...uv(6.0, -1.0), id: "browser", kind: "monitor", screen: "browser", h: 2.3, label: "Free, in your browser", tip: "Runs in the browser, free to play", from: 4 },
      { ...uv(6.4, 2.4), id: "cf", kind: "server", h: 2.3, label: "Cloudflare Worker + D1", tip: "Served from a Cloudflare Worker with a D1 database", from: 4 },
    ],
    beats: [
      { lit: ["cities"], fly: [] },
      { lit: ["osm", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8"], set: Object.fromEntries(["b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8"].map((id, i) => [id, { grow: K([0, 0], [0.12 + i * 0.07, 0], [0.3 + i * 0.07, 1]) }])), fly: [{ t: "card", from: "osm", to: "b2", arc: 1.4 }] },
      { lit: ["void"], set: { void: { ox: K([0, 0], [1, 2.0]), oy: K([0, 0], [1, -1.4]) } }, say: { id: "void", text: "Steer through the streets" } },
      { lit: ["void", "b4", "b5", "b1", "b2"], set: { void: { ox: K([0, 2.0], [0.35, 3.4], [0.7, 4.8], [1, 5.4]), oy: K([0, -1.4], [0.35, -3.0], [0.7, -3.6], [1, -3.2]) }, b4: { eaten: K([0, 0], [0.18, 1]) }, b5: { eaten: K([0, 0], [0.3, 1]) }, b1: { eaten: K([0, 0], [0.5, 1]) }, b2: { eaten: K([0, 0], [0.7, 1]) } }, say: { id: "void", text: "Swallow it block by block" } },
      { lit: ["browser", "cf"], fly: [{ t: "dot", from: "cf", to: "browser", n: 3, arc: 1.2 }] },
    ],
  },
  clawnoly: {
    id: "clawnoly",
    size: 10.6,
    pads: [pad(-5.0, 0.2, 2.8, 6.0, "CODING AGENTS"), pad(-1.8, 0.2, 3.4, 6.2, "TERMINAL SESSIONS"), pad(2.0, -1.2, 3.0, 3.0, "DECISIONS"), pad(5.0, 1.2, 3.0, 3.6, "YOU")],
    props: [
      { ...uv(-5.6, -2.4), id: "a1", kind: "bot", h: 1.7, label: "Agent", tip: "A coding agent", from: 0 },
      { ...uv(-5.4, 0.0), id: "a2", kind: "bot", h: 1.7, label: "Agent", tip: "A coding agent", from: 0 },
      { ...uv(-5.2, 2.4), id: "a3", kind: "bot", h: 1.7, label: "Agent", tip: "A coding agent", from: 0 },
      { ...uv(-2.2, -2.4), id: "t1", kind: "laptop", screen: "terminal", h: 1.9, tip: "A persistent terminal session", from: 1 },
      { ...uv(-2.0, 0.0), id: "t2", kind: "laptop", screen: "terminal", h: 1.9, label: "Terminal", tip: "A persistent terminal session", from: 1, init: { ask: 0 } },
      { ...uv(-1.8, 2.4), id: "t3", kind: "laptop", screen: "terminal", h: 1.9, tip: "A persistent terminal session", from: 1 },
      { ...uv(2.0, -1.4), id: "queue", kind: "tray", h: 0.7, label: "Decision queue", tip: "Decisions that need a person land here", from: 2, init: { count: 0, hot: 0 } },
      { ...uv(5.2, 1.4), id: "human", kind: "person", v: "alt", h: 1.6, label: "You", tip: "The person who decides", from: 4 },
      { ...uv(4.0, 2.4), id: "ok", kind: "check", h: 1.6, tip: "Approved", from: 4 },
    ],
    beats: [
      { lit: ["a1", "a2", "a3"], fly: [] },
      { lit: ["a1", "a2", "a3", "t1", "t2", "t3"], fly: [{ t: "dot", from: "a1", to: "t1", n: 2, arc: 0.9 }, { t: "dot", from: "a2", to: "t2", n: 2, delay: 0.1, arc: 0.9 }, { t: "dot", from: "a3", to: "t3", n: 2, delay: 0.2, arc: 0.9 }] },
      { lit: ["t2", "queue"], set: { t2: { ask: K([0, 1]) } }, fly: [{ t: "card", from: "t2", to: "queue", arc: 1.4 }], say: { id: "t2", text: "Needs a decision" } },
      { lit: ["queue"], set: { t2: { ask: K([0, 1]) }, queue: { count: K([0, 1], [0.4, 2]), hot: K([0, 1]) } }, say: { id: "queue", text: "Waiting for a person" } },
      { lit: ["human", "queue", "t2", "ok"], set: { queue: { count: K([0, 2], [0.55, 0]), hot: K([0, 1], [0.5, 0]) }, t2: { ask: K([0, 1], [0.6, 0]) } }, fly: [{ t: "dot", from: "human", to: "queue", arc: 1.2 }, { t: "dot", from: "queue", to: "t2", delay: 0.55, arc: 1.2 }] },
    ],
  },
  "token-holder": {
    id: "token-holder",
    size: 10.6,
    pads: [pad(-4.8, 0.6, 3.4, 4.6, "THE AI AGENT"), pad(-0.4, 0.2, 5.0, 5.2, "TOKEN HOLDER"), pad(5.0, 0.2, 3.6, 5.2, "THE DATA")],
    props: [
      { ...uv(-5.6, 1.2), id: "agent", kind: "bot", h: 1.7, label: "AI agent", tip: "An agent that needs some data" },
      { ...uv(-0.6, -0.2), id: "gate", kind: "gate", h: 3.0, label: "Token Holder", tip: "Sits between agents and data", init: { open: 0 }, from: 1 },
      { ...uv(-2.2, 2.4), id: "grant", kind: "card", v: "brass", h: 0.3, label: "Scoped grant", tip: "What this agent may read", from: 1 },
      { ...uv(0.8, 2.6), id: "log", kind: "ledger", h: 0.4, label: "Audit log", tip: "Every read and write is logged and tamper-evident", from: 3, init: { entries: 2 } },
      { ...uv(5.2, -1.4), id: "data", kind: "crate", h: 1.2, label: "Allowed data", tip: "Only what the grant covers", from: 2, init: { pack: 1 } },
      { ...uv(5.4, 1.8), id: "other", kind: "crate", v: "locked", h: 1.2, label: "Everything else", tip: "Stays out of reach", from: 2, init: { pack: 1 } },
    ],
    beats: [
      { lit: ["agent"], fly: [{ t: "ask", from: "agent", to: "gate", arc: 1.4 }], say: { id: "agent", text: "I need some data" } },
      { lit: ["agent", "gate", "grant"], set: { gate: { open: K([0, 0], [0.45, 1]) } }, fly: [{ t: "card", from: "grant", to: "agent", delay: 0.45, arc: 1.4 }] },
      { lit: ["agent", "data"], set: { gate: { open: K([0, 1]) } }, fly: [{ t: "file", from: "data", to: "agent", n: 3, arc: 1.4 }] },
      { lit: ["gate", "log"], set: { gate: { open: K([0, 1]) }, log: { entries: K([0, 2], [0.4, 4], [0.75, 6]) } }, fly: [{ t: "dot", from: "gate", to: "log", n: 3, arc: 1.0 }] },
    ],
  },
  "mass-lead-connect": {
    id: "mass-lead-connect",
    size: 10.6,
    pads: [pad(-4.8, 0.8, 3.6, 5.0, "THE INTERVIEWS"), pad(-0.2, 0, 4.2, 5.0, "THE WORK"), pad(5.0, 0.4, 3.6, 5.0, "THE RESULT")],
    props: [
      { ...uv(-5.8, 0.0), id: "owner", kind: "person", h: 1.6, label: "Owner", tip: "A business owner" },
      { ...uv(-4.2, 2.2), id: "staff", kind: "person", v: "alt", h: 1.6, label: "Staff", tip: "Staff, interviewed one role at a time" },
      { ...uv(-1.8, -1.6), id: "records", kind: "docs", v: "few", h: 0.8, label: "Records", tip: "One structured record per role", from: 1 },
      { ...uv(0.6, 1.2), id: "merge", kind: "chip", h: 0.4, label: "Merge + gaps", tip: "Separate, inspectable steps", from: 2 },
      { ...uv(5.2, -1.4), id: "map", kind: "monitor", screen: "map", h: 2.3, label: "Process map", tip: "How the work actually runs, each finding tied to who said it", from: 3, init: { hot: 0 } },
      { ...uv(5.4, 2.0), id: "reviewer", kind: "person", h: 1.6, label: "Reviewer", tip: "A person decides what is causal", from: 4 },
      { ...uv(4.0, 3.0), id: "ok", kind: "check", h: 1.6, tip: "Reviewed", from: 4 },
    ],
    beats: [
      { lit: ["owner", "staff"], fly: [{ t: "ask", from: "owner", to: "staff", arc: 1.2 }, { t: "answer", from: "staff", to: "owner", delay: 0.5, arc: 1.2 }] },
      { lit: ["owner", "staff", "records"], fly: [{ t: "file", from: "owner", to: "records", n: 2, arc: 1.3 }, { t: "file", from: "staff", to: "records", n: 2, delay: 0.2, arc: 1.3 }] },
      { lit: ["records", "merge"], fly: [{ t: "dot", from: "records", to: "merge", n: 3, arc: 1.0 }] },
      { lit: ["merge", "map"], set: { map: { hot: K([0, 0], [0.7, 1]) } }, fly: [{ t: "card", from: "merge", to: "map", arc: 1.4 }] },
      { lit: ["reviewer", "map", "ok"], set: { map: { hot: K([0, 1]) } }, fly: [{ t: "dot", from: "reviewer", to: "map", n: 2, arc: 1.3 }] },
    ],
  },
  "home-team-education": {
    id: "home-team-education",
    size: 10.6,
    pads: [pad(-4.6, 0.2, 4.4, 6.4, "WHAT PEOPLE USE"), pad(0.0, 0.2, 3.0, 3.2, "THE PLATFORM"), pad(4.6, 0.4, 4.4, 6.2, "ENVIRONMENTS")],
    props: [
      { ...uv(-5.4, -2.4), id: "site", kind: "monitor", screen: "browser", h: 2.3, label: "Public site", tip: "The public website" },
      { ...uv(-4.6, 0.4), id: "admin", kind: "monitor", screen: "list", h: 2.3, label: "Admin", tip: "The admin interface", from: 2 },
      { ...uv(-4.0, 2.8), id: "room", kind: "vault", h: 2.6, label: "Data room", tip: "A login-gated data-room surface", from: 3, init: { door: 0 } },
      { ...uv(0.2, 0.2), id: "api", kind: "server", h: 2.3, label: "Authenticated API", tip: "Behind the admin and data-room surfaces", from: 1 },
      { ...uv(4.4, -2.0), id: "dev", kind: "tile", label: "dev", h: 0.3, tip: "Development environment", from: 4 },
      { ...uv(5.2, 0.4), id: "qa", kind: "tile", label: "QA", h: 0.3, tip: "QA environment", from: 4 },
      { ...uv(4.6, 2.8), id: "prod", kind: "tile", v: "prod", label: "prod", h: 0.3, tip: "Production environment", from: 4 },
    ],
    beats: [
      { lit: ["site"], fly: [] },
      { lit: ["site", "api"], fly: [{ t: "dot", from: "site", to: "api", n: 3, arc: 1.0 }] },
      { lit: ["admin", "api"], fly: [{ t: "dot", from: "admin", to: "api", n: 3, arc: 1.0 }] },
      { lit: ["room", "api"], set: { room: { door: K([0, 0], [0.5, 1]) } }, fly: [{ t: "dot", from: "room", to: "api", n: 3, arc: 1.0 }] },
      { lit: ["api", "dev", "qa", "prod"], fly: [{ t: "dot", from: "api", to: "dev", arc: 1.0 }, { t: "dot", from: "api", to: "qa", delay: 0.15, arc: 1.0 }, { t: "dot", from: "api", to: "prod", delay: 0.3, arc: 1.0 }] },
    ],
  },
  system: {
    id: "system",
    size: 10.6,
    pads: [pad(-5.0, 0.8, 3.0, 4.4, "ME"), pad(-2.0, 0.4, 3.2, 4.4, "TOOLS I BUILD WITH"), pad(3.6, 0.0, 6.2, 6.8, "PRODUCTS AND CLIENT WORK")],
    props: [
      { ...uv(-5.0, 0.6), id: "me", kind: "person", h: 1.6, label: "Mali", tip: "Founder and full-stack engineer" },
      { ...uv(-1.8, 0.8), id: "clawnoly", kind: "laptop", screen: "terminal", h: 1.9, label: "Clawnoly", tip: "My agent workspace, used daily across repositories" },
      { ...uv(1.6, -2.4), id: "km", kind: "laptop", screen: "chat", h: 1.9, label: "KnowMessenger", tip: "AI workspace over your own notes and files" },
      { ...uv(4.0, -2.0), id: "mlc", kind: "monitor", screen: "map", h: 2.3, label: "MASS Lab Connect", tip: "Communications and onboarding software" },
      { ...uv(2.0, 0.2), id: "th", kind: "gate", h: 3.0, label: "Token Holder", tip: "Access control and an audit trail for AI agents" },
      { ...uv(5.2, 1.0), id: "bto", kind: "kiosk", h: 2.6, label: "Beat The Odds", tip: "Web and kiosk platform; I am Co-Founder and CTO" },
      { ...uv(1.8, 3.0), id: "yt", kind: "yacht", h: 1.8, label: "yachttransport.ai", tip: "Client work: quoting and booking platform" },
    ],
    beats: [],
    links: [
      ["me", "clawnoly", false],
      ["clawnoly", "km", true],
      ["clawnoly", "mlc", true],
      ["clawnoly", "bto", true],
    ],
  },
};
