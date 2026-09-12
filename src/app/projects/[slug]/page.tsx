import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projects } from "@/content/projects";
import { caseStudies } from "@/content/case-studies";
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
  const study = caseStudies.find((p) => p.slug === slug);
  return (
    <article className="wrap reading-page case-page">
      <Link className="text-link back-link" href="/projects">
        <ArrowLeft size={16} /> All work
      </Link>
      <header className="page-heading">
        <p className="eyebrow">
          {study?.discipline || project.category} /{" "}
          {study?.status ||
            {
              live: "Deployed",
              beta: "Private beta",
              completed: "Built / delivered",
              building: "In development",
            }[project.status]}
        </p>
        <h1>{project.title}</h1>
        <p className="lede">{study?.headline || project.description}</p>
        <p className="stack-line">{project.techStack.join(" / ")}</p>
        <div className="actions">
          {project.url && (
            <a className="text-link" href={project.url}>
              Public website <ArrowUpRight size={16} />
            </a>
          )}
          {project.repoUrl && (
            <a className="text-link" href={project.repoUrl}>
              Public source <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </header>
      {study && (
        <figure className="case-image">
          <Image
            src={`/images/work/${slug}.jpg`}
            alt={study.imageAlt}
            width={1440}
            height={960}
            sizes="(max-width: 1200px) 94vw, 1160px"
            priority
          />
          <figcaption>
            Public product page, captured 2026-09-12. The implementation
            discussed below lives in a private repository.
          </figcaption>
        </figure>
      )}
      {study ? (
        <div className="case-body">
          <div className="case-meta">
            <p className="eyebrow">My role</p>
            <p>{study.role}</p>
            <p className="eyebrow">Source review</p>
            <p>2026-09-12</p>
          </div>
          <div className="prose">
            <section>
              <h2>The problem</h2>
              <p>{study.problem}</p>
            </section>
            <section>
              <h2>The engineering decision</h2>
              <p>{study.decision}</p>
            </section>
            <section>
              <h2>How it is checked</h2>
              <p>{study.verification}</p>
            </section>
            <section>
              <h2>Scope and limits</h2>
              <p>{study.scope}</p>
            </section>
            <details className="source-details">
              <summary>Implementation references</summary>
              <p>
                Private repository paths reviewed for this case study. These
                identify the implementation and test code, not a claim that
                every integration test was rerun for this portfolio.
              </p>
              <ul>
                {study.sourceFiles.map((file) => (
                  <li key={file}>
                    <code>{file}</code>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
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
          <h2>Scope and status</h2>
          <p>{project.limits}</p>
        </div>
      )}
      {project.metrics && (
        <p className="historical-metric">
          Repository activity: {project.metrics}. Verified 2026-09-11 across
          refs; an activity measure, not a quality or adoption metric.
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
