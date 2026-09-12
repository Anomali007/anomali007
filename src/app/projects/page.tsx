import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/constants";
export const metadata = pageMetadata(
  "Engineering work",
  "Selected full-stack, applied-AI, and developer-tooling projects by Mali Franzese. Implementation decisions and verification evidence.",
  "/projects",
);
const categories = [
  ["all", "All work"],
  ["saas", "Applications"],
  ["tools", "Developer tools"],
  ["client", "Client work"],
  ["opensource", "Open source"],
  ["game", "Games"],
];
const status = {
  live: "Deployed",
  beta: "Private beta",
  completed: "Built / delivered",
  building: "In development",
};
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
  return (
    <div className="wrap reading-page">
      <header className="page-heading">
        <p className="eyebrow">Selected work + project archive</p>
        <h1>Engineering, made inspectable.</h1>
        <p className="lede">
          The product, the decision, and the evidence behind it.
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
      <div className="project-directory">
        {filtered.map((p) => (
          <Link
            className="directory-row"
            href={`/projects/${p.slug}`}
            key={p.slug}
          >
            <div>
              <span className="eyebrow">
                {p.category} / {status[p.status]}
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
    </div>
  );
}
