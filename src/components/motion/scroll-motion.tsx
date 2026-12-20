"use client";
import { useEffect, useRef } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Write a single scroll fraction onto the section, including after a
 * deferred image load changes its height or motion preferences change. */
export function useScrollVar<T extends HTMLElement>(mode: "enter" | "through") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const figure = el.querySelector("figure");
    let raf = 0;
    let near = true;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // On phones use the space above the figure as the scroll distance.
      // Finish before the sticky header can cover the mast.
      const compact = getComputedStyle(el).getPropertyValue("--compact").trim() === "1";
      let travel = r.height - vh;
      let distance = -r.top;
      if (compact && figure) {
        travel = Math.min(vh * .25, figure.getBoundingClientRect().top - r.top);
        distance = window.scrollY;
      }
      const p = mode === "enter" ? (vh - r.top) / (vh * .7) : distance / Math.max(1, travel);
      el.style.setProperty("--p", clamp(p).toFixed(4));
    };
    const onScroll = () => {
      if (near && !raf && !reduced.matches) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      onScroll();
    }, { rootMargin: "100px 0px" });
    const size = new ResizeObserver(onScroll);
    io.observe(el);
    size.observe(el);
    onScroll();
    reduced.addEventListener("change", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      size.disconnect();
      reduced.removeEventListener("change", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mode]);
  return ref;
}
