import { Sketch } from "./sketch";
import { diagrams } from "@/content/diagrams";

/** Hero visual for a project page: an isometric illustration plus a text legend. */
export function IsoScene({ id, className = "" }: { id: string; className?: string }) {
  const dg = diagrams[id];
  if (!dg) return null;
  const layers = [...dg.layers].reverse();
  return (
    <figure className={`iso-scene ${className}`}>
      <div className="iso-stage">
        <Sketch
          kind="iso"
          diagram={id}
          disposeOffscreen
          label={`${dg.title}: isometric illustration of the architecture. ${dg.nodes
            .map((n) => `${n.label}: ${n.tip}`)
            .join(". ")}.`}
        />
        <p className="iso-hint">Hover a block. Drag to tilt.</p>
      </div>
      <figcaption className="iso-legend">
        <p className="eyebrow">{dg.caption}</p>
        {layers.map((l) => (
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
      </figcaption>
    </figure>
  );
}
