import Link from "next/link";
import { caseStudies } from "@/content/case-studies";
import { pageMetadata } from "@/lib/constants";
export const metadata = pageMetadata(
  "Engineering notes",
  "Implementation decisions and verification notes from Mali Franzese's full-stack and applied-AI work.",
  "/blog",
);
export default function Notes() {
  return (
    <div className="wrap reading-page">
      <header className="page-heading">
        <p className="eyebrow">Engineering notes</p>
        <h1>Decisions behind the software.</h1>
        <p className="lede">
          Specific implementation choices, with the evidence and limits
          alongside them.
        </p>
      </header>
      <div className="archive-list">
        {caseStudies.map((s) => (
          <Link href={`/projects/${s.slug}`} key={s.slug}>
            <p className="eyebrow">{s.title}</p>
            <h2>{s.headline}</h2>
            <p>{s.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
