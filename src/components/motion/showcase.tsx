"use client";
import { useEffect, useState } from "react";
import { Sketch } from "./sketch";
import { useScrollVar } from "./scroll-motion";
import type { SketchKind } from "./sketches";

export type ShowcaseItem = {
  kind: SketchKind;
  title: string;
  stage: string;
  line: string;
  note: string;
};

/**
 * A sticky scroll stage. As the section scrolls, each project's generative
 * signature wipes up over the last through a brass-edged mask, while its
 * layers move at different rates. Without JS or with reduced motion it is a
 * plain stack of static frames.
 */
export function Showcase({ items }: { items: ShowcaseItem[] }) {
  const ref = useScrollVar<HTMLElement>("through");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const p = parseFloat(el.style.getPropertyValue("--p") || "0");
      const i = Math.min(items.length - 1, Math.floor(p * items.length));
      setIndex((cur) => (cur === i ? cur : i));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    tick();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items.length, ref]);

  return (
    <section
      ref={ref}
      className="showcase"
      style={{ ["--n" as string]: items.length }}
      aria-labelledby="showcase-title"
    >
      <div className="showcase-sticky">
        <div className="showcase-caustics" aria-hidden="true">
          <Sketch kind="caustics" desktopOnly disposeOffscreen />
        </div>
        <div className="wrap showcase-grid">
          <div className="showcase-copy">
            <p className="eyebrow">Signatures</p>
            <h2 id="showcase-title">Each project, drawn the way it works.</h2>
            <ol className="showcase-list">
              {items.map((it, i) => (
                <li key={it.title} data-current={i === index ? "true" : "false"}>
                  <span className="flow-index">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{it.title}</strong>
                    <span className="status-label inline">{it.stage}</span>
                    <p>{it.line}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="showcase-stage">
            {items.map((it, i) => (
              <figure
                className="showcase-panel"
                key={it.title}
                style={{ ["--i" as string]: i }}
                data-current={i === index ? "true" : "false"}
              >
                <Sketch
                  kind={it.kind}
                  label={`${it.title}: ${it.note}`}
                  active={i === index}
                  disposeOffscreen
                />
                <figcaption>
                  <span>{String(i + 1).padStart(2, "0")} / {it.title}</span>
                  <span>{it.note}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
