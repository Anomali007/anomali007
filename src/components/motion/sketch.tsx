"use client";
import { useEffect, useRef } from "react";
import type { Ctl, Env, SketchKind } from "./sketches";

/**
 * Mounts one p5 sketch. p5 is dynamically imported on first sight, so it
 * never touches the initial bundle. The sketch pauses when it is offscreen,
 * when the tab is hidden, or when `active` is false, and is removed on
 * unmount. Reduced motion draws one still frame.
 */
export function Sketch({
  kind,
  label,
  className = "",
  active = true,
  trackWindowPointer = false,
  desktopOnly = false,
  diagram,
  disposeOffscreen = false,
  control,
}: {
  kind: SketchKind;
  label?: string;
  className?: string;
  active?: boolean;
  trackWindowPointer?: boolean;
  /** Skip entirely on phone widths (heavy decorative accents). */
  desktopOnly?: boolean;
  /** For kind "iso": which architecture diagram to draw. */
  diagram?: string;
  /** Destroy the p5 instance shortly after it leaves the screen. */
  disposeOffscreen?: boolean;
  /** Step-through control for isometric stories. */
  control?: Ctl;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const api = useRef<{ sync: () => void; wake: () => void } | null>(null);

  useEffect(() => {
    activeRef.current = active;
    api.current?.wake();
  }, [active]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let instance: { remove: () => void; loop: () => void; noLoop: () => void } | null = null;
    let visible = false;
    let everVisible = false;
    let cancelled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 860px)").matches;
    if (desktopOnly && mobile) return;
    const env: Env = {
      reduced,
      mobile,
      pointer: null,
      hover: false,
      clicks: [],
      el,
      diagram,
      assembled: false,
      cam: { yaw: 0, tilt: 0 },
      dragging: false,
      ctl: control,
    };
    let disposeTimer = 0;

    const sync = () => {
      if (!instance || reduced) return;
      const run = visible && !document.hidden && activeRef.current;
      if (run) instance.loop();
      else instance.noLoop();
    };

    const start = async () => {
      if (instance || cancelled) return;
      // Let first paint and input settle before pulling the sketch library.
      await new Promise<void>((resolve) => {
        const w = window as unknown as {
          requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void;
        };
        if (w.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout: 1200 });
        else window.setTimeout(resolve, 300);
      });
      if (cancelled) return;
      const [{ default: P5 }, { sketches }] = await Promise.all([
        import("p5"),
        import("./sketches"),
      ]);
      if (cancelled) return;
      instance = new P5((p: unknown) => sketches[kind](p, env), el) as unknown as typeof instance;
      sync();
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        window.clearTimeout(disposeTimer);
        if (!visible && disposeOffscreen && instance) {
          disposeTimer = window.setTimeout(() => {
            if (visible || !instance) return;
            instance.remove();
            instance = null;
            everVisible = false;
            env.assembled = true;
          }, 1600);
        }
        if (visible && !everVisible && (reduced || activeRef.current)) {
          everVisible = true;
          void start();
        }
        if (visible && !everVisible) return;
        sync();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    const onActive = () => {
      if (visible && !instance && (reduced || activeRef.current) && !everVisible) {
        everVisible = true;
        void start();
      }
      sync();
    };
    api.current = { sync, wake: onActive };
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      env.pointer = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      env.pointer = null;
    };
    const target: HTMLElement | Window = trackWindowPointer ? window : el;
    target.addEventListener("pointermove", onMove as EventListener, { passive: true });
    target.addEventListener("pointerleave", onLeave);
    const onEnter = () => {
      env.hover = true;
    };
    const onOut = () => {
      env.hover = false;
    };
    const onDown = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      env.clicks.push({ x: e.clientX - r.left, y: e.clientY - r.top });
      if (env.clicks.length > 4) env.clicks.shift();
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onOut);
    el.addEventListener("pointerdown", onDown);
    // Desktop drag tilts isometric scenes; touch keeps native scrolling.
    let last: { x: number; y: number } | null = null;
    const dragOk = kind === "iso" && !mobile && !reduced;
    const dDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      last = { x: e.clientX, y: e.clientY };
      env.dragging = true;
      el.setPointerCapture?.(e.pointerId);
    };
    const dMove = (e: PointerEvent) => {
      if (!last) return;
      env.cam.yaw = Math.max(-0.7, Math.min(0.7, env.cam.yaw + (e.clientX - last.x) * 0.005));
      env.cam.tilt = Math.max(-0.14, Math.min(0.16, env.cam.tilt - (e.clientY - last.y) * 0.002));
      last = { x: e.clientX, y: e.clientY };
    };
    const dUp = () => {
      last = null;
      env.dragging = false;
    };
    if (dragOk) {
      el.addEventListener("pointerdown", dDown);
      el.addEventListener("pointermove", dMove);
      el.addEventListener("pointerup", dUp);
      el.addEventListener("pointercancel", dUp);
    }
    const ro = new ResizeObserver(() => {
      const inst = instance as unknown as {
        userResize?: () => void;
        resizeCanvas?: (w: number, h: number) => void;
      } | null;
      if (inst?.userResize) inst.userResize();
      else inst?.resizeCanvas?.(el.clientWidth, el.clientHeight);
    });
    ro.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      target.removeEventListener("pointermove", onMove as EventListener);
      target.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onOut);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerdown", dDown);
      el.removeEventListener("pointermove", dMove);
      el.removeEventListener("pointerup", dUp);
      el.removeEventListener("pointercancel", dUp);
      window.clearTimeout(disposeTimer);
      instance?.remove();
      instance = null;
      api.current = null;
    };
  }, [kind, trackWindowPointer, desktopOnly, diagram, disposeOffscreen, control]);

  return (
    <div
      ref={ref}
      className={`sketch ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-sketch={kind}
    />
  );
}
