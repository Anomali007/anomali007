"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Sketch } from "./sketch";
import { diagrams } from "@/content/diagrams";
import { BEAT_MS } from "./story-const";
import type { Ctl } from "./sketches";

/** The control object is shared with the p5 sketch, which reads it every frame. */
function patch(c: Ctl, p: Partial<Ctl>) {
  Object.assign(c, p);
}

/**
 * A looping isometric story that plays on its own while it is on screen. It
 * waits while you hover or focus it, and after you step it yourself. Every
 * step has a number, a plain-English title, a progress bar that fills while it
 * plays, and a line of explanation; the whole outline is always on the page.
 */
export function IsoStory({
  id,
  onLoop,
  onInteract,
}: {
  id: string;
  onLoop?: () => void;
  onInteract?: () => void;
}) {
  const dg = diagrams[id];
  const beats = dg.beats;
  const [ctl] = useState<Ctl>(() => ({ beat: 0, holdMs: 0, paused: false }));
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    patch(ctl, { onBeat: (n) => setBeat(n), onPlaying: (v) => setPlaying(v), onLoop: () => onLoop?.() });
    return () => patch(ctl, { onBeat: undefined, onPlaying: undefined, onLoop: undefined });
  }, [ctl, onLoop]);

  const go = (n: number) => {
    const next = (n + beats.length) % beats.length;
    patch(ctl, { beat: next, holdMs: 8000 });
    setBeat(next);
    onInteract?.();
    ctl.redraw?.();
  };
  const hold = (v: boolean) => patch(ctl, { paused: v });

  return (
    <figure
      className="night iso-scene iso-story"
      data-playing={playing ? "true" : "false"}
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocusCapture={() => hold(true)}
      onBlurCapture={() => hold(false)}
    >
      <div className="iso-stage">
        <Sketch
          kind="iso"
          diagram={id}
          control={ctl}
          disposeOffscreen
          label={`${dg.title}: an isometric illustration of how it works. ${beats
            .map((b, i) => `Step ${i + 1}, ${b.title}: ${b.caption}`)
            .join(" ")}`}
        />
        <p className="iso-hint">Hover a prop. Drag to tilt.</p>
      </div>
      <figcaption className="iso-legend">
        <p className="eyebrow">{dg.caption}</p>
        <div className="story-head" aria-live="polite">
          <span className="story-count">
            Step {beat + 1} of {beats.length}
          </span>
          <strong className="story-title">{beats[beat]?.title}</strong>
          <span className="story-now">{beats[beat]?.caption}</span>
        </div>
        <div className="story-segs" role="group" aria-label="Steps">
          {beats.map((b, i) => (
            <button
              key={i}
              type="button"
              className="story-seg"
              data-state={i < beat ? "done" : i === beat ? "active" : "todo"}
              aria-label={`Step ${i + 1}: ${b.title}`}
              aria-current={i === beat ? "step" : undefined}
              onClick={() => go(i)}
            >
              <span
                key={i === beat ? `a${beat}` : `s${i}`}
                className="story-fill"
                style={{ animationDuration: `${BEAT_MS}ms` }}
              />
            </button>
          ))}
        </div>
        <ol className="story-steps">
          {beats.map((b, i) => (
            <li key={i} data-state={i < beat ? "done" : i === beat ? "active" : "todo"}>
              <button type="button" className="story-step" onClick={() => go(i)} aria-label={`Go to step ${i + 1}: ${b.title}`}>
                <span className="story-badge" aria-hidden="true">
                  {i < beat ? <Check size={13} strokeWidth={3} /> : i + 1}
                </span>
                <span className="story-step-text">
                  <strong>{b.title}</strong>
                  <span>{b.caption}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
