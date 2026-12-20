import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categoryLabels, projects, type Project } from "@/content/projects";
import { pageMetadata } from "@/lib/constants";
export const metadata = pageMetadata(
  "Engineering work",
  "Selected full-stack, applied-AI, and developer-tooling projects by Mali Franzese. Implementation decisions and verification evidence.",
  "/projects",
);
const categories = [
  ["all", "All work"],
  ["client", "Client work"],
  ["saas", "Applications"],
  ["tools", "Developer tools"],
  ["opensource", "Open source"],
  ["game", "Games"],
];

function Rows({ items, offset = 0 }: { items: Project[]; offset?: number }) {
  return (
    <div className="project-directory">
      {items.map((p, i) => (
        <Link
          className="directory-row"
          href={`/projects/${p.slug}`}
          key={p.slug}
        >
          <div>
            <span className="eyebrow">
              <span className="row-index">
                {String(offset + i + 1).padStart(2, "0")}
              </span>{" "}
              {p.stage.startsWith(categoryLabels[p.category])
                ? p.stage
                : `${categoryLabels[p.category]} / ${p.stage}`}
            </span>
            <h2>{p.title}</h2>
          </div>
          <div>
            <p>{p.description}</p>
            <p className="stack-line">{p.techStack.join(" / ")}</p>
          </div>
          <ArrowUpRight size={22} aria-hidden />
        </Link>
      ))}
    </div>
  );
}

export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const active = categories.some(([key]) => key === category)
    ? category
    : "all";
  const filtered = projects.filter(
    (p) => active === "all" || p.category === active,
  );
  const current = filtered.filter((p) => !p.archived);
  const archive = filtered.filter((p) => p.archived);
  return (
    <div className="wrap reading-page">
      <header className="page-heading">
        <p className="eyebrow">Selected work + project archive</p>
        <h1>Engineering work.</h1>
        <p className="lede">
          Client deliveries, products and tools. Each case study covers what I built, how I checked it and where the checks stop.
        </p>
      </header>
      <nav className="project-filters" aria-label="Filter projects">
        {categories.map(([key, label]) => (
          <Link
            key={key}
            href={key === "all" ? "/projects" : `/projects?category=${key}`}
            aria-current={key === active ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Rows items={current} />
      {archive.length > 0 && (
        <section className="archive-group" aria-labelledby="archive-title">
          <p className="eyebrow">Archive</p>
          <h2 id="archive-title">Earlier and smaller projects.</h2>
          <Rows items={archive} offset={current.length} />
        </section>
      )}
    </div>
  );
}
