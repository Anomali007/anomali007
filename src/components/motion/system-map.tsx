import { Sketch } from "./sketch";
import { diagrams } from "@/content/diagrams";

/** Isometric system map: how the projects relate. */
export function SystemMap() {
  const dg = diagrams.system;
  return (
    <figure className="iso-scene system-map">
      <div className="iso-stage">
        <Sketch
          kind="iso"
          diagram="system"
          disposeOffscreen
          label="Isometric illustration of how the projects relate to the person who builds them: Mali, the Clawnoly agent workspace he builds with, and the products and client work."
        />
        <p className="iso-hint">Hover a prop. Drag to tilt.</p>
      </div>
      <figcaption className="iso-legend">
        <p className="eyebrow">{dg.caption}</p>
        <p className="iso-note">
          Dashed lines show a tool I use while building the products.
        </p>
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
      </figcaption>
    </figure>
  );
}
