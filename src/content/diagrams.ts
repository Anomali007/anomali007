/**
 * Isometric architecture illustrations. Every label and tooltip is drawn from
 * the CV or from this site's own case-study and project copy. Nothing here
 * states users, customers, throughput, or revenue. Nodes are placed by (u, v):
 * u runs left to right across the platform, v runs back to front.
 */
export type IsoLayer = { id: string; label: string };
export type IsoNode = {
  id: string;
  layer: string;
  u: number;
  v: number;
  label: string;
  tip: string;
};
export type IsoEdge = { from: string; to: string; dashed?: boolean };
export type IsoDiagram = {
  id: string;
  title: string;
  caption: string;
  /** Bottom layer first. */
  layers: IsoLayer[];
  nodes: IsoNode[];
  edges: IsoEdge[];
};

const CAPTION = "Illustration of the architecture.";

export const diagrams: Record<string, IsoDiagram> = {
  knowmessenger: {
    id: "knowmessenger",
    title: "KnowMessenger",
    caption: CAPTION,
    layers: [
      { id: "delivery", label: "DELIVERY" },
      { id: "data", label: "DATA" },
      { id: "app", label: "APP + IDENTITY" },
      { id: "client", label: "CLIENT" },
    ],
    nodes: [
      { id: "ci", layer: "delivery", u: -1.6, v: 0.6, label: "CodeBuild CI", tip: "PR-gated: sharded Playwright e2e, vitest, and typecheck" },
      { id: "sst", layer: "delivery", u: 1.6, v: -0.6, label: "SST v3", tip: "Infrastructure as code on AWS" },
      { id: "dynamo", layer: "data", u: -2.4, v: 0.6, label: "DynamoDB", tip: "Single-table design" },
      { id: "s3", layer: "data", u: 0, v: 0.6, label: "S3 uploads", tip: "Presigned private uploads" },
      { id: "inv", layer: "data", u: 2.4, v: -0.6, label: "Inventory", tip: "Data inventory: one shared list drives both export and deletion" },
      { id: "cognito", layer: "app", u: -2.4, v: -0.6, label: "Cognito", tip: "Google and Apple federated sign-in" },
      { id: "next", layer: "app", u: -0.5, v: 0.6, label: "Next.js 16 app", tip: "React 19 and AI SDK 6" },
      { id: "gate", layer: "app", u: 1.3, v: -0.6, label: "Entitlement", tip: "Entitlement gate: entitled, not entitled, or unknown" },
      { id: "bedrock", layer: "app", u: 2.9, v: 0.6, label: "Bedrock", tip: "AWS Bedrock models, called through the AI SDK" },
      { id: "browser", layer: "client", u: 0, v: 0, label: "Browser", tip: "Vault tree, AI chat, and lenses over your own files" },
    ],
    edges: [
      { from: "browser", to: "cognito" },
      { from: "browser", to: "next" },
      { from: "next", to: "gate" },
      { from: "next", to: "bedrock" },
      { from: "next", to: "dynamo" },
      { from: "browser", to: "s3" },
      { from: "inv", to: "dynamo" },
      { from: "ci", to: "next", dashed: true },
    ],
  },
  "token-holder": {
    id: "token-holder",
    title: "Token Holder",
    caption: CAPTION,
    layers: [
      { id: "audit", label: "AUDIT" },
      { id: "data", label: "DATA" },
      { id: "api", label: "SERVER" },
      { id: "clients", label: "CLIENTS" },
    ],
    nodes: [
      { id: "chain", layer: "audit", u: -1.6, v: 0, label: "Hash chain", tip: "SHA-256 chained: each record holds the previous hash" },
      { id: "export", layer: "audit", u: 1.8, v: 0, label: "Signed export", tip: "Ed25519-signed, checkable with the public key alone" },
      { id: "pg", layer: "data", u: -2, v: 0.6, label: "Postgres RLS", tip: "Row-level security forced on tenant tables" },
      { id: "vault", layer: "data", u: 1.6, v: -0.6, label: "Token vault", tip: "AES-GCM, with optional KMS wrapping" },
      { id: "axum", layer: "api", u: 0, v: 0, label: "Rust / axum", tip: "Consumer bearer, then agent signature, then audited request" },
      { id: "mcp", layer: "clients", u: -2.4, v: 0.6, label: "MCP server", tip: "MCP tools for agents" },
      { id: "wallet", layer: "clients", u: 0, v: -0.6, label: "Tauri wallet", tip: "Desktop wallet" },
      { id: "cli", layer: "clients", u: 2.4, v: 0.6, label: "CLI", tip: "Command-line client" },
    ],
    edges: [
      { from: "mcp", to: "axum" },
      { from: "wallet", to: "axum" },
      { from: "cli", to: "axum" },
      { from: "axum", to: "pg" },
      { from: "axum", to: "vault" },
      { from: "axum", to: "chain" },
      { from: "chain", to: "export" },
    ],
  },
  clawnoly: {
    id: "clawnoly",
    title: "Clawnoly",
    caption: CAPTION,
    layers: [
      { id: "agents", label: "CODING AGENTS" },
      { id: "service", label: "SERVICE" },
      { id: "desktop", label: "DESKTOP APP" },
    ],
    nodes: [
      { id: "a1", layer: "agents", u: -2.4, v: 0.6, label: "Agent", tip: "A coding agent working in a repository" },
      { id: "a2", layer: "agents", u: 0, v: -0.6, label: "Agent", tip: "A coding agent working in a repository" },
      { id: "a3", layer: "agents", u: 2.4, v: 0.6, label: "Agent", tip: "A coding agent working in a repository" },
      { id: "mcp", layer: "service", u: -1.8, v: -0.4, label: "MCP tools", tip: "Agents spawn, stream, and send messages" },
      { id: "axum", layer: "service", u: 1.8, v: 0.4, label: "Axum service", tip: "The HTTP service behind the desktop app" },
      { id: "term", layer: "desktop", u: -2, v: 0.6, label: "Terminal sessions", tip: "Persistent sessions grouped in a React and Tauri app" },
      { id: "queue", layer: "desktop", u: 1.8, v: -0.6, label: "Decision queue", tip: "Decisions that need a person land here" },
    ],
    edges: [
      { from: "a1", to: "mcp" },
      { from: "a2", to: "mcp" },
      { from: "a3", to: "mcp" },
      { from: "mcp", to: "axum" },
      { from: "axum", to: "term" },
      { from: "axum", to: "queue" },
    ],
  },
  "bto-arcade": {
    id: "bto-arcade",
    title: "City Muncher and Ball Pit",
    caption: CAPTION,
    layers: [
      { id: "host", label: "BEAT THE ODDS CODEBASE" },
      { id: "logic", label: "SHARED LOGIC" },
      { id: "render", label: "RENDERERS" },
    ],
    nodes: [
      { id: "mono", layer: "host", u: 0, v: 0, label: "Next.js monorepo", tip: "The arcade lives within the Beat The Odds codebase" },
      { id: "engine", layer: "logic", u: -1.4, v: 0, label: "Game engines", tip: "Shared TypeScript modules with deterministic behavior" },
      { id: "types", layer: "logic", u: 1.8, v: 0, label: "Shared TypeScript", tip: "Game logic kept apart from drawing code" },
      { id: "muncher", layer: "render", u: -1.8, v: 0.5, label: "City Muncher", tip: "A muncher walks a street grid" },
      { id: "pit", layer: "render", u: 1.8, v: -0.5, label: "Ball Pit", tip: "A second game on the same engine pattern" },
    ],
    edges: [
      { from: "mono", to: "engine" },
      { from: "mono", to: "types" },
      { from: "engine", to: "muncher" },
      { from: "engine", to: "pit" },
      { from: "types", to: "pit" },
    ],
  },
  "yachttransport-ai": {
    id: "yachttransport-ai",
    title: "yachttransport.ai",
    caption: CAPTION,
    layers: [
      { id: "delivery", label: "DELIVERY" },
      { id: "data", label: "DATA" },
      { id: "app", label: "WORKFLOWS" },
      { id: "client", label: "ROLES" },
    ],
    nodes: [
      { id: "ci", layer: "delivery", u: -1.6, v: 0, label: "CI checks", tip: "Shipped with CI checks and PR discipline" },
      { id: "mig", layer: "delivery", u: 1.8, v: 0, label: "DB migrations", tip: "Automated database migrations" },
      { id: "pg", layer: "data", u: 0, v: 0, label: "PostgreSQL", tip: "Pricing logic and data models" },
      { id: "quote", layer: "app", u: -2.4, v: 0.6, label: "Quoting", tip: "Quotes for global yacht shipping" },
      { id: "share", layer: "app", u: 0, v: -0.6, label: "Quote sharing", tip: "Quotes can be shared" },
      { id: "book", layer: "app", u: 2.4, v: 0.6, label: "Booking", tip: "Booking workflows" },
      { id: "dash", layer: "client", u: 0, v: 0, label: "Role dashboards", tip: "Role-based operations and admin dashboards" },
    ],
    edges: [
      { from: "dash", to: "quote" },
      { from: "dash", to: "share" },
      { from: "dash", to: "book" },
      { from: "quote", to: "pg" },
      { from: "book", to: "pg" },
      { from: "mig", to: "pg", dashed: true },
      { from: "ci", to: "mig", dashed: true },
    ],
  },
  "ai-voice-receptionist": {
    id: "ai-voice-receptionist",
    title: "AI Voice Receptionist",
    caption: CAPTION,
    layers: [
      { id: "business", label: "BUSINESS" },
      { id: "pipeline", label: "REAL-TIME PIPELINE (VAPI)" },
      { id: "call", label: "CALL" },
    ],
    nodes: [
      { id: "lead", layer: "business", u: -1.8, v: 0, label: "Lead qualification", tip: "Qualifies inbound leads" },
      { id: "route", layer: "business", u: 1.8, v: 0, label: "Appointment routing", tip: "Routes appointments for a service business" },
      { id: "stt", layer: "pipeline", u: -2.6, v: 0.5, label: "Speech to text", tip: "Real-time speech-to-text" },
      { id: "llm", layer: "pipeline", u: 0, v: -0.5, label: "Language model", tip: "Decides the reply and the next step" },
      { id: "tts", layer: "pipeline", u: 2.6, v: 0.5, label: "Text to speech", tip: "Speaks the reply back to the caller" },
      { id: "caller", layer: "call", u: 0, v: 0, label: "Inbound call", tip: "A caller phones a service business" },
    ],
    edges: [
      { from: "caller", to: "stt" },
      { from: "stt", to: "llm" },
      { from: "llm", to: "tts" },
      { from: "tts", to: "caller" },
      { from: "llm", to: "lead" },
      { from: "llm", to: "route" },
    ],
  },
  "beat-the-odds": {
    id: "beat-the-odds",
    title: "Beat The Odds",
    caption: CAPTION,
    layers: [
      { id: "delivery", label: "DELIVERY" },
      { id: "packages", label: "SHARED PACKAGES" },
      { id: "app", label: "NEXT.JS MONOREPO" },
      { id: "client", label: "EXPERIENCES" },
    ],
    nodes: [
      { id: "gha", layer: "delivery", u: -1.8, v: 0, label: "GitHub Actions", tip: "PR previews, end-to-end, and smoke checks" },
      { id: "sst", layer: "delivery", u: 1.8, v: 0, label: "SST on AWS", tip: "Deployment workflows" },
      { id: "pkg", layer: "packages", u: 0, v: 0, label: "Shared packages", tip: "Shared TypeScript application packages" },
      { id: "web", layer: "app", u: -1.8, v: -0.5, label: "Web app", tip: "The web experience" },
      { id: "admin", layer: "app", u: 1.8, v: 0.5, label: "Admin tooling", tip: "Operational dashboards" },
      { id: "kiosk", layer: "client", u: -2.4, v: 0.6, label: "Kiosk", tip: "In-venue kiosk experience" },
      { id: "webc", layer: "client", u: 0, v: -0.6, label: "Web", tip: "Browser experience" },
      { id: "mobile", layer: "client", u: 2.4, v: 0.6, label: "React Native", tip: "Mobile app" },
    ],
    edges: [
      { from: "kiosk", to: "web" },
      { from: "webc", to: "web" },
      { from: "mobile", to: "web" },
      { from: "web", to: "pkg" },
      { from: "admin", to: "pkg" },
      { from: "gha", to: "sst", dashed: true },
    ],
  },
  "home-team-education": {
    id: "home-team-education",
    title: "Home Team Education",
    caption: CAPTION,
    layers: [
      { id: "env", label: "ENVIRONMENTS" },
      { id: "fn", label: "FUNCTIONS" },
      { id: "api", label: "API" },
      { id: "surface", label: "SURFACES" },
    ],
    nodes: [
      { id: "dev", layer: "env", u: -2.2, v: 0, label: "dev", tip: "Development environment" },
      { id: "qa", layer: "env", u: 0, v: 0, label: "QA", tip: "QA environment" },
      { id: "prod", layer: "env", u: 2.2, v: 0, label: "prod", tip: "Production environment" },
      { id: "d1", layer: "fn", u: -3, v: 0.5, label: "Domain 1", tip: "About 80 handlers split into 5 domain packages" },
      { id: "d2", layer: "fn", u: -1.5, v: -0.5, label: "Domain 2", tip: "About 80 handlers split into 5 domain packages" },
      { id: "d3", layer: "fn", u: 0, v: 0.5, label: "Domain 3", tip: "About 80 handlers split into 5 domain packages" },
      { id: "d4", layer: "fn", u: 1.5, v: -0.5, label: "Domain 4", tip: "About 80 handlers split into 5 domain packages" },
      { id: "d5", layer: "fn", u: 3, v: 0.5, label: "Domain 5", tip: "About 80 handlers split into 5 domain packages" },
      { id: "apin", layer: "api", u: 0, v: 0, label: "Authenticated API", tip: "Authenticated API on AWS" },
      { id: "pub", layer: "surface", u: -2.4, v: 0.6, label: "Public site", tip: "Public website" },
      { id: "adm", layer: "surface", u: 0, v: -0.6, label: "Admin", tip: "Admin interface" },
      { id: "room", layer: "surface", u: 2.4, v: 0.6, label: "Data room", tip: "Data-room surface" },
    ],
    edges: [
      { from: "pub", to: "apin" },
      { from: "adm", to: "apin" },
      { from: "room", to: "apin" },
      { from: "apin", to: "d1" },
      { from: "apin", to: "d3" },
      { from: "apin", to: "d5" },
      { from: "d2", to: "prod", dashed: true },
    ],
  },
  "mass-lead-connect": {
    id: "mass-lead-connect",
    title: "MASS Lab Connect",
    caption: CAPTION,
    layers: [
      { id: "platform", label: "PLATFORM (AWS / SST)" },
      { id: "pipeline", label: "OPERATIONS MAP PIPELINE" },
      { id: "input", label: "INPUT + REVIEW" },
    ],
    nodes: [
      { id: "prov", layer: "platform", u: -2.4, v: 0.6, label: "Provisioning", tip: "Membership provisioning" },
      { id: "role", layer: "platform", u: 0, v: -0.6, label: "Role mapping", tip: "Role mapping" },
      { id: "retry", layer: "platform", u: 2.4, v: 0.6, label: "Event retries", tip: "Event-driven retries" },
      { id: "extract", layer: "pipeline", u: -2.4, v: 0.5, label: "Extract", tip: "Structured output per interview" },
      { id: "merge", layer: "pipeline", u: -0.4, v: -0.5, label: "Merge + gaps", tip: "Separate, inspectable steps" },
      { id: "map", layer: "pipeline", u: 1.8, v: 0.5, label: "Render map", tip: "Process map with findings tied to sources" },
      { id: "int", layer: "input", u: -2, v: 0, label: "Interviews", tip: "One structured record per role" },
      { id: "human", layer: "input", u: 2, v: 0, label: "Human review", tip: "A person decides what is causal" },
    ],
    edges: [
      { from: "int", to: "extract" },
      { from: "extract", to: "merge" },
      { from: "merge", to: "map" },
      { from: "map", to: "human" },
      { from: "role", to: "prov", dashed: true },
      { from: "prov", to: "retry", dashed: true },
    ],
  },
  "tml-cli": {
    id: "tml-cli",
    title: "tml CLI",
    caption: CAPTION,
    layers: [
      { id: "aws", label: "AWS" },
      { id: "state", label: "LOCAL STATE" },
      { id: "cli", label: "tml CLI" },
      { id: "caller", label: "CALLER" },
    ],
    nodes: [
      { id: "org", layer: "aws", u: 0, v: 0, label: "Organization", tip: "Account ID verified via describe-organization" },
      { id: "sso", layer: "state", u: -1.8, v: 0, label: "SSO cache", tip: "Real session expiry is read from the SSO cache" },
      { id: "cfg", layer: "state", u: 1.8, v: 0, label: "AWS config", tip: "Resolves what a profile actually targets" },
      { id: "status", layer: "cli", u: -2.6, v: 0.5, label: "status --json", tip: "Machine-readable status with documented exit codes" },
      { id: "iso", layer: "cli", u: 0, v: -0.5, label: "Isolation checks", tip: "Name denylist plus resolved profile target" },
      { id: "doc", layer: "cli", u: 2.6, v: 0.5, label: "doctor", tip: "Diagnoses the local setup" },
      { id: "agent", layer: "caller", u: -1.2, v: 0, label: "Coding agent", tip: "Reads status instead of guessing" },
      { id: "usable", layer: "caller", u: 1.8, v: 0, label: "usable JSON", tip: "usable is true, null (unknown), or false" },
    ],
    edges: [
      { from: "agent", to: "status" },
      { from: "status", to: "sso" },
      { from: "status", to: "usable" },
      { from: "iso", to: "cfg" },
      { from: "iso", to: "org" },
      { from: "doc", to: "cfg", dashed: true },
    ],
  },
  system: {
    id: "system",
    title: "How the work fits together",
    caption: "Illustration of how the projects relate.",
    layers: [
      { id: "tools", label: "TOOLING I BUILD WITH" },
      { id: "infra", label: "AGENT INFRASTRUCTURE" },
      { id: "products", label: "PRODUCTS AND CLIENT WORK" },
    ],
    nodes: [
      { id: "clawnoly", layer: "tools", u: -1.8, v: 0, label: "Clawnoly", tip: "Agent workspace I use daily across repositories" },
      { id: "tml", layer: "tools", u: 1.8, v: 0, label: "tml CLI", tip: "AWS auth tooling, in daily internal use" },
      { id: "th", layer: "infra", u: 0, v: 0, label: "Token Holder", tip: "Access control and audit for AI agents, with an MCP server" },
      { id: "km", layer: "products", u: -3, v: 0.6, label: "KnowMessenger", tip: "AI workspace over your own notes and files" },
      { id: "mlc", layer: "products", u: -1, v: -0.6, label: "MASS Lab Connect", tip: "Communications and onboarding software" },
      { id: "bto", layer: "products", u: 1, v: 0.6, label: "Beat The Odds", tip: "Web and kiosk platform; I am Co-Founder and CTO" },
      { id: "yt", layer: "products", u: 3, v: -0.6, label: "yachttransport.ai", tip: "Client work: quoting and booking platform" },
    ],
    edges: [
      { from: "clawnoly", to: "th" },
      { from: "clawnoly", to: "km", dashed: true },
      { from: "clawnoly", to: "mlc", dashed: true },
      { from: "clawnoly", to: "bto", dashed: true },
    ],
  },
};

/** Project-page slug to diagram id, for projects with a grounded diagram. */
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
  "tml-cli": "tml-cli",
};

export const viewerOrder = [
  "knowmessenger",
  "token-holder",
  "clawnoly",
  "bto-arcade",
  "yachttransport-ai",
  "ai-voice-receptionist",
  "beat-the-odds",
  "home-team-education",
  "mass-lead-connect",
  "tml-cli",
];
