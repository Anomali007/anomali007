"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { startRoom } from "./engine";
import "./room.css";

export interface RoomCase {
  id: "yacht" | "gate" | "city";
  name: string;
  line: string;
  href: string;
  cta: string;
}

/**
 * The first screen: a room at night with three models under glass. The pointer carries a lamp, the cord raises the
 * blinds on the morning, and a case that is picked comes forward and turns. The words are the page's own, passed in.
 */
export function Room({ cases, children }: { cases: RoomCase[]; children: ReactNode }) {
  const [picked, setPicked] = useState(-1);
  const [raised, setRaised] = useState(false);
  const [still, setStill] = useState(true);
  const [paused, setPaused] = useState(false);
  const clip = useRef<HTMLVideoElement>(null);
  const hero = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLElement>(null);
  const tag = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const spots = useRef<(HTMLButtonElement | null)[]>([]);
  const room = useRef<ReturnType<typeof startRoom> | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(query.matches);
    sync();
    query.addEventListener("change", sync);
    const box = view.current!;
    const engine = startRoom({
      hero: hero.current!,
      view: box,
      still: box.querySelector<HTMLImageElement>(".room-night")!,
      morning: box.querySelector<HTMLImageElement>(".room-morning")!,
      cases: spots.current.filter((el): el is HTMLButtonElement => !!el),
      line: line.current!,
      tag: tag.current!,
      close: close.current!,
      onRaised: setRaised,
    });
    room.current = engine;
    (window as unknown as Record<string, unknown>).__room = engine;
    hero.current!.dataset.on = "true";
    return () => {
      query.removeEventListener("change", sync);
      engine.stop();
      delete (window as unknown as Record<string, unknown>).__room;
    };
  }, []);

  const pick = (index: number) => {
    const before = picked;
    room.current?.pick(index);
    setPicked(index);
    requestAnimationFrame(() => {
      if (index >= 0) panel.current?.focus({ preventScroll: true });
      else spots.current[before]?.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (picked < 0) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") pick(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const current = cases[picked];

  useEffect(() => {
    if (paused) clip.current?.pause();
    else clip.current?.play().catch(() => {});
  }, [paused, picked]);

  return (
    <section ref={hero} className="night hero night-room" data-picked={current?.id ?? "none"} aria-labelledby="name">
      <div ref={view} className="room-view">
        <picture>
          <source media="(max-width: 900px)" srcSet="/images/room/night-small.webp" />
          { }
          <img
            className="room-night"
            src="/images/room/night.webp"
            width={2400}
            height={1350}
            alt="A dark green room at night. Three glass cases glow on a walnut bench: a model yacht, a brass gate and a red joystick beside a tiny city."
            fetchPriority="high"
            draggable={false}
          />
        </picture>
        {/* eslint-disable-next-line @next/next/no-img-element -- only shown, and only loaded, when 3D is not available */}
        <img className="room-morning" src="/images/room/day.webp" width={2400} height={1350} alt="" loading="lazy" draggable={false} />
        {cases.map((item, index) => (
          <button
            key={item.id}
            ref={(el) => {
              spots.current[index] = el;
            }}
            type="button"
            className="spot"
            data-case={item.id}
            aria-label={`Look closer at the ${item.name} model`}
            tabIndex={picked >= 0 ? -1 : undefined}
            onClick={() => pick(index)}
          >
            <span>{item.name}</span>
          </button>
        ))}
        <i ref={line} className="cord-line" aria-hidden="true" />
        <button
          ref={tag}
          type="button"
          className="cord-tag"
          aria-pressed={raised}
          aria-label="Blinds up"
          tabIndex={picked >= 0 ? -1 : undefined}
        >
          <span aria-hidden="true">Pull</span>
        </button>
        <div ref={close} className="close" aria-hidden="true">
          {current && (
            // eslint-disable-next-line @next/next/no-img-element -- decoration for the panel beside it
            <img key={current.id} src={`/images/glass/case-${current.id}.webp`} alt="" width={960} height={960} draggable={false} />
          )}
          {current && !still && (
            <video
              key={`${current.id}-clip`}
              ref={clip}
              autoPlay={!paused}
              muted
              loop
              playsInline
              style={{ maskImage: `url(/images/glass/case-${current.id}.webp)`, WebkitMaskImage: `url(/images/glass/case-${current.id}.webp)` }}
              onPlaying={(event) => {
                event.currentTarget.dataset.ready = "true";
              }}
            >
              <source src={`/images/glass/case-${current.id}.mp4`} type="video/mp4" />
              <source src={`/images/glass/case-${current.id}.webm`} type="video/webm" />
            </video>
          )}
        </div>
      </div>

      <div className="room-words wrap">
        <div className="intro" inert={picked >= 0}>
          {children}
        </div>
        <div ref={panel} className="room-panel" hidden={picked < 0} tabIndex={-1} role="group" aria-label={current?.name}>
          {current && (
            <>
              <h2>{current.name}</h2>
              <p>{current.line}</p>
              <div className="actions">
                <Link className="button primary" href={current.href} prefetch={false}>
                  {current.cta}
                </Link>
                <button type="button" className="plain" onClick={() => pick((picked + 1) % cases.length)}>
                  Next model
                </button>
                <button type="button" className="plain" onClick={() => pick(-1)}>
                  Back to the room
                </button>
                {!still && (
                  <button type="button" className="plain" onClick={() => setPaused(!paused)}>
                    {paused ? "Turn the model" : "Hold it still"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
