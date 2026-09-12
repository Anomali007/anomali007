import Link from "next/link";
import { pageMetadata } from "@/lib/constants";
export const metadata = pageMetadata(
  "Stack and workflow",
  "Mali Franzese's working stack: TypeScript, JavaScript, Python, React, Next.js, Node.js, AWS, and verification tooling.",
  "/uses",
);
const groups = [
  ["Languages", "TypeScript, JavaScript, Python, SQL, Bash"],
  ["Product interfaces", "React, Next.js, React Native / Expo, Tailwind CSS"],
  [
    "APIs and data",
    "Node.js, FastAPI, REST, GraphQL, tRPC, PostgreSQL, DynamoDB, Prisma",
  ],
  ["Infrastructure", "AWS, SST, Vercel, Docker, GitHub Actions, CodeBuild"],
  [
    "AI integration",
    "OpenAI and Anthropic APIs, AWS Bedrock, Vercel AI SDK, MCP, Vapi",
  ],
  [
    "Identity and verification",
    "OAuth2 / OIDC, Cognito, RBAC, Playwright, unit and integration tests, negative controls",
  ],
];
export default function Uses() {
  return (
    <div className="wrap reading-page">
      <header className="page-heading">
        <p className="eyebrow">Stack + workflow</p>
        <h1>Tools in service of the work.</h1>
        <p className="lede">
          TypeScript is my primary language. I work across product interfaces,
          APIs, infrastructure, and AI integrations.
        </p>
      </header>
      <div className="prose">
        {groups.map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <section>
          <h2>AI-assisted engineering</h2>
          <p>
            I use Claude Code and Codex, with explicit task boundaries,
            implementation review, and tests. Clawnoly and the tml CLI are tools
            I built to support that workflow.
          </p>
          <p>
            I have also worked in Rust through the Tauri and Axum components in
            Token Holder and Clawnoly. That is project experience, not a claim
            of core fluency.
          </p>
          <Link href="/projects/clawnoly">Read about Clawnoly</Link>
        </section>
      </div>
    </div>
  );
}
