"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** True when the visitor wants no scroll-linked motion. */
function prefersReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Writes `--p` (0 to 1) onto the element as it travels through the viewport.
 * `mode="enter"`: 0 as it touches the bottom edge, 1 when 70% up the screen.
 * `mode="through"`: 0 when its top meets the top edge, 1 when its bottom does
 * (used for tall sticky sections). One rAF-throttled scroll listener each;
 * nothing runs offscreen or under reduced motion.
 */
export function useScrollVar<T extends HTMLElement>(mode: "enter" | "through") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced()) {
      el.dataset.motion = "off";
      el.style.setProperty("--p", "1");
      return;
    }
    el.dataset.motion = "on";
    let raf = 0;
    let near = true;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p =
        mode === "enter"
          ? clamp((vh - r.top) / (vh * 0.7))
          : clamp(-r.top / Math.max(1, r.height - vh));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near) onScroll();
    }, { rootMargin: "100px 0px" });
    io.observe(el);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mode]);
  return ref;
}

/** Opens like an eye as it scrolls in: an elliptical mask, scaled by --p. */
export function Reveal({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useScrollVar<HTMLDivElement>("enter");
  return (
    <div ref={ref} className={`reveal ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Hero parallax: layers drift at different rates as the page scrolls away. */
export function HeroParallax({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      el.style.setProperty("--sy", String(Math.min(window.scrollY, 900)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="hero-parallax">
      {children}
    </div>
  );
}
