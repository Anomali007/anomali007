import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, FileDown } from "lucide-react";
import { siteConfig } from "@/lib/constants";
import { caseStudies } from "@/content/case-studies";

export default function Home() {
  return (
    <>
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
              TypeScript, React, Python, and AWS.
              <br />
              From multi-tenant applications to tools for AI agents, I work
              across implementation, testing, and deployment.
            </p>
            <div className="actions">
              <a className="button primary" href={siteConfig.linkedin}>
                Let&apos;s talk on LinkedIn <ArrowUpRight size={17} />
              </a>
              <a className="text-link" href="/resume">
                <FileDown size={17} /> Resume
              </a>
            </div>
          </div>
        </div>
        <a className="work-jump" href="#selected-work">
          Selected engineering work <ArrowDown size={16} />
        </a>
      </section>
      <section
        id="selected-work"
        className="work-section"
        aria-label="Selected engineering work"
      >
        {caseStudies.map((study, i) => (
          <article
            className={`work-feature work-${study.slug}`}
            key={study.slug}
          >
            <div className="wrap">
              <div className="work-heading">
                <span className="eyebrow">
                  0{i + 1} / {study.discipline}
                </span>
                <span className="status-label">{study.status}</span>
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
                  <p>{study.summary}</p>
                  <Link className="text-link" href={`/projects/${study.slug}`}>
                    Read the engineering case study <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
              <Link
                className="work-image-link"
                href={`/projects/${study.slug}`}
                aria-label={`Read ${study.title} case study`}
              >
                <Image
                  src={`/images/work/${study.slug}.jpg`}
                  alt={study.imageAlt}
                  width={1440}
                  height={960}
                  sizes="(max-width: 1200px) 94vw, 1160px"
                  className="work-image"
                  priority={i === 0}
                />
              </Link>
              <div className="image-caption">
                <span>Public product page / captured 2026-09-12</span>
                <span>{study.stack.join(" / ")}</span>
              </div>
            </div>
          </article>
        ))}
      </section>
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
        <div className="project-lines">
          {[
            [
              "yachttransport-ai",
              "yachttransport.ai",
              "Client delivery",
              "Quoting, quote sharing, and booking workflows for Allied Yacht Transport.",
            ],
            [
              "clawnoly",
              "Clawnoly",
              "Agent tooling",
              "A desktop workspace for coordinating coding agents and human decisions.",
            ],
            [
              "beat-the-odds",
              "Beat The Odds",
              "Full-stack systems",
              "Web and kiosk workflows, shared packages, and AWS deployment tooling.",
            ],
          ].map(([slug, title, label, desc]) => (
            <Link
              className="project-line"
              href={`/projects/${slug}`}
              key={slug}
            >
              <span className="eyebrow">{label}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
              <ArrowUpRight size={22} aria-hidden />
            </Link>
          ))}
        </div>
      </section>
      <section className="method-band">
        <div className="wrap method-grid">
          <div>
            <p className="eyebrow">How I work</p>
            <h2>
              A green check needs
              <br />a good reason.
            </h2>
            <p>
              I build with coding agents. I own the review, the decisions, and
              the verification.
            </p>
          </div>
          <ol className="method-list">
            <li>
              <span>01</span>
              <div>
                <h3>Define the boundary.</h3>
                <p>
                  What may the system read, change, or infer? Make those limits
                  part of the implementation.
                </p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Prove the check can fail.</h3>
                <p>
                  Use negative controls and inspect the artifact the test
                  actually reaches.
                </p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Follow the behavior through.</h3>
                <p>
                  Trace the request across the UI, API, identity layer, and
                  deployment. Record what was observed.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>
      <section className="wrap contact-section" id="contact">
        <div>
          <p className="eyebrow">The next chapter</p>
          <h2>Let&apos;s build with a team.</h2>
          <p>
            I&apos;m looking for full-stack, forward-deployed, and applied-AI
            engineering roles. Based in San Antonio, open to San Francisco
            relocation and remote work.
          </p>
          <div className="actions">
            <a className="button primary" href={siteConfig.linkedin}>
              Connect on LinkedIn <ArrowUpRight size={17} />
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
    </>
  );
}
