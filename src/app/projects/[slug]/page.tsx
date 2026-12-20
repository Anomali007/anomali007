import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { categoryLabels, projects } from "@/content/projects";
import { caseStudies } from "@/content/case-studies";
import { FlowPlate } from "@/components/flow-plate";
import { YachtCase } from "@/components/yacht-case";
import { IsoScene } from "@/components/motion/iso-scene";
import { projectDiagram } from "@/content/diagrams";
import { pageMetadata, siteConfig } from "@/lib/constants";
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return p ? pageMetadata(p.title, p.description, `/projects/${slug}`) : {};
}
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  if (slug === "yachttransport-ai") return <YachtCase project={project} />;
  const studyIndex = caseStudies.findIndex((p) => p.slug === slug);
  const study = studyIndex >= 0 ? caseStudies[studyIndex] : undefined;
  return (
    <article className="wrap reading-page case-page">
      <Link className="text-link back-link" href="/projects">
        <ArrowLeft size={16} /> All work
      </Link>
      <header className="page-heading">
        <p className="eyebrow">
          {study?.discipline || categoryLabels[project.category]}
          <span className="status-label inline">{project.stage}</span>
        </p>
        <h1>{project.title}</h1>
        <p className="lede">{study?.headline || project.description}</p>
        <p className="stack-line">{project.techStack.join(" / ")}</p>
        <div className="actions">
          {project.url && (
            <a className="text-link" href={project.url}>
              {project.category === "game" ? "Play it" : "Public website"} <ArrowUpRight size={16} />
            </a>
          )}
          {project.repoUrl && (
            <a className="text-link" href={project.repoUrl}>
              Public source <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </header>
      {projectDiagram[slug] && <IsoScene id={projectDiagram[slug]} />}
      {study ? (
        <>
          <FlowPlate
            index={studyIndex + 1}
            title={study.flowTitle}
            steps={study.flow}
          />
          <div className="case-body">
            <dl className="case-meta">
              <dt className="eyebrow">Role</dt>
              <dd>{study.role}</dd>
              <dt className="eyebrow">Stack</dt>
              <dd>{study.stack.join(", ")}</dd>
              <dt className="eyebrow">Stage</dt>
              <dd>{study.stage}</dd>
            </dl>
            <div className="prose">
              <section>
                <h2>What could silently go wrong</h2>
                <p className="risk-statement">{study.risk}</p>
                <p>{study.riskContext}</p>
              </section>
              <section>
                <h2>The approach</h2>
                <ul>
                  {study.approach.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h2>How it is verified</h2>
                <ul>
                  {study.verified.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h2>Limits</h2>
                <ul>
                  {study.limits.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="source-note">
                  The source repository is private. I can walk through the
                  implementation in conversation.
                </p>
              </section>
            </div>
          </div>
        </>
      ) : (
        <div className="prose case-prose">
          {project.longDescription.split("\n\n").map((p) => (
            <p key={p}>{p}</p>
          ))}
          {project.highlights.length > 0 && (
            <>
              <h2>Implementation</h2>
              <ul>
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {project.metrics && (
        <p className="historical-metric">
          Repository activity: {project.metrics} (counted 2026-09-11).
        </p>
      )}
      <section className="case-contact">
        <h2>Want to talk through the tradeoffs?</h2>
        <a className="button primary" href={siteConfig.linkedin}>
          Connect on LinkedIn <ArrowUpRight size={17} />
        </a>
        <Link className="text-link" href="/projects">
          More engineering work <ArrowUpRight size={16} />
        </Link>
      </section>
    </article>
  );
}
