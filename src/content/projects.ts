import { caseStudies } from "./case-studies";

export type Project = {
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  highlights: string[];
  techStack: string[];
  /** Neutral stage label shown instead of per-project disclaimers. */
  stage: string;
  category: "saas" | "tools" | "client" | "opensource" | "game";
  archived?: boolean;
  url?: string;
  repoUrl?: string;
  metrics?: string;
};

export const categoryLabels: Record<Project["category"], string> = {
  saas: "Application",
  tools: "Developer tool",
  client: "Client work",
  opensource: "Open source",
  game: "Game",
};

const study = (slug: string): Project => {
  const s = caseStudies.find((c) => c.slug === slug)!;
  return {
    slug: s.slug,
    title: s.title,
    description: s.summary,
    longDescription: s.riskContext,
    highlights: s.approach,
    techStack: s.stack,
    stage: s.stage,
    category: s.slug === "token-holder" ? "tools" : "saas",
    url:
      s.slug === "knowmessenger"
        ? "https://knowmessenger.com"
        : s.slug === "token-holder"
          ? "https://tokenholder.io"
          : "https://masslabconnect.com",
    ...(s.slug === "mass-lead-connect"
      ? { metrics: "1,100+ commits" }
      : s.slug === "token-holder"
        ? { metrics: "159+ commits across the ecosystem" }
        : {}),
  };
};

