"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Sketch } from "./sketch";
import { diagrams } from "@/content/diagrams";
import type { Ctl } from "./sketches";

/** The control object is shared with the p5 sketch, which reads it every frame. */
function patch(c: Ctl, p: Partial<Ctl>) {
  Object.assign(c, p);
}

/**
 * A looping, step-through isometric story. The scene advances on its own and
 * pauses briefly when you step it yourself. Every beat has a caption; the full
 * list is always on the page as plain text.
 */
export function IsoStory({ id }: { id: string }) {
  const dg = diagrams[id];
  const beats = dg.beats || [];
  const [ctl] = useState<Ctl>(() => ({ beat: 0, hold: 0 }));
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    patch(ctl, { onBeat: (n) => setBeat(n) });
    return () => patch(ctl, { onBeat: undefined });
  }, [ctl]);

  const go = (n: number) => {
    const next = (n + beats.length) % beats.length;
    patch(ctl, { beat: next, hold: 540 });
    setBeat(next);
    ctl.redraw?.();
  };

  return (
    <figure className="iso-scene iso-story">
      <div className="iso-stage">
        <Sketch
          kind="iso"
          diagram={id}
          control={ctl}
          disposeOffscreen
          label={`${dg.title}: an isometric illustration of how it works. ${beats
            .map((b, i) => `Step ${i + 1}: ${b.caption}`)
            .join(" ")}`}
        />
        <p className="iso-hint">Hover a prop. Drag to tilt.</p>
      </div>
      <figcaption className="iso-legend">
        <p className="eyebrow">{dg.caption}</p>
        <p className="story-now" aria-live="polite">
          <span className="story-count">
            Step {beat + 1} of {beats.length}
          </span>
          {beats[beat]?.caption}
        </p>
        <div className="story-controls">
          <button type="button" className="story-btn" aria-label="Previous step" onClick={() => go(beat - 1)}>
            <ChevronLeft size={16} aria-hidden />
          </button>
          <div className="story-dots" role="group" aria-label="Steps">
            {beats.map((_, i) => (
              <button
                key={i}
                type="button"
                className="story-dot"
                aria-label={`Step ${i + 1}`}
                aria-current={i === beat ? "step" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button type="button" className="story-btn" aria-label="Next step" onClick={() => go(beat + 1)}>
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
        <ol className="story-steps">
          {beats.map((b, i) => (
            <li key={i} data-current={i === beat ? "true" : "false"}>
              {b.caption}
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
