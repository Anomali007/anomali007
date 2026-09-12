export type CaseStudy = {
  slug: string;
  title: string;
  discipline: string;
  status: string;
  headline: string;
  summary: string;
  stack: string[];
  imageAlt: string;
  role: string;
  problem: string;
  decision: string;
  verification: string;
  scope: string;
  sourceFiles: string[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "knowmessenger",
    title: "KnowMessenger",
    discipline: "Product engineering + AI",
    status: "Web app deployed",
    headline: "AI over personal data. Privacy in the implementation.",
    summary:
      "An AI workspace for notes and files, with tenant-scoped access. Account export and deletion share one inventory so the two operations cannot silently disagree about what an account owns.",
    stack: ["Next.js", "TypeScript", "Bedrock", "DynamoDB"],
    imageAlt: "KnowMessenger public website captured on 2026-09-12",
    role: "Product architecture, full-stack implementation, identity integration, and verification with AI-assisted development.",
    problem:
      "An AI workspace accumulates more than messages: uploaded files, attachments, account records, and export artifacts. Separate lists for export and deletion can drift. The export feature can even create a file that the deletion feature forgets.",
    decision:
      "Use one shared account-store registry for both operations. Every family receives an explicit outcome, with a count contract against the registry. Keep cloud-inaccessible desktop history and retained operator audit records visible in the disclosure rather than claiming the operation reaches them.",
    verification:
      "The repository contains export and deletion tests that check inventory coverage, S3-backed artifacts, partial failures, and disclosed exclusions. Adding a family requires both consumers to account for it. The checks target what is visited and returned, not just whether the request reports success.",
    scope:
      "The web application is deployed. This case study concerns its account data handling, not an App Store release or a claim of adoption. Cloud operations do not reach all local desktop history; retained operator audit records have separate handling.",
    sourceFiles: [
      "src/lib/account/stores.ts",
      "src/lib/account/export.ts",
      "src/lib/account/delete.ts",
      "src/lib/account/export.test.ts",
      "src/lib/account/delete.test.ts",
    ],
  },
  {
    slug: "token-holder",
    title: "Token Holder",
    discipline: "Security + agent infrastructure",
    status: "Desktop + service implementation",
    headline: "An agent gets a scope. The database enforces it.",
    summary:
      "A data-access and audit layer for AI agents. Tenant isolation is tested below the application query layer, and audit exports carry signatures for tamper-evident verification.",
    stack: ["TypeScript", "Rust / Axum", "PostgreSQL", "Tauri"],
    imageAlt: "Token Holder public website captured on 2026-09-12",
    role: "Architecture and AI-assisted implementation across the desktop wallet, service API, tenant isolation, and audit tooling.",
    problem:
      "Application queries can filter by tenant and still leave the database vulnerable to an unscoped query. Audit logs also need a clear integrity model: a valid signature is not proof that the entire history was never replaced.",
    decision:
      "Enforce tenant boundaries with PostgreSQL row-level security and a scoped database role. Test with queries that intentionally omit tenant filters. Build hash-chained audit records and signed exports, while keeping the verification claim explicitly tamper-evident.",
    verification:
      "The database integration test creates tenant data, queries through a non-bypass role, and checks that an unscoped SELECT returns only the selected tenant. It also checks behavior without a tenant scope. Audit export code includes signature and chain verification. Database tests require a configured PostgreSQL instance.",
    scope:
      "Desktop and hosted-service components are implemented; the public website describes the product. This is not a claim of commercial adoption. A rewritten and re-signed history requires an independently pinned prior head to detect. Rust is part of this project's implementation, not a claim of core language fluency.",
    sourceFiles: [
      "apps/desktop/src-tauri/src/rls.rs",
      "apps/desktop/src-tauri/tests/postgres_rls_enforce.rs",
      "apps/desktop/src-tauri/src/audit.rs",
      "apps/desktop/src-tauri/src/audit_export.rs",
    ],
  },
  {
    slug: "mass-lead-connect",
    title: "MASS Lead Connect",
    discipline: "Applied AI + workflow engineering",
    status: "Platform deployed / workflow built",
    headline: "From interviews to a process map, with evidence attached.",
    summary:
      "Multi-tenant communications software with an Operations Map workflow. The assembly layer carries attributed observations forward; a human makes the causal judgment.",
    stack: ["TypeScript", "Next.js", "AWS / SST", "Telnyx"],
    imageAlt: "MASS Lab Connect public website captured on 2026-09-12",
    role: "Architecture and implementation across the application, interview workflow, structured assembly, and deployment.",
    problem:
      "A polished AI report can obscure missing evidence or turn an observation into an unsupported causal claim. Combining several interviews also risks losing who said what and whether a scan actually processed any input.",
    decision:
      "Separate extraction, merging, gap detection, and process-map rendering. Carry cross-seat observations as quotes with attribution. Return scan counts alongside the result so an empty finding can be distinguished from a scan that never reached usable material. Reserve causal interpretation for human synthesis.",
    verification:
      "The assembly modules expose the intermediate structures rather than returning only prose. The causal-lead implementation preserves attribution and reports textsScanned and seatTokens. Repository tests cover interview intake, assembly, and review behavior against structured fixtures.",
    scope:
      "The platform is deployed and the Operations Map workflow has been exercised with fictional practice data. No customer delivery, revenue, or business-impact result is claimed for that workflow.",
    sourceFiles: [
      "packages/@mlc/core/src/operations-map/causal-leads.ts",
      "packages/@mlc/core/src/operations-map/merge.ts",
      "packages/@mlc/core/src/operations-map/gaps.ts",
      "packages/@mlc/core/src/operations-map/mermaid.ts",
      "packages/@mlc/core/src/operations-map/__tests__/operations-map.test.ts",
    ],
  },
];
