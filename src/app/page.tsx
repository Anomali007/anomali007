import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, FileText } from "lucide-react";
import { siteConfig } from "@/lib/constants";
import { caseStudies } from "@/content/case-studies";
import { FlowPlate } from "@/components/flow-plate";
import { Sketch } from "@/components/motion/sketch";
import { Reveal, HeroParallax } from "@/components/motion/scroll-motion";
import { IrisDivider } from "@/components/motion/iris-divider";
import { IsoViewer } from "@/components/motion/iso-viewer";
import { SystemMap } from "@/components/motion/system-map";
import { Showcase, type ShowcaseItem } from "@/components/motion/showcase";

const signatures: ShowcaseItem[] = [
  {
    kind: "city",
    title: "City Muncher",
    stage: "Live",
    line: "Arcade games on shared TypeScript engines, with the logic kept apart from the renderers.",
    note: "A muncher walks a street grid",
  },
  {
    kind: "notes",
    title: "KnowMessenger",
    stage: "Deployed",
    line: "An AI workspace over your own notes and files.",
    note: "Notes thread to the notes they relate to",
  },
  {
    kind: "chain",
    title: "Token Holder",
    stage: "Pre-release",
    line: "Hash-chained, signed audit exports for AI agents.",
    note: "Edit one block and every later link breaks",
  },
  {
    kind: "agents",
    title: "Clawnoly",
    stage: "Internal tool, daily use",
    line: "A desktop workspace where coding agents hand decisions to a person.",
    note: "Agent packets stream in, some held for a human",
  },
  {
    kind: "wave",
    title: "AI Voice Receptionist",
    stage: "Client work, deployed",
    line: "Inbound call handling, qualification, and appointment routing.",
    note: "A call heard as speech and silence",
  },
];

const clientWork = [
  [
    "yachttransport-ai",
    "yachttransport.ai",
    "Client work / Allied Yacht Transport",
    "Lead architect and primary developer of the quoting, quote-sharing, and booking platform.",
  ],
  [
    "ai-voice-receptionist",
    "AI Voice Receptionist",
    "Client work / Voice AI",
    "Inbound call handling, lead qualification, and appointment routing for a service business.",
  ],
];

const moreWork = [
  [
    "clawnoly",
    "Clawnoly",
    "Agent tooling",
    "A desktop workspace for coordinating coding agents and human decisions.",
  ],
  [
    "tml-cli",
    "tml CLI",
    "Developer tooling",
    "AWS authentication tooling with a machine-readable status an agent can trust.",
  ],
  [
    "beat-the-odds",
    "Beat The Odds",
    "Full-stack systems",
    "Web and kiosk workflows, shared packages, and AWS deployment tooling.",
  ],
];

const practices = [
  [
    "Prove a check can fail before trusting a green run.",
    "Break the thing on purpose, watch the check go red, then restore it.",
  ],
  [
    "Report what was never checked as unknown, not as zero.",
    "A store that could not be read, or a scan that never ran, must not look clean.",
  ],
  [
    "Enforce tenant isolation in the database, not only in the app.",
    "Row-level security holds even when a query forgets its tenant filter.",
  ],
  [
    "Treat a silently skipped test as a failure.",
    "If the database a test needs is missing, the run stops instead of passing.",
  ],
  [
    "Keep a tamper-evident, signed audit trail, and say what it cannot prove.",
    "Hash-chained records and signed exports, with the limits written down.",
  ],
  [
    "Test the build that actually ships.",
    "A suite that passes against a copy the runtime never loads proves nothing.",
  ],
];

