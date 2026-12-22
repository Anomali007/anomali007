import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pageMetadata, siteConfig } from "@/lib/constants";
export const metadata = pageMetadata(
  "About",
  "Mali Franzese is a full-stack engineer and founder in Central Texas building client software and applied AI systems.",
  "/about",
);
export default function About() {
  return (
    <div className="wrap reading-page">
      <header className="page-heading about-heading">
        <Image
          src="/images/mali-franzese.webp"
          alt="Mali Franzese smiling with arms crossed, in a white polo, beside a tall leafy plant."
          width={1200}
          height={1500}
          priority
        />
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
        <p className="eyebrow">Founder-Engineer at The MASS Lab, Central Texas</p>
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
            forward-deployed, and applied-AI engineering. I’m based in Central Texas and open to remote work.
          </p>
          <p>
            My path started in electrical engineering at Arizona State. I
            taught myself Swift and shipped two small client apps in 2016,
            went through Hack Reactor in 2018 and 2019, and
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
        <h2>Experience</h2>
        <ol className="experience-list">
          <li>
            <time>2019 - Present</time>
            <div>
              <h3>The MASS Lab</h3>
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
              <h3>Beat The Odds</h3>
              <p>Co-Founder &amp; CTO</p>
              <p>
                Architecture, implementation and deployment for a real-money fantasy sports product.
              </p>
            </div>
          </li>
          <li>
            <time>May - Jun 2026</time>
            <div>
              <h3>Coding-Agent Evaluation</h3>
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
              <h3>Goldcoast Mecca</h3>
              <p>Software Contributor</p>
              <p>Web and dashboard software for a family-owned venture.</p>
            </div>
          </li>
          <li>
            <time>Jun 2021 - Apr 2022</time>
            <div>
              <h3>Inter-Con Security Systems</h3>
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
        <h2>Education</h2>
        <p><strong>Western Governors University.</strong> B.S. Computer Science, in progress.</p>
        <p><strong>Hack Reactor.</strong> Advanced Software Engineering Immersive, Sep 2018 - Apr 2019.</p>
        <p><strong>Arizona State University.</strong> Electrical engineering coursework.</p>
      </section>
      <section className="section-space prose">
        <h2>Code, context, and verification.</h2>
        <p>
          Much of this work lives in private repositories, so the case studies
          describe what is verified in plain language, along with the limits.
          I can walk through the implementation in conversation.
        </p>
        <Link className="text-link" href="/projects">
          See the work
        </Link>
      </section>
    </div>
  );
}
