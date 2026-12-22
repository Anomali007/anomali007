import type { FlowStep } from "@/content/case-studies";

/** Brass-on-black plate describing a mechanism in plain language. */
export function FlowPlate({
  index,
  title,
  steps,
}: {
  index: number;
  title: string;
  steps: FlowStep[];
}) {
  const id = `flow-${index}`;
  return (
    <figure className="night flow-plate" aria-labelledby={id}>
      <figcaption className="plate-bar">
        <span id={id}>
          Fig. {String(index).padStart(2, "0")} / {title}
        </span>
        <span className="plate-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </figcaption>
      <ol className="flow-steps">
        {steps.map((step, i) => (
          <li key={step.label}>
            <span className="flow-index">{String(i + 1).padStart(2, "0")}</span>
            <strong>{step.label}</strong>
            <span className="flow-detail">{step.detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
