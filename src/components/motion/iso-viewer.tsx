"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { IsoStory } from "./iso-story";
import { diagrams, viewerOrder, projectDiagram } from "@/content/diagrams";

const slugFor = (id: string) =>
  Object.entries(projectDiagram).find(([, v]) => v === id)?.[0] || "";

/** Home-page viewer: pick a project and watch how it works. */
export function IsoViewer() {
  const [id, setId] = useState(viewerOrder[0]);
  return (
    <div className="iso-viewer">
      <div className="iso-tabs" role="tablist" aria-label="Choose a project">
        {viewerOrder.map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={v === id}
            className="iso-tab"
            onClick={() => setId(v)}
          >
            {diagrams[v].title}
          </button>
        ))}
      </div>
      <IsoStory key={id} id={id} />
      <p className="iso-caption">
        <Link className="text-link" href={`/projects/${slugFor(id)}`}>
          Read about {diagrams[id].title} <ArrowUpRight size={15} />
        </Link>
      </p>
    </div>
  );
}
