import { Sketch } from "./sketch";
import { diagrams } from "@/content/diagrams";
import { scenes } from "./scenes";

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
        <ul className="system-list">
          {scenes.system.props.map((n) => (
            <li key={n.id}>
              <strong>{n.label}</strong>
              <span>{n.tip}</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
