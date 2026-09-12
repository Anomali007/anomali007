import { FileDown, ArrowUpRight } from "lucide-react";
import { pageMetadata, siteConfig } from "@/lib/constants";
export const metadata = pageMetadata(
  "Resume",
  "Mali Franzese: full-stack and applied-AI engineering experience, selected projects, technical skills, and education.",
  "/resume",
);
export default function Resume() {
  return (
    <div className="wrap reading-page">
      <article className="resume-sheet">
        <header>
          <p className="eyebrow">Full-stack / Forward-deployed / Applied AI</p>
          <h1>Mali Franzese</h1>
          <p>
            San Antonio, TX / Open to San Francisco relocation and remote work
          </p>
          <div className="resume-contact">
            <a href={siteConfig.linkedin}>linkedin.com/in/malifranzese</a>
            <a href={siteConfig.github}>github.com/Anomali007</a>
            <a href={siteConfig.url}>anomali007.com</a>
          </div>
          <div className="actions no-print">
            <a
              className="button primary"
              href="/Mali-Franzese-Resume.pdf"
              download
            >
              <FileDown size={17} /> Download PDF
            </a>
            <a className="text-link" href={siteConfig.linkedin}>
              Connect on LinkedIn <ArrowUpRight size={16} />
            </a>
          </div>
          <p>
            Full-stack engineer with client-delivery and founder experience
            across TypeScript, React, Node.js, Python, and AWS. Builds
            multi-tenant applications, voice integrations, and agent tooling.
            Owns implementation, review, testing, and deployment using
            AI-assisted development.
          </p>
        </header>
        <section>
          <h2>Experience</h2>
          <div className="resume-role">
            <h3>The MASS Lab / Founder &amp; Full-Stack Engineer</h3>
            <time>2019 - Present</time>
          </div>
          <ul>
            <li>
              Lead architect and primary developer of yachttransport.ai for
              Allied Yacht Transport: role-based dashboards, quote sharing,
              booking workflows, PostgreSQL-backed pricing, CI, and automated
              migrations.
            </li>
            <li>
              Built KnowMessenger, a multi-tenant AI workspace on Next.js,
              React, AWS Bedrock, Cognito, DynamoDB, and SST. Shared
              account-store inventory coordinates export and deletion.
            </li>
            <li>
              Built MASS Lab Connect communications and onboarding software
              with membership provisioning, role mapping, event-driven retries,
              and structured interview assembly.
            </li>
            <li>
              Delivered Milestorm.io to private beta with multi-tenant
              authentication, milestone tracking, reporting, and documented
              handoff.
            </li>
          </ul>
          <div className="resume-role">
            <h3>Beat The Odds / Co-Founder &amp; CTO</h3>
            <time>Jan 2024 - Present</time>
          </div>
          <ul>
            <li>
              Architecture and implementation for web, mobile, and kiosk
              experiences using Next.js, React Native, TypeScript, and AWS/SST.
            </li>
            <li>
              Built deployment, end-to-end, PR preview, and smoke-check
              workflows under PR-based delivery.
            </li>
          </ul>
          <div className="resume-role">
            <h3>Coding-Agent Evaluation / Contract</h3>
            <time>May - Jun 2026</time>
          </div>
          <p>
            Paid evaluations against defined rubrics: task outcomes, instruction
            following, code quality, and interaction behavior, grounded in
            implementation and test evidence.
          </p>
          <div className="resume-role">
            <h3>Goldcoast Mecca / Software Contributor</h3>
            <time>Jan 2023 - Jun 2024</time>
          </div>
          <p>Web and dashboard software for a family-owned venture.</p>
          <div className="resume-role">
            <h3>Inter-Con Security Systems / Junior Software Engineer</h3>
            <time>Jun 2021 - Apr 2022</time>
          </div>
          <ul>
            <li>
              Built Python APIs with FastAPI, plus Python serverless APIs on AWS
              (Lambda, DynamoDB), supporting patrol operations.
            </li>
            <li>
              Built Flutter mobile features used by patrol officers in the
              field.
            </li>
          </ul>
        </section>
        <section>
          <h2>Selected tooling</h2>
          <p>
            <strong>Clawnoly:</strong> React/Tauri desktop agent workspace with
            Axum, MCP coordination, persistent sessions, and a human decision
            queue.
          </p>
          <p>
            <strong>Token Holder:</strong> agent data-access layer with
            PostgreSQL tenant isolation and signed, hash-chained audit exports.
            Rust/Axum and Tauri implementation.
          </p>
          <p>
            <strong>tml CLI:</strong> internal AWS auth tooling with
            machine-readable status, explicit unknown states, and organization
            boundary checks.
          </p>
        </section>
        <section>
          <h2>Technical skills</h2>
          <p>
            <strong>Languages:</strong> TypeScript, JavaScript, Python, SQL,
            Bash.
          </p>
          <p>
            <strong>Product / APIs:</strong> React, Next.js, React Native,
            Node.js, FastAPI, REST, GraphQL, tRPC.
          </p>
          <p>
            <strong>Data / infrastructure:</strong> PostgreSQL, DynamoDB,
            Prisma, AWS, SST, Vercel, Docker, GitHub Actions.
          </p>
          <p>
            <strong>AI / verification:</strong> MCP, AWS Bedrock, OpenAI and
            Anthropic APIs, Vapi, Claude Code, Codex, Playwright, unit and
            integration tests, negative controls.
          </p>
        </section>
        <section>
          <h2>Education</h2>
          <p>
            <strong>Western Governors University:</strong> B.S. Cybersecurity
            &amp; Information Assurance, in progress, expected Dec 2026.
          </p>
          <p>
            <strong>Hack Reactor:</strong> Advanced Software Engineering
            Immersive, Los Angeles, Sep 2018 - Apr 2019.
          </p>
          <p>
            <strong>Arizona State University:</strong> Electrical Engineering
            coursework.
          </p>
        </section>
      </article>
    </div>
  );
}
