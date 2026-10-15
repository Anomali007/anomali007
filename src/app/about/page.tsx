import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pageMetadata, siteConfig } from "@/lib/constants";
export const metadata = pageMetadata(
  "About",
  "Mali Franzese: full-stack engineer, founder, and builder of applied-AI systems. Open to SF and remote engineering roles.",
  "/about",
);
export default function About() {
  return (
    <div className="wrap reading-page">
      <header className="page-heading">
        <p className="eyebrow">About</p>
        <h1>
          An engineer who follows{" "}
          <br />
          the whole request.
        </h1>
        <p className="lede">
          I&apos;m Mali Franzese. I build products across the UI, API, data,
          identity, and deployment layers.
        </p>
      </header>
      <div className="about-grid">
        <Image
          src="/images/profile.jpg"
          alt="Mali Franzese"
          width={320}
          height={320}
          className="about-portrait"
          priority
        />
        <div className="prose">
          <p>
            I work through The MASS Lab, building client software and internal
            products. My work includes logistics quoting and booking,
            multi-tenant applications, voice-agent integrations, and desktop
            tools for coordinating coding agents.
          </p>
          <p>
            I use AI-assisted development throughout that work. My
            responsibility is deciding what to build, understanding the
            tradeoffs, reviewing the implementation, and checking the behavior
            that actually ships.
          </p>
          <p>
            I&apos;m now looking for a full-time engineering role with shared
            team ownership and sustained feedback. My focus is full-stack,
            forward-deployed, and applied-AI engineering. I&apos;m based in San
            Antonio and open to San Francisco relocation or remote work.
          </p>
          <p>
            My path started in electrical engineering at Arizona State. I
            taught myself Swift and shipped two small client apps in 2016,
            went through Hack Reactor in Los Angeles in 2018 and 2019, and
            built small automated-farming systems with IoT devices on AWS.
            I still gravitate toward software that touches a physical or
            operational system.
          </p>
          <a className="text-link" href={siteConfig.linkedin}>
            Connect on LinkedIn <ArrowUpRight size={16} />
          </a>
          {" "}
          <a className="text-link" href={siteConfig.github}>
            GitHub <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <section className="section-space">
        <p className="eyebrow">Experience</p>
        <ol className="experience-list">
          <li>
            <time>2019 - Present</time>
            <div>
              <h2>The MASS Lab</h2>
              <p>Founder &amp; Full-Stack Engineer</p>
              <p>
                Client delivery and internal products. Engineering work dates
                from 2019; the company was formed in 2017.
              </p>
            </div>
          </li>
          <li>
            <time>Jan 2024 - Present</time>
            <div>
              <h2>Beat The Odds</h2>
              <p>Co-Founder &amp; CTO</p>
              <p>
                Architecture, application implementation, and deployment
                workflows.
              </p>
            </div>
          </li>
          <li>
            <time>May - Jun 2026</time>
            <div>
              <h2>Coding-Agent Evaluation</h2>
              <p>Contract</p>
              <p>
                Paid evaluations against defined rubrics, using implementation
                and test evidence to assess task outcomes.
              </p>
            </div>
          </li>
          <li>
            <time>Jan 2023 - Jun 2024</time>
            <div>
              <h2>Goldcoast Mecca</h2>
              <p>Software Contributor</p>
              <p>Web and dashboard software for a family-owned venture.</p>
            </div>
          </li>
          <li>
            <time>Jun 2021 - Apr 2022</time>
            <div>
              <h2>Inter-Con Security Systems</h2>
              <p>Junior Software Engineer</p>
              <p>
                FastAPI and Python serverless APIs on AWS Lambda and DynamoDB,
                plus Flutter mobile features for patrol officers in the field.
              </p>
            </div>
          </li>
        </ol>
      </section>
      <section className="education">
        <p className="eyebrow">Education</p>
        <h2>B.S. Cybersecurity &amp; Information Assurance</h2>
        <p>Western Governors University / In progress, expected Dec 2026</p>
        <p>
          Hack Reactor / Advanced Software Engineering Immersive, Los Angeles
          / Sep 2018 - Apr 2019
        </p>
        <p>Arizona State University / Electrical Engineering coursework</p>
      </section>
      <section className="section-space prose">
        <h2>Code, context, and verification.</h2>
        <p>
          Much of this work lives in private repositories, so the case studies
          describe what is verified in plain language, along with the limits.
          I can walk through the implementation in conversation.
        </p>
        <p className="honesty-line">
          A note on claims: this site describes what I built and the stage it
          is at. It does not claim users, revenue, or business impact for any
          project.
        </p>
        <Link className="text-link" href="/projects">
          Explore the work <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
