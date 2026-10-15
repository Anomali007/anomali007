"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Sketch } from "./sketch";
import { diagrams, viewerOrder, projectDiagram } from "@/content/diagrams";

const slugFor = (id: string) =>
  Object.entries(projectDiagram).find(([, v]) => v === id)?.[0] || "";

/** Home-page viewer: one isometric canvas, switchable between every project. */
export function IsoViewer() {
  const [id, setId] = useState(viewerOrder[0]);
  const dg = diagrams[id];
  return (
    <div className="iso-scene iso-viewer">
      <div className="iso-stage" role="tabpanel">
        <Sketch
          key={id}
          kind="iso"
          diagram={id}
          disposeOffscreen
          label={`${dg.title}: isometric illustration of the architecture.`}
        />
        <p className="iso-hint">Hover a block. Drag to tilt.</p>
      </div>
      <div className="iso-legend">
        <div className="iso-tabs" role="tablist" aria-label="Choose a project architecture">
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
        <p className="eyebrow">{dg.caption}</p>
        {[...dg.layers].reverse().map((l) => (
          <div key={l.id} className="iso-legend-layer">
            <h3>{l.label}</h3>
            <ul>
              {dg.nodes
                .filter((n) => n.layer === l.id)
                .map((n) => (
                  <li key={n.id}>
                    <strong>{n.label}</strong>
                    <span>{n.tip}</span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <Link className="text-link" href={`/projects/${slugFor(id)}`}>
          Read the project <ArrowUpRight size={15} />
        </Link>
      </div>
    </div>
  );
}
