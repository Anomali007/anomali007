import { ProjectDirectory } from "@/components/project-directory";
import { pageMetadata } from "@/lib/constants";
export const metadata = pageMetadata(
  "Engineering work",
  "Selected full-stack, applied-AI, and developer-tooling projects by Mali Franzese. Implementation decisions and verification evidence.",
  "/projects",
);

export default function Projects() {
  return (
    <div className="wrap reading-page">
      <header className="page-heading">
        <h1>Engineering work</h1>
        <p className="lede">
          Client deliveries, products and tools. Each case study covers what I built, how I checked it and where the checks stop.
        </p>
      </header>
      <ProjectDirectory />
    </div>
  );
}
