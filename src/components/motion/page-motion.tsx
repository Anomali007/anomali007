"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const REVEAL_SELECTOR = [
  "main .eyebrow",
  "main h2",
  "main .page-heading h1",
  ".section-title",
  ".flow-plate",
  ".project-line",
  ".directory-row",
  ".work-heading",
  ".work-deck",
  ".risk-line",
  ".contact-section > div",
  ".education",
  ".resume-sheet section",
  ".prose > p",
].join(",");

const RULE_PARENTS = ".work-feature, .contact-section, .section-space, .education, .showcase";

const DEPTHS: [string, number][] = [
  [".work-deck", -0.05],
  [".work-rationale", 0.05],
  [".flow-plate", -0.03],
  [".work-feature .stack-line", 0.07],
  [".terminal-panel", -0.05],
  [".method-grid > div:first-child", 0.04],
  [".about-portrait", 0.06],
  [".portrait", 0.06],
  [".contact-section > div", -0.03],
];

const TILT = ".project-line, .directory-row, .flow-plate";

/** Splits a plain-text heading into masked words; leaves rich headings alone. */
function splitWords(h: HTMLElement) {
  if (h.dataset.split) return;
  const simple = [...h.childNodes].every(
    (n) => n.nodeType === Node.TEXT_NODE || (n as HTMLElement).tagName === "BR",
  );
  h.dataset.split = "1";
  if (!simple || h.closest(".prose")) return;
  h.setAttribute("aria-label", (h.textContent || "").replace(/\s+/g, " ").trim());
  let i = 0;
  const frag = document.createDocumentFragment();
  h.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) {
      (n.textContent || "").split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) frag.append(document.createTextNode(" "));
        else {
          const outer = document.createElement("span");
          outer.className = "w";
          const inner = document.createElement("span");
          inner.style.setProperty("--i", String(i++));
          inner.textContent = tok;
          outer.append(inner);
          frag.append(outer);
        }
      });
    } else frag.append(n.cloneNode(true));
  });
  h.replaceChildren(frag);
}

/**
 * One controller for page-wide motion: scroll progress, masked title and line
 * reveals, brass rules that draw, depth parallax, hover tilt with a light
 * sheen, magnetic buttons, a brass cursor ring, and an iris wipe between
 * routes. Everything is skipped under reduced motion; pointer effects only
 * run for fine pointers.
 */