// Order: client work and strongest shipped work first, then the rest,
// then the archive. Every slug stays routable.
export const projects: Project[] = [
  {
    slug: "yachttransport-ai",
    title: "yachttransport.ai",
    category: "client",
    stage: "Client work, handed off",
    description:
      "Quoting and booking software for Allied Yacht Transport, from a working voice-AI demo to role-based operational workflows.",
    longDescription:
      "As lead architect and primary developer, I built the quoting and booking platform for Allied Yacht Transport. A voice-AI demo established the initial direction; the full application brought quote sharing, booking management, role-based dashboards, and PostgreSQL-backed pricing into one workflow.\n\nThe delivery included CI checks, automated database migrations, and documented flows for continuity after the engagement.",
    techStack: ["TypeScript", "Next.js", "PostgreSQL", "tRPC", "Vapi"],
    url: "https://yachttransport.ai",
    highlights: [
      "Translate a logistics workflow into quoting, sharing, and booking flows",
      "Role-based operations and admin dashboards",
      "Database migrations and documented delivery",
    ],
  },
  {
    slug: "ai-voice-receptionist",
    title: "AI Voice Receptionist",
    category: "client",
    stage: "Client work, deployed",
    description:
      "Vapi-based inbound call handling, lead qualification, and appointment routing for a service business.",
    longDescription:
      "Built and deployed a voice receptionist integration using Vapi and a real-time speech-to-text, language-model, and text-to-speech pipeline. The implementation handles inbound calls, qualification, and appointment routing for a service business.",
    techStack: ["Vapi", "Voice APIs", "Webhooks"],
    highlights: [
      "Inbound call handling",
      "Lead qualification",
      "Appointment routing",
    ],
  },
  {
    slug: "city-muncher",
    title: "City Muncher",
    category: "game",
    stage: "Live",
    description:
      "A browser 3D game: steer a void through a real city and swallow it, block by block.",
    longDescription:
      "City Muncher is a free browser game. You steer a void through a real city and swallow it, block by block. Building footprints come from OpenStreetMap open data, the city is rendered in 3D with three.js, and there are ten playable cities. It is served from a Cloudflare Worker with a D1 database.\n\nIt began as an arcade game inside the Beat The Odds app and now runs as its own site.",
    url: "https://citymuncher.com",
    techStack: ["TypeScript", "three.js", "Cloudflare Workers", "D1 (SQL)", "OpenStreetMap"],
    highlights: [
      "Real city geometry from OpenStreetMap open data",
      "3D rendering in the browser with three.js",
      "Served from a Cloudflare Worker with a D1 database",
      "Ten playable cities",
    ],
  },
  study("knowmessenger"),
  study("token-holder"),
  study("mass-lead-connect"),
  {
    slug: "milestorm",
    title: "Milestorm.io",
    category: "client",
    stage: "Client work, private beta",
    description:
      "Supply-chain project management software with multi-tenant authentication, milestones, and reporting.",
    longDescription:
      "Delivered a supply-chain project management application to private beta. The work covered authentication, project and milestone tracking, reporting views, and schema deployment. The engagement concluded with a documented handoff.",
    techStack: ["TypeScript", "Next.js", "PostgreSQL"],
    highlights: [
      "Multi-tenant authentication",
      "Project and milestone tracking",
      "Documented handoff",
    ],
  },
  {
    slug: "clawnoly",
    title: "Clawnoly",
    category: "tools",
    stage: "Internal tool, daily use",
    description:
      "A desktop workspace for coding agents, with MCP coordination, persistent sessions, and a human decision queue.",
    longDescription:
      "Clawnoly groups terminal sessions in a React and Tauri desktop app. An Axum service and MCP tools let agents spawn, stream, and send messages, while decisions requiring a person enter a dedicated queue.\n\nI built it and use it across repositories. The interface brings agent activity and human review into the same workspace.",
    techStack: ["React", "TypeScript", "Tauri", "Rust / Axum", "MCP", "SQLite"],
    highlights: [
      "Agent spawn, stream, and messaging through MCP",
      "Human decision queue",
      "Persistent desktop terminal sessions",
    ],
  },
  {
    slug: "beat-the-odds",
    title: "Beat The Odds",
    category: "saas",
    stage: "Deployed",
    description:
      "Fantasy sports software with web and kiosk experiences, admin tooling, and AWS deployment workflows.",
    longDescription:
      "As Co-Founder & CTO since January 2024, I own architecture and delivery across the platform's web, mobile, and kiosk code. The implementation uses Next.js and React Native, shared TypeScript packages, and SST on AWS.\n\nThe engineering work includes operational dashboards and deployment, PR preview, end-to-end, and smoke-check workflows.",
    techStack: [
      "TypeScript",
      "Next.js",
      "React Native",
      "AWS",
      "SST",
      "DynamoDB",
    ],
    url: "https://btofantasy.us",
    metrics: "1,400+ commits",
    highlights: [
      "Web and kiosk application workflows",
      "Shared application packages and admin tooling",
      "PR-based delivery, deployment, and smoke checks",
    ],
  },
  {
    slug: "home-team-education",
    title: "Home Team Education",
    category: "saas",
    stage: "Deployed",
    description:
      "An education platform with public, admin, and data-room surfaces on AWS.",
    longDescription:
      "Built an SST monorepo with a public website, authenticated API, admin interface, and data-room surface, deployed to separate development, QA, and production environments.\n\nWhen type-checking the server functions ran out of memory at 8 GB, I split about 80 handlers into 5 domain packages, which brought the check back within limits.",
    techStack: ["TypeScript", "Next.js", "AWS", "SST"],
    url: "https://hometeameducation.org",
    highlights: [
      "Authenticated admin and data-room surfaces",
      "Development, QA, and production environments",
      "Domain package separation",
    ],
  },
  {
    slug: "bto-arcade",
    title: "BTO Arcade",
    category: "game",
    stage: "Built",
    description:
      "Arcade games inside the Beat The Odds app, with shared TypeScript engines and separate renderers.",
    longDescription:
      "Built arcade experiences within the Beat The Odds codebase. Game logic lives in shared TypeScript modules, separate from the rendering layers. Ball Pit lives here. City Muncher began here too and is now its own project.",
    techStack: ["TypeScript", "Canvas 2D", "React", "React Native"],
    highlights: [
      "Shared game logic",
      "Separate rendering layers",
      "Deterministic engine behavior",
    ],
  },
  {
    slug: "mecca-gateway",
    title: "Mecca Gateway",
    category: "saas",
    stage: "Contributor",
    archived: true,
    description:
      "Web and dashboard software for Goldcoast Mecca, with role-based permissions and email templates.",
    longDescription:
      "Contributed web and dashboard software for Goldcoast Mecca, a family-owned precious-metals venture. The implementation includes authentication, role-based access, an internal dashboard, and email templates.",
    techStack: ["TypeScript", "Next.js", "AWS", "Cognito", "SES"],
    url: "https://meccagateway.com",
    metrics: "75+ commits",
    highlights: [
      "Role-based application access",
      "Dashboard interfaces",
      "Email template infrastructure",
    ],
  },
  {
    slug: "bto-media-kit",
    title: "BTO Media Kit",
    category: "tools",
    stage: "Internal tool",
    archived: true,
    description:
      "Reusable HTML and Remotion templates with typed content inputs.",
    longDescription:
      "Built reusable static and motion templates for Beat The Odds. Standalone HTML templates and Remotion compositions separate editable content from layout code, with typed inputs and explicit placeholder handling.",
    techStack: ["TypeScript", "Remotion", "HTML", "Zod"],
    highlights: [
      "Typed composition inputs",
      "Reusable static templates",
      "Explicit placeholder handling",
    ],
  },
  {
    slug: "mergereel",
    title: "MergeReel",
    category: "tools",
    stage: "Prototype",
    archived: true,
    description:
      "A GitHub app that generates video summaries of pull requests with Remotion.",
    longDescription:
      "Built a GitHub app that turns pull-request information into Remotion video summaries and posts them as PR comments. A developer-workflow experiment.",
    techStack: ["TypeScript", "GitHub API", "Remotion"],
    highlights: [
      "Programmatic video summaries",
      "Pull-request workflow integration",
    ],
  },
  {
    slug: "git-tracker",
    title: "git-tracker",
    category: "opensource",
    stage: "Open source",
    archived: true,
    description:
      "A GitHub activity dashboard for commits, pull requests, issues, and language statistics.",
    longDescription:
      "Built a dashboard over the GitHub API to inspect repository activity, including commits, pull requests, issues, and language statistics. The source is public.",
    techStack: ["TypeScript", "GitHub API"],
    repoUrl: "https://github.com/Anomali007/git-tracker",
    highlights: ["Repository activity views", "GitHub API integration"],
  },
  {
    slug: "blah3",
    title: "blah3",
    category: "opensource",
    stage: "Archived prototype",
    archived: true,
    description: "An earlier desktop voice-tooling experiment.",
    longDescription:
      "An earlier experiment in desktop voice tooling. The source is public.",
    techStack: ["Rust", "Tauri", "TypeScript"],
    repoUrl: "https://github.com/Anomali007/blah3",
    highlights: [],
  },
];
