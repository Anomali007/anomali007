"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { categoryLabels, projects, type Project } from "@/content/projects";

const categories = [
  ["all", "All work"],
  ["client", "Client work"],
  ["saas", "Applications"],
  ["tools", "Developer tools"],
  ["opensource", "Open source"],
  ["game", "Games"],
];

function Rows({ items }: { items: Project[] }) {
  return (
    <div className="project-directory">
      {items.map((p) => (
        <Link className="directory-row" href={`/projects/${p.slug}`} key={p.slug}>
          <div>
            <h2>{p.title}</h2>
            <p className="directory-stage">
              {p.stage.startsWith(categoryLabels[p.category]) || p.stage === categoryLabels[p.category]
                ? p.stage
                : `${categoryLabels[p.category]}, ${p.stage.toLowerCase()}`}
            </p>
          </div>
          <div>
            <p>{p.description}</p>
            <p className="stack-line">{p.techStack.join(", ")}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** Everything is in the page from the start; the filter only hides rows. */
export function ProjectDirectory() {
  const [active, setActive] = useState("all");
  useEffect(() => {
    const read = () => {
      const wanted = new URLSearchParams(window.location.search).get("category");
      setActive(categories.some(([key]) => key === wanted) ? wanted! : "all");
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const filtered = projects.filter((p) => active === "all" || p.category === active);
  const current = filtered.filter((p) => !p.archived);
  const archive = filtered.filter((p) => p.archived);
  return (
    <>
      <nav className="project-filters" aria-label="Filter projects">
        {categories.map(([key, label]) => {
          const href = key === "all" ? "/projects" : `/projects?category=${key}`;
          return (
            <a
              key={key}
              href={href}
              aria-current={key === active ? "page" : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                window.history.pushState(null, "", href);
                setActive(key);
              }}
            >
              {label}
            </a>
          );
        })}
      </nav>
      <Rows items={current} />
      {archive.length > 0 && (
        <section className="archive-group" aria-labelledby="archive-title">
          <h2 id="archive-title">Earlier and smaller projects</h2>
          <Rows items={archive} />
        </section>
      )}
    </>
  );
}
