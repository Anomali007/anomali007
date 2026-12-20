"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useScrollVar } from "./motion/scroll-motion";
import "./yacht-model.css";

// Bottom to top, in pixels on the 1280 × 1720 registration canvas.
const plates = [
  ["handoff", 146],
  ["booking", 327],
  ["sharing", 508],
  ["quoting", 689],
  ["voice", 870],
] as const;
const pieces = ["base", ...plates.map(([name]) => name), "hood"];
const source = (name: string) => `/images/glass/${name}.webp`;
const motion = "(prefers-reduced-motion: no-preference)";

export function YachtModel({ heading, captions }: { heading: ReactNode; captions: ReactNode }) {
  const track = useScrollVar<HTMLElement>("through");
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState<"open" | "closed" | null>(null);

  useEffect(() => {
    const query = window.matchMedia(motion);
    let version = 0;
    const prepare = () => {
      const current = ++version;
      if (!query.matches) {
        setReady(false);
        setChoice(null);
        return;
      }
      const images = pieces.map((name) => {
        const image = new window.Image();
        image.src = source(name);
        return image.decode();
      });
      Promise.all(images).then(() => {
        if (current === version) setReady(true);
      }).catch(() => {
        // Keep the server-rendered still if even one layer is unavailable.
        if (current === version) setReady(false);
      });
    };
    prepare();
    query.addEventListener("change", prepare);
    return () => {
      version++;
      query.removeEventListener("change", prepare);
    };
  }, []);

  useEffect(() => {
    if (!choice) return;
    // Focus changes and layout shifts must not undo an explicit selection.
    const release = () => setChoice(null);
    const key = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key) ||
          (event.key === " " && !(event.target instanceof HTMLButtonElement))) release();
    };
    const scrollbar = (event: PointerEvent) => {
      if (event.clientX >= document.documentElement.clientWidth) release();
    };
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", scrollbar);
    return () => {
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", scrollbar);
    };
  }, [choice]);

  return (
    <section className="lift" ref={track} data-ready={ready} data-choice={choice}>
      <div className="lift-layout">
        {heading}
        <figure className="model">
          <div className="model-frame" id="yacht-model">
            <Image
              className="model-poster"
              src={source("open")}
              alt="A white yacht and waveform above five separated brass plates showing pricing, quote sharing, booking and the handoff checklist."
              width={1280}
              height={1720}
              unoptimized
              loading="eager"
            />
            {ready && (
              <div className="model-pieces" role="img" aria-label="Yacht concept model with a lifting glass hood and five brass plates above a fixed plinth.">
                {pieces.map((name, index) => {
                  const plate = plates[index - 1];
                  return (
                    <Image
                      key={name}
                      className={plate ? "model-plate" : `model-${name}`}
                      src={source(name)}
                      alt=""
                      width={1280}
                      height={1720}
                      loading="eager"
                      unoptimized
                      onError={() => setReady(false)}
                      style={plate ? {
                        "--distance": `${-100 * plate[1] / 1720}%`,
                        "--start": 0.35 + (5 - index) * 0.035,
                      } as CSSProperties : undefined}
                    />
                  );
                })}
              </div>
            )}
          </div>
          {ready && (
            <figcaption className="model-controls">
              {/* Explicit tab stops include both buttons in mobile WebKit's keyboard order. */}
              <button type="button" tabIndex={0} aria-controls="yacht-model" onClick={() => setChoice("open")}>Open model</button>
              <button type="button" tabIndex={0} aria-controls="yacht-model" onClick={() => setChoice("closed")}>Close model</button>
            </figcaption>
          )}
        </figure>
        {captions}
      </div>
    </section>
  );
}
