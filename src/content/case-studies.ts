export type FlowStep = { label: string; detail: string };

export type CaseStudy = {
  slug: string;
  title: string;
  formerly?: string;
  discipline: string;
  stage: string;
  headline: string;
  summary: string;
  stack: string[];
  role: string;
  /** The failure this work guards against, stated first. */
  risk: string;
  riskContext: string;
  approach: string[];
  verified: string[];
  limits: string[];
  flowTitle: string;
  flow: FlowStep[];
};

// Plain-language descriptions only. The source repositories are private:
// no code, test names, file paths, links, or PR numbers belong here.
export const caseStudies: CaseStudy[] = [
  {
    slug: "knowmessenger",
    title: "KnowMessenger",
    discipline: "Product engineering + AI",
    stage: "Deployed",
    headline: "AI over personal data. Privacy in the implementation.",
    summary:
      "An AI workspace for notes and files. Account export and deletion work from one shared inventory, and every data store has to report what happened to it.",
    stack: ["Next.js", "TypeScript", "Bedrock", "DynamoDB"],
    role: "Product architecture, full-stack implementation, identity integration, and verification, with AI-assisted development.",
    risk: "An account export can quietly miss a data store, and a deletion can leave behind the very file the export created, while both report success.",
    riskContext:
      "An AI workspace holds more than messages: uploaded files, attachments, account records, and export bundles. When export and deletion keep separate lists, the lists drift.",
    approach: [
      "One shared inventory of account data stores drives both export and deletion. Adding a store means both paths must handle it.",
      "Every store reports an explicit status. A store that could not be read is reported as skipped or failed, never as empty.",
      "The response lists what the operation cannot reach, such as history kept only on a desktop device, instead of implying full coverage.",
    ],
    verified: [
      "Tests confirm every store in the inventory is visited exactly once, and that a store missing from a run marks the whole run incomplete.",
      "Deletion tests seed data, then confirm it is gone afterwards, including stored files, while another account's data stays untouched.",
      "A negative control confirms that with nothing seeded, stores report empty rather than deleted, so the check can fail.",
      "Error messages are checked to make sure cloud account identifiers are redacted before they reach an export.",
    ],
    limits: [
      "Cloud operations cannot reach history stored only on a desktop device. The response says so.",
      "Operator audit records are kept under separate handling and are disclosed rather than deleted.",
    ],
    flowTitle: "Export and deletion share one inventory",
    flow: [
      { label: "Inventory", detail: "Every account data store, listed once" },
      { label: "Export or delete", detail: "Both walk the same list" },
      { label: "Per-store status", detail: "Unread is never reported as empty" },
      { label: "Count check", detail: "Outcomes must match the inventory" },
    ],
  },
  {
    slug: "token-holder",
    title: "Token Holder",
    discipline: "Security + agent infrastructure",
    stage: "Private alpha",
    headline: "An agent gets a scope. The database enforces it.",
    summary:
      "A data-access and audit layer for AI agents. PostgreSQL enforces tenant isolation itself, and audit exports are hash-chained and signed.",
    stack: ["TypeScript", "Rust / Axum", "PostgreSQL", "Tauri"],
    role: "Architecture and AI-assisted implementation across the desktop wallet, service API, tenant isolation, and audit tooling.",
    risk: "An application can filter every query by tenant and still leak another tenant's rows the first time one query forgets the filter.",
    riskContext:
      "Audit logs carry a second risk: a valid signature on an export says nothing about whether rows were edited before it was signed.",
    approach: [
      "PostgreSQL row-level security is forced on tenant tables, so the database filters rows even when a query has no tenant condition.",
      "The application connects as a role that cannot bypass those policies. With no tenant set, queries return nothing.",
      "Each audit record includes the hash of the record before it. Exports are signed with a per-tenant Ed25519 key and can be checked with the public key alone.",
    ],
    verified: [
      "An integration test runs the real storage code as a non-superuser role and sends a query with no tenant filter. Only the scoped tenant's rows may come back.",
      "The same test confirms that with no tenant set, the query returns no rows at all.",
      "If no test database is configured, that test stops with an error instead of quietly skipping, so a missing database cannot look like a pass.",
      "Tests confirm that editing a row in an exported bundle, or presenting a mismatched signature, fails verification.",
    ],
    limits: [
      "The audit trail is tamper-evident, not proof of history. Someone holding the signing key could rewrite and re-sign the whole log; catching that requires a chain head recorded somewhere else beforehand.",
      "Records written before chaining was introduced are reported as outside the chain.",
    ],
    flowTitle: "A request, from scope to audit record",
    flow: [
      { label: "Agent request", detail: "Arrives with an authenticated identity" },
      { label: "Tenant scope", detail: "Set on the database session" },
      { label: "Row-level security", detail: "The database filters, not the query" },
      { label: "Audit record", detail: "Hash-chained, exported with a signature" },
    ],
  },
  {
    slug: "mass-lead-connect",
    title: "MASS Lab Connect",
    formerly: "MASS Lead Connect",
    discipline: "Applied AI + workflow engineering",
    stage: "Deployed",
    headline: "Staff interviews become a process map, and every finding keeps its source.",
    summary:
      "Multi-tenant communications and onboarding software with an Operations Map workflow. Findings stay attached to the person who said them; a human makes the causal call.",
    stack: ["TypeScript", "Next.js", "AWS / SST", "Telnyx"],
    role: "Architecture and implementation across the application, interview workflow, structured assembly, and deployment.",
    risk: "Merging several interviews into one polished report can lose who said what, and a scan that never ran can look exactly like one that found nothing.",
    riskContext:
      "An AI summary also tempts a leap from an observation to a cause that no one actually established.",
    approach: [
      "Extraction, merging, gap detection, and map rendering are separate steps, each with structured output that can be inspected.",
      "When one person describes a problem in someone else's role, the statement goes to a human reviewer as a direct quote with attribution. Nothing is paraphrased or labeled as a cause.",
      "The scan returns how much text it read alongside its results, so \"no findings\" and \"nothing scanned\" look different.",
    ],
    verified: [
      "A positive control reproduces a known cross-role finding from a practice run.",
      "Negative controls confirm that describing your own role does not produce a lead, and that a scan unable to match anything is distinguishable from a clean one.",
      "Tests confirm a missing number stays missing and is never turned into zero.",
    ],
    limits: [
      "The Operations Map workflow has been exercised with fictional practice interviews.",
      "Causal interpretation is deliberately left to a person reviewing the quotes.",
    ],
    flowTitle: "From interviews to a reviewed map",
    flow: [
      { label: "Interviews", detail: "One structured record per role" },
      { label: "Merge + gaps", detail: "Separate, inspectable steps" },
      { label: "Quoted leads", detail: "Attributed, with the scan count" },
      { label: "Human review", detail: "A person decides what is causal" },
    ],
  },
];
