import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Project } from "@/content/projects";
import { YachtModel } from "./yacht-model";

const steps = [
  ["Voice demo", "A working voice AI demo set the direction."],
  ["Quoting", "The platform used pricing data in PostgreSQL to calculate a quote."],
  ["Quote sharing", "The team could share the quote in the same workflow."],
  ["Booking", "I built booking management and separate dashboards for operations and administration."],
  ["Handoff", "I documented the workflows and delivered automated checks and automated database migrations."],
];

export function YachtCase({ project }: { project: Project }) {
  return (
    <article className="night room">
    <div className="wrap">
      <YachtModel
        heading={
          <header className="lift-heading">
            <p className="eyebrow">{project.stage}</p>
            <h1>{project.title}</h1>
            <p>I was lead architect and primary developer for Allied Yacht Transport’s quoting and booking software.</p>
          </header>
        }
        captions={
          <ol className="model-steps" role="list">
            {steps.map(([label, description]) => (
              <li key={label}>
                <h2>{label}</h2>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        }
      />
      <div className="yacht-links">
        <Link className="text-link" href="/projects"><ArrowLeft size={16} /> All work</Link>
        <p className="stack-line">{project.techStack.join(", ")}</p>
        <a className="text-link" href={project.url}>Public website</a>
      </div>
    </div>
    </article>
  );
}
