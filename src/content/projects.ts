import { caseStudies } from "./case-studies";

export type Project = {
  slug: string;
  title: string;
  emoji: string;
  description: string;
  longDescription: string;
  highlights: string[];
  techStack: string[];
  status: "live" | "beta" | "completed" | "building";
  category: "saas" | "tools" | "client" | "opensource" | "game";
  url?: string;
  repoUrl?: string;
  evidence?: { date: string; fact: string }[];
  metrics?: string;
  limits?: string;
  embed?: { type: "iframe" | "image"; src: string };
};

export const projects: Project[] = [
  ...caseStudies.map(
    (s): Project => ({
      slug: s.slug,
      title: s.title,
      emoji: "",
      description: s.summary,
      longDescription: s.problem,
      highlights: [s.decision],
      techStack: s.stack,
      status: s.slug === "token-holder" ? "building" : "live",
      category: s.slug === "token-holder" ? "tools" : "saas",
      url:
        s.slug === "knowmessenger"
          ? "https://knowmessenger.com"
          : s.slug === "token-holder"
            ? "https://tokenholder.io"
            : "https://masslabconnect.com",
      limits: s.scope,
      ...(s.slug === "mass-lead-connect"
        ? { metrics: "1,100+ commits" }
        : s.slug === "token-holder"
          ? { metrics: "159+ commits across the ecosystem" }
          : {}),
    }),
  ),
  {
    slug: "yachttransport-ai",
    title: "yachttransport.ai",
    emoji: "",
    category: "client",
    status: "completed",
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
    limits:
      "Client implementation and handoff. No booking-volume, revenue, or efficiency metric is claimed.",
  },
  {
    slug: "clawnoly",
    title: "Clawnoly",
    emoji: "",
    category: "tools",
    status: "completed",
    description:
      "A desktop workspace for coding agents, with MCP coordination, persistent sessions, and a human decision queue.",
    longDescription:
      "Clawnoly groups terminal sessions in a React and Tauri desktop app. An Axum service and MCP tools let agents spawn, stream, and send messages, while decisions requiring a person enter a dedicated queue.\n\nI built and use it as internal tooling across repositories. The interface brings agent activity and human review into the same workspace.",
    techStack: ["React", "TypeScript", "Tauri", "Rust / Axum", "MCP", "SQLite"],
    highlights: [
      "Agent spawn, stream, and messaging through MCP",
      "Human decision queue",
      "Persistent desktop terminal sessions",
    ],
    limits:
      "Internal tooling. No external adoption is claimed. Rust is part of this AI-assisted implementation, not a core-fluency claim.",
  },
  {
    slug: "beat-the-odds",
    title: "Beat The Odds",
    emoji: "",
    category: "saas",
    status: "live",
    description:
      "Fantasy sports software with web and kiosk experiences, admin tooling, and AWS deployment workflows.",
    longDescription:
      "As Co-Founder & CTO since January 2024, I own architecture and delivery across the platform's web, mobile, and kiosk code. The implementation uses Next.js and React Native, shared TypeScript packages, and SST on AWS.\n\nThe engineering work includes operational dashboards and deployment, PR preview, end-to-end, and smoke-check workflows. Technical deployment and commercial adoption are separate outcomes.",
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
    limits:
      "The platform is deployed. No users, venue adoption, revenue, or commercial scale are claimed here.",
  },
  {
    slug: "tml-cli",
    title: "tml CLI",
    emoji: "",
    category: "tools",
    status: "completed",
    description:
      "AWS authentication and account tooling with machine-readable status and explicit handling of unknown session state.",
    longDescription:
      "The tml CLI is internal tooling for scoped AWS SSO login, account provisioning, and management commands. Its JSON status distinguishes usable, expired, and unknown session states so an automated caller can decide what to do next.\n\nThe implementation checks account identity and profile targets instead of trusting a profile name alone.",
    techStack: ["TypeScript", "Node.js", "AWS SSO", "CLI"],
    highlights: [
      "Machine-readable JSON and documented exit codes",
      "Explicit unknown state for session usability",
      "Account and organization boundary checks",
    ],
    limits:
      "Internal developer tooling; no public package distribution or external adopters claimed.",
  },
  {
    slug: "milestorm",
    title: "Milestorm.io",
    emoji: "",
    category: "client",
    status: "beta",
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
    limits:
      "Private-beta delivery. No usage or business-impact figures claimed.",
  },
  {
    slug: "home-team-education",
    title: "Home Team Education",
    emoji: "",
    category: "saas",
    status: "live",
    description:
      "An education platform with public, admin, and data-room surfaces on AWS.",
    longDescription:
      "Built an SST monorepo with a public website, authenticated API, admin interface, and data-room surface. The engineering work includes environment separation and splitting server functions into domain packages to address type-checking memory pressure.",
    techStack: ["TypeScript", "Next.js", "AWS", "SST"],
    url: "https://hometeameducation.org",
    highlights: [
      "Authenticated admin and data-room surfaces",
      "Development, QA, and production environments",
      "Domain package separation",
    ],
    limits:
      "Deployed infrastructure and application surfaces. No learners, donations, or AI-coach usage claimed.",
  },
  {
    slug: "mecca-gateway",
    title: "Mecca Gateway",
    emoji: "",
    category: "saas",
    status: "building",
    description:
      "Web and dashboard software with role-based permissions and email templates.",
    longDescription:
      "Contributed web and dashboard software for a family-owned precious-metals venture. The implementation includes authentication, role-based access, an internal dashboard, and email templates.",
    techStack: ["TypeScript", "Next.js", "AWS", "Cognito", "SES"],
    url: "https://meccagateway.com",
    metrics: "75+ commits",
    highlights: [
      "Role-based application access",
      "Dashboard interfaces",
      "Email template infrastructure",
    ],
    limits:
      "Software contribution only. No transaction volume, investment result, or operational scale claimed.",
  },
  {
    slug: "blah3",
    title: "blah3",
    emoji: "",
    category: "opensource",
    status: "completed",
    description: "An earlier desktop voice-tooling project.",
    longDescription:
      "An earlier experiment in desktop voice tooling. The source is available for inspection; this is an archived implementation rather than a maintained product recommendation.",
    techStack: ["Rust", "Tauri", "TypeScript"],
    repoUrl: "https://github.com/Anomali007/blah3",
    highlights: [],
    limits: "Historical project; current installability is not claimed.",
  },
  {
    slug: "mergereel",
    title: "MergeReel",
    emoji: "",
    category: "tools",
    status: "completed",
    description:
      "A GitHub app that generates video summaries of pull requests with Remotion.",
    longDescription:
      "Built a GitHub app that turns pull-request information into Remotion video summaries and posts them as PR comments. This is a developer-workflow experiment, currently deprioritized.",
    techStack: ["TypeScript", "GitHub API", "Remotion"],
    highlights: [
      "Programmatic video summaries",
      "Pull-request workflow integration",
    ],
    limits:
      "Built project. Current production operation and external adoption are not claimed.",
  },
  {
    slug: "git-tracker",
    title: "git-tracker",
    emoji: "",
    category: "opensource",
    status: "completed",
    description:
      "A GitHub activity dashboard for commits, pull requests, issues, and language statistics.",
    longDescription:
      "Built a dashboard over the GitHub API to inspect repository activity, including commits, pull requests, issues, and language statistics. Public source provides a directly inspectable example.",
    techStack: ["TypeScript", "GitHub API"],
    repoUrl: "https://github.com/Anomali007/git-tracker",
    highlights: ["Repository activity views", "GitHub API integration"],
    limits:
      "Activity is not a measure of engineering quality or business outcomes.",
  },
  {
    slug: "bto-arcade",
    title: "BTO Arcade",
    emoji: "",
    category: "game",
    status: "completed",
    description:
      "Arcade games with shared TypeScript engines and separate renderers.",
    longDescription:
      "Built arcade experiences within the Beat The Odds codebase. Game logic lives in shared TypeScript modules, separate from the rendering layers. The implementation includes City Crawl and Ball Pit.",
    techStack: ["TypeScript", "Canvas 2D", "React", "React Native"],
    highlights: [
      "Shared game logic",
      "Separate rendering layers",
      "Deterministic engine behavior",
    ],
    limits:
      "Implementation work inside the platform. No player counts or engagement metrics claimed.",
  },
  {
    slug: "bto-media-kit",
    title: "BTO Media Kit",
    emoji: "",
    category: "tools",
    status: "completed",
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
    limits:
      "Internal team tooling. No campaign performance or distribution figures claimed.",
  },
  {
    slug: "ai-voice-receptionist",
    title: "AI Voice Receptionist",
    emoji: "",
    category: "client",
    status: "completed",
    description:
      "Vapi-based inbound call handling, lead qualification, and appointment routing.",
    longDescription:
      "Built and deployed a voice receptionist integration using Vapi and a speech-to-text, language-model, and text-to-speech pipeline. The implementation handles inbound calls, qualification, and appointment routing for a service business.",
    techStack: ["Vapi", "Voice APIs", "Webhooks"],
    highlights: [
      "Inbound call handling",
      "Lead qualification",
      "Appointment routing",
    ],
    limits:
      "Delivery and integration work. No call-volume, time-saving, or booking-uplift metrics claimed.",
  },
];