export function PageMotion() {
  const pathname = usePathname();
  const first = useRef(true);
  const iris = useRef<HTMLDivElement>(null);

  // Route transition: an iris that closes over the old page and opens on the new.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = iris.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.remove("run");
    void el.offsetWidth;
    el.classList.add("run");
  }, [pathname]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const mobile = window.matchMedia("(max-width: 860px)").matches;
    const root = document.documentElement;
    if (reduced) {
      root.dataset.motion = "off";
      return;
    }
    root.dataset.motion = "on";
    const cleanups: (() => void)[] = [];

    // Scroll progress for the mark indicator.
    let raf = 0;
    const depthEls: { el: HTMLElement; depth: number; vis: boolean }[] = [];
    const tick = () => {
      raf = 0;
      const max = root.scrollHeight - innerHeight;
      root.style.setProperty("--page-p", (max > 0 ? scrollY / max : 0).toFixed(4));
      const mid = innerHeight / 2;
      for (const d of depthEls) {
        if (!d.vis) continue;
        const r = d.el.getBoundingClientRect();
        const off = (r.top + r.height / 2 - mid) * d.depth * (mobile ? 0.5 : 1);
        d.el.style.translate = `0 ${off.toFixed(1)}px`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const setup = () => {
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              (e.target as HTMLElement).dataset.in = "1";
              io.unobserve(e.target);
            }
          }
        },
        { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
      );
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
        if (el.closest(".intro, .site-header, .showcase-list")) return;
        if (el.tagName === "H2") splitWords(el);
        el.dataset.rv = "1";
        io.observe(el);
      });
      document.querySelectorAll<HTMLElement>(RULE_PARENTS).forEach((el) => {
        if (el.querySelector(":scope > .draw-rule")) return;
        const rule = document.createElement("i");
        rule.className = "draw-rule";
        rule.setAttribute("aria-hidden", "true");
        el.prepend(rule);
        el.dataset.rv = el.dataset.rv || "1";
        io.observe(el);
      });
      const dio = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const d = depthEls.find((x) => x.el === e.target);
            if (d) d.vis = e.isIntersecting;
          }
          onScroll();
        },
        { rootMargin: "120px 0px" },
      );
      for (const [sel, depth] of DEPTHS) {
        document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
          depthEls.push({ el, depth, vis: false });
          dio.observe(el);
        });
      }
      if (fine && !mobile) {
        document.querySelectorAll<HTMLElement>(TILT).forEach((el) => (el.dataset.tilt = "1"));
      }
      cleanups.push(() => {
        io.disconnect();
        dio.disconnect();
        depthEls.length = 0;
      });
    };
    setup();
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    cleanups.push(() => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    });

    if (fine && !mobile) {
      // Tilt, sheen, and magnetic buttons via one delegated listener.
      let hot: HTMLElement | null = null;
      const onMove = (e: PointerEvent) => {
        const t = (e.target as HTMLElement).closest?.("[data-tilt]") as HTMLElement | null;
        if (hot && hot !== t) {
          hot.style.setProperty("--rx", "0deg");
          hot.style.setProperty("--ry", "0deg");
          hot.dataset.hot = "0";
        }
        hot = t;
        if (t) {
          const r = t.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          const big = r.height > 160;
          const amp = big ? 2.2 : 1.1;
          t.style.setProperty("--ry", `${((x - 0.5) * 2 * amp).toFixed(2)}deg`);
          t.style.setProperty("--rx", `${((0.5 - y) * 2 * amp).toFixed(2)}deg`);
          t.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
          t.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
          t.dataset.hot = "1";
        }
        document.querySelectorAll<HTMLElement>(".button").forEach((b) => {
          const r = b.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          if (d < 110) {
            const k = (1 - d / 110) * 0.35;
            b.style.setProperty("--tx", `${(dx * k).toFixed(1)}px`);
            b.style.setProperty("--ty", `${(dy * k).toFixed(1)}px`);
          } else {
            b.style.setProperty("--tx", "0px");
            b.style.setProperty("--ty", "0px");
          }
        });
      };
      addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => removeEventListener("pointermove", onMove));

      // Brass cursor ring: grows over links and buttons, keeps the native cursor.
      const ring = document.createElement("div");
      ring.className = "cursor-ring";
      ring.setAttribute("aria-hidden", "true");
      document.body.append(ring);
      let tx = -100, ty = -100, cx = -100, cy = -100, cr = 0;
      const loop = () => {
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        ring.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
        cr = requestAnimationFrame(loop);
      };
      const move = (e: PointerEvent) => {
        tx = e.clientX;
        ty = e.clientY;
        ring.dataset.on = "1";
        const over = (e.target as HTMLElement).closest?.("a, button, [data-tilt], .sketch");
        ring.dataset.big = over ? "1" : "0";
      };
      const down = () => (ring.dataset.down = "1");
      const up = () => (ring.dataset.down = "0");
      const leave = () => (ring.dataset.on = "0");
      cr = requestAnimationFrame(loop);
      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerdown", down);
      addEventListener("pointerup", up);
      document.documentElement.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        cancelAnimationFrame(cr);
        removeEventListener("pointermove", move);
        removeEventListener("pointerdown", down);
        removeEventListener("pointerup", up);
        document.documentElement.removeEventListener("pointerleave", leave);
        ring.remove();
      });
    }
    return () => cleanups.forEach((c) => c());
  }, [pathname]);

  return <div ref={iris} className="page-iris" aria-hidden="true" />;
}