function WorkLines({ items }: { items: string[][] }) {
  return (
    <div className="project-lines">
      {items.map(([slug, title, label, desc]) => (
        <Link className="project-line" href={`/projects/${slug}`} key={slug}>
          <span className="eyebrow">{label}</span>
          <h3>{title}</h3>
          <p>{desc}</p>
          <ArrowUpRight size={22} aria-hidden />
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <div className="hero-stage">
        <div className="hero-canvas" aria-hidden="true">
          <HeroParallax>
            <Sketch kind="hero" trackWindowPointer />
          </HeroParallax>
        </div>
        <div className="hero-scrim" aria-hidden="true" />
      <section className="intro wrap" aria-labelledby="intro-title">
        <div className="intro-top">
          <p className="eyebrow">Full-stack / Applied AI</p>
          <p className="availability">
            <span /> Open to SF &amp; remote roles
          </p>
        </div>
        <h1 id="intro-title">
          Mali Franzese<span className="name-dot">.</span>
        </h1>
        <div className="intro-bottom">
          <p className="intro-copy">
            I build the product.
            <br />
            <span>And the checks that make it trustworthy.</span>
          </p>
          <div className="intro-detail">
            <p>
              Lead architect of Allied Yacht Transport&apos;s quoting and
              booking platform. I work in TypeScript, React, Python, and AWS,
              from multi-tenant applications to tools for AI agents.
            </p>
            <div className="actions">
              <a className="button primary" href={siteConfig.linkedin}>
                Let&apos;s talk on LinkedIn <ArrowUpRight size={17} />
              </a>
              <a className="text-link" href="/resume">
                <FileText size={17} /> Resume
              </a>
              <a className="text-link" href={siteConfig.github}>
                GitHub <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
        <a className="work-jump" href="#selected-work">
          Selected engineering work <ArrowDown size={16} />
        </a>
      </section>
      </div>
      <section
        id="selected-work"
        className="work-section"
        aria-label="Selected engineering work"
      >
        <div className="wrap client-block">
          <p className="eyebrow">Client delivery</p>
          <WorkLines items={clientWork} />
        </div>
        <IrisDivider />
        {caseStudies.map((study, i) => (
          <article
            className={`work-feature work-${study.slug}`}
            key={study.slug}
          >
            <div className="wrap">
              <div className="work-heading">
                <span className="eyebrow">
                  {String(i + 1).padStart(2, "0")} / {study.discipline}
                </span>
                <span className="status-label">{study.stage}</span>
              </div>
              <div className="work-summary">
                <div>
                  <h2>
                    <Link href={`/projects/${study.slug}`}>
                      {study.title} <ArrowUpRight aria-hidden size={28} />
                    </Link>
                  </h2>
                  <p className="work-deck">{study.headline}</p>
                </div>
                <div className="work-rationale">
                  <p className="risk-label">What could silently go wrong</p>
                  <p className="risk-line">{study.risk}</p>
                  <Link className="text-link" href={`/projects/${study.slug}`}>
                    Read the engineering case study <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
              <Reveal>
                <FlowPlate
                  index={i + 1}
                  title={study.flowTitle}
                  steps={study.flow}
                />
              </Reveal>
              <p className="stack-line">{study.stack.join(" / ")}</p>
            </div>
          </article>
        ))}
      </section>
      <IrisDivider />
      <Showcase items={signatures} />
      <IrisDivider />
      <section className="wrap section-space" aria-labelledby="arch-title">
        <div className="section-title">
          <div>
            <p className="eyebrow">Architecture</p>
            <h2 id="arch-title">Every project, drawn in isometric.</h2>
          </div>
        </div>
        <IsoViewer />
      </section>
      <IrisDivider />
      <section className="wrap section-space" aria-labelledby="map-title">
        <div className="section-title">
          <div>
            <p className="eyebrow">System map</p>
            <h2 id="map-title">How the pieces fit together.</h2>
          </div>
        </div>
        <SystemMap />
      </section>
      <IrisDivider />
      <section className="wrap section-space" aria-labelledby="more-work">
        <div className="section-title">
          <div>
            <p className="eyebrow">Across the stack</p>
            <h2 id="more-work">More work worth a conversation.</h2>
          </div>
          <Link className="text-link" href="/projects">
            All projects <ArrowUpRight size={16} />
          </Link>
        </div>
        <WorkLines items={moreWork} />
      </section>
      <IrisDivider />
      <Reveal>
      <section className="method-band" aria-labelledby="method-title">
        <div className="wrap method-grid">
          <div>
            <p className="eyebrow">How I work</p>
            <h2 id="method-title">
              A green check needs
              <br /> a good reason.
            </h2>
            <p>
              I build with coding agents. I own the review, the decisions, and
              the verification.
            </p>
          </div>
          <div className="terminal-panel">
            <div className="plate-bar">
              <span>Verification practices</span>
              <span className="plate-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
            <ol className="terminal-list">
              {practices.map(([line, detail], i) => (
                <li key={line}>
                  <span className="terminal-index" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="terminal-line">{line}</p>
                    <p className="terminal-detail">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      </Reveal>
      <div className="contact-stage">
        <div className="contact-caustics" aria-hidden="true">
          <Sketch kind="caustics" desktopOnly disposeOffscreen />
        </div>
      <section className="wrap contact-section" id="contact">
        <div>
          <p className="eyebrow">The next chapter</p>
          <h2>Let&apos;s build with a team.</h2>
          <p>
            I&apos;m looking for full-stack, forward-deployed, and applied-AI
            engineering roles. Based in San Antonio, open to San Francisco
            relocation and remote work. Messages on LinkedIn are welcome.
          </p>
        <dl className="now-facts">
          <div>
            <dt>Now</dt>
            <dd>Founder &amp; Full-Stack Engineer, The MASS Lab (2019 to present)</dd>
          </div>
          <div>
            <dt>Also</dt>
            <dd>Co-Founder &amp; CTO, Beat The Odds (Jan 2024 to present)</dd>
          </div>
          <div>
            <dt>Based</dt>
            <dd>San Antonio, TX. Open to San Francisco and remote.</dd>
          </div>
        </dl>
          <div className="actions">
            <a className="button primary" href={siteConfig.linkedin}>
              Message me on LinkedIn <ArrowUpRight size={17} />
            </a>
            <Link className="text-link" href="/about">
              More about me <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <Image
          src="/images/profile.jpg"
          alt="Mali Franzese"
          width={160}
          height={160}
          className="portrait"
        />
      </section>
      </div>
    </>
  );
}
