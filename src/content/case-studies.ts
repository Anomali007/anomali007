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
    stage: "Pre-release",
    headline: "An agent gets a scope. The data layer enforces it.",
    summary:
      "A data-access and audit layer for AI agents. Each agent gets a scoped grant, and every read and write is logged and tamper-evident.",
    stack: ["TypeScript", "Rust / Axum", "PostgreSQL", "Tauri"],
    role: "Architecture and AI-assisted implementation across the desktop wallet, service API, access control, and audit tooling.",
    risk: "An agent with broad access can read more than it should, and nobody can later show what it actually read.",
    riskContext:
      "An audit log has its own risk: a log that can be quietly edited proves nothing.",
    approach: [
      "Each agent is given a scoped grant that says what it may read.",
      "Separation between customers is enforced at the data layer, not only in application code.",
      "Every read and write is logged, and the log is built so that tampering shows.",
    ],
    verified: [
      "Tests confirm that a request outside an agent's grant returns nothing.",
      "If the database a test needs is missing, the run stops with an error instead of quietly skipping, so a missing database cannot look like a pass.",
      "Tests confirm that editing a logged record is detected.",
    ],
    limits: [
      "The log is tamper-evident, not proof of history. Someone who controls the whole system could rewrite it, so catching that needs a record kept somewhere else.",
      "Records written before the log was linked are reported as predating it.",
    ],
    flowTitle: "A request, from scope to audit record",
    flow: [
      { label: "Agent request", detail: "Arrives with an authenticated identity" },
      { label: "Scoped grant", detail: "The agent is given only what it needs" },
      { label: "Checked read", detail: "Data outside the grant stays out of reach" },
      { label: "Audit record", detail: "Logged and tamper-evident" },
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
