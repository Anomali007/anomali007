"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";

const cases = [
  {
    id: "yacht",
    src: "/images/glass/case-yacht.webp",
    video: "/images/glass/case-yacht",
    name: "yachttransport.ai",
    href: "/projects/yachttransport-ai",
    cta: "View handoff",
    alt: "A miniature white yacht above a gold waveform and stacked brass plates under glass.",
  },
  {
    id: "gate",
    src: "/images/glass/case-gate.webp",
    video: "/images/glass/case-gate",
    name: "Token Holder",
    href: "/projects/token-holder",
    cta: "View project",
    alt: "A brass gate stops a pulsing beam of light under glass.",
  },
  {
    id: "city",
    src: "/images/glass/case-city.webp",
    video: "/images/glass/case-city",
    name: "City Muncher",
    href: "/projects/city-muncher",
    cta: "View project",
    alt: "A red joystick stands next to a miniature city under glass.",
  },
];

/** One full turn of the model in front, then the shelf shuffles. Matches the clip length. */
const HOLD_MS = 7500;

/**
 * Three concept models on one shelf. The model in front turns once (a looping
 * clip over its still), then they trade places and the caption follows. Hover
 * or keyboard focus holds the shuffle; pause stops everything; reduced motion
 * gets the stills only, with no clips loaded.
 */
export function CaseShelf() {
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (still || paused || held) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setFront((i) => (i + 1) % cases.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [front, still, paused, held]);

  useEffect(() => {
    clips.current.forEach((clip, index) => {
      if (!clip) return;
      if (index === front && !still && !paused) clip.play().catch(() => {});
      else clip.pause();
    });
  }, [front, still, paused]);

  const lean = (event: React.PointerEvent) => {
    const el = stage.current;
    if (!el || still || event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    el.style.setProperty("--mx", (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--my", (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
  };

  const current = cases[front];

  return (
    <>
      <div
        ref={stage}
        className="shelf stage"
        data-front={current.id}
        data-moving={!still && !paused && !held}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => {
          setHeld(false);
          stage.current?.style.setProperty("--mx", "0");
          stage.current?.style.setProperty("--my", "0");
        }}
        onPointerMove={lean}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {cases.map((item, index) => {
          const slot = (index - front + cases.length) % cases.length;
          return (
            <button
              key={item.id}
              type="button"
              className="case"
              data-slot={slot}
              aria-label={slot === 0 ? `${item.name} model, in front. Show the next model` : `Bring the ${item.name} model to the front`}
              aria-current={slot === 0 ? "true" : undefined}
              style={{ "--src": `url(${item.src})` } as CSSProperties}
              onClick={() => setFront(slot === 0 ? (front + 1) % cases.length : index)}
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={960}
                height={960}
                unoptimized
                loading="eager"
                fetchPriority={index === 0 ? "high" : "auto"}
                draggable={false}
              />
              {!still && (
                <video
                  ref={(el) => {
                    clips.current[index] = el;
                  }}
                  muted
                  loop
                  playsInline
                  preload={index === 0 ? "auto" : "none"}
                  aria-hidden="true"
                  tabIndex={-1}
                  onPlaying={(event) => {
                    event.currentTarget.dataset.ready = "true";
                  }}
                >
                  <source src={`${item.video}.mp4`} type="video/mp4" />
                  <source src={`${item.video}.webm`} type="video/webm" />
                </video>
              )}
            </button>
          );
        })}
        <button
          type="button"
          className="stage-toggle"
          aria-label={paused ? "Play the shelf" : "Pause the shelf"}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
        </button>
      </div>
      <p className="handoff-link" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <span className="handoff-name" key={current.id}>{current.name}</span> <span aria-hidden>/</span>
        <Link className="text-link" href={current.href} prefetch={false}>
          {current.cta} <ArrowUpRight size={18} aria-hidden />
        </Link>
      </p>
    </>
  );
}
