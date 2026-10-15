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
          label="Isometric illustration of how the projects relate: Clawnoly and the tml CLI are tooling, Token Holder is agent infrastructure, and the products sit on top."
        />
        <p className="iso-hint">Hover a block. Drag to tilt.</p>
      </div>
      <figcaption className="iso-legend">
        <p className="eyebrow">{dg.caption}</p>
        <p className="iso-note">
          Dashed lines show tooling I use while building. Solid lines show a
          direct technical link.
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
