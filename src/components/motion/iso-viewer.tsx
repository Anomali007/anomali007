"use client";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { IsoStory } from "./iso-story";
import { diagrams, viewerOrder, projectDiagram } from "@/content/diagrams";

const slugFor = (id: string) =>
  Object.entries(projectDiagram).find(([, v]) => v === id)?.[0] || "";

/**
 * Home-page viewer: pick a project and watch how it works. If nobody touches
 * it, each story plays once and the next project starts on its own.
 */
export function IsoViewer() {
  const [id, setId] = useState(viewerOrder[0]);
  const touched = useRef(false);
  const next = useCallback(() => {
    if (touched.current) return;
    setId((cur) => viewerOrder[(viewerOrder.indexOf(cur) + 1) % viewerOrder.length]);
  }, []);
  const touch = useCallback(() => {
    touched.current = true;
  }, []);
  return (
    <div className="iso-viewer">
      <div className="iso-tabs" role="tablist" aria-label="Choose a project">
        {viewerOrder.map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={v === id}
            className="iso-tab"
            onClick={() => {
              touch();
              setId(v);
            }}
          >
            {diagrams[v].title}
          </button>
        ))}
      </div>
      <IsoStory key={id} id={id} onLoop={next} onInteract={touch} />
      <p className="iso-caption">
        <Link className="text-link" href={`/projects/${slugFor(id)}`}>
          Read about {diagrams[id].title} <ArrowUpRight size={15} />
        </Link>
      </p>
    </div>
  );
}
