/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Generative sketches for the site. Each is a small p5 instance-mode program
 * that echoes what a project does, in brass on black. Seeded, so the static
 * (reduced-motion) frame is deterministic and a single draw() is a complete
 * picture. Interactions: hover speeds a sketch up, a click perturbs it.
 */

export type SketchKind =
  | "hero"
  | "city"
  | "notes"
  | "chain"
  | "agents"
  | "wave"
  | "caustics"
  | "iso";

/** Shared control for step-through stories: React owns it, the sketch reads it. */
export type Ctl = {
  beat: number;
  /** Frames during which auto-advance is paused after a manual step. */
  hold: number;
  onBeat?: (n: number) => void;
  redraw?: () => void;
};

export type Env = {
  /** True when the visitor asked for reduced motion: draw one still frame. */
  reduced: boolean;
  /** True on phone-width screens: fewer particles, lighter effects. */
  mobile: boolean;
  /** Pointer position in page-client coordinates, or null when unknown. */
  pointer: { x: number; y: number } | null;
  /** True while the pointer is over the host element. */
  hover: boolean;
  /** Unconsumed clicks in host-local coordinates; a sketch drains this. */
  clicks: { x: number; y: number }[];
  /** The host element, for converting pointer and scroll to local space. */
  el: HTMLElement;
  /** Which isometric diagram to draw (kind "iso"). */
  diagram?: string;
  /** Skip the assembly animation (used when a sketch is re-created). */
  assembled?: boolean;
  /** Drag-driven camera offsets for isometric scenes. */
  cam: { yaw: number; tilt: number };
  dragging: boolean;
  /** Story control (kind "iso" with beats). */
  ctl?: Ctl;
};

import { iso } from "./iso";

type RGB = [number, number, number];
const BRASS: RGB = [245, 158, 11];
const BRASS_HI: RGB = [253, 211, 77];
const INK: RGB = [10, 10, 11];

function local(env: Env, p: any) {
  if (!env.pointer) return null;
  const r = env.el.getBoundingClientRect();
  const x = env.pointer.x - r.left;
  const y = env.pointer.y - r.top;
  if (x < -120 || y < -120 || x > p.width + 120 || y > p.height + 120) return null;
  return { x, y };
}

function seed(p: any, n: number) {
  p.randomSeed(n);
  p.noiseSeed(n);
}

function base(p: any, env: Env, fps: number, scale = 1) {
  p.createCanvas(
    Math.max(1, Math.round(env.el.clientWidth * scale)),
    Math.max(1, Math.round(env.el.clientHeight * scale)),
  );
  p.pixelDensity(scale < 1 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  p.frameRate(fps);
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/* Hero: a dense additive brass flow field with trails that swirls around the
   cursor, and the three-eyed mark as a living element. It draws in on load,
   the irises track the pointer, and it blinks. */
function hero(p: any, env: Env) {
  const N = env.mobile ? 170 : 460;
  let pts: { x: number; y: number; px: number; py: number; a: number; hi: boolean }[] = [];
  let nextBlink = 140;
  let blinkT = -1;
  let spot: { cx: number; cy: number; s: number } | null = null;
  // Find the largest spot for the mark that sits clear of every block of copy.
  const place = () => {
    const host = env.el.getBoundingClientRect();
    const sels = [
      ".intro-top p",
      ".intro h1",
      ".intro-copy",
      ".intro-detail > p",
      ".intro-detail .actions",
      ".work-jump",
    ];
    const rects: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const stage = env.el.closest(".hero-stage") || document;
    for (const sel of sels) {
      stage.querySelectorAll(sel).forEach((el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        let b = r.getBoundingClientRect();
        if (!b.width || sel.includes("actions")) b = el.getBoundingClientRect();
        rects.push({
          x0: b.left - host.left - 14,
          y0: b.top - host.top - 14,
          x1: b.right - host.left + 14,
          y1: b.bottom - host.top + 14,
        });
      });
    }
    const smax = env.mobile ? 1.5 : 2.9;
    for (let sc = smax; sc >= 0.4; sc -= 0.1) {
      const hw = 40 * sc + 12;
      const top = 22 * sc + 12;
      const bot = 32 * sc + 12;
      for (let x = p.width - hw - 6; x >= hw + 6; x -= 12) {
        for (let y = top + 4; y <= p.height - bot - 4; y += 12) {
          const hit = rects.some(
            (r) => x + hw > r.x0 && x - hw < r.x1 && y + bot > r.y0 && y - top < r.y1,
          );
          if (!hit) {
            spot = { cx: x, cy: y, s: sc };
            return;
          }
        }
      }
    }
    spot = { cx: p.width - 40, cy: 40, s: 0.4 };
  };
  const reset = () => {
    seed(p, 7);
    pts = Array.from({ length: N }, () => {
      const x = p.random(p.width);
      const y = p.random(p.height);
      return { x, y, px: x, py: y, a: p.random(0.35, 1), hi: p.random() < 0.18 };
    });
    p.background(...INK);
  };
  const mark = (ptr: { x: number; y: number } | null) => {
    const f = env.reduced ? 999 : p.frameCount;
    const intro = ease(f / 110);
    const irisIn = ease((f - 70) / 50);
    if (f === 20 || f === 90 || !spot) place();
    const cx = spot!.cx;
    const cy = spot!.cy;
    const s = spot!.s;
    if (f === 20 || f === 90 || f === 999) {
      const r0 = env.el.getBoundingClientRect();
      env.el.dataset.markBox = JSON.stringify({
        x0: r0.left + cx - 40 * s,
        x1: r0.left + cx + 40 * s,
        y0: r0.top + cy - 22 * s,
        y1: r0.top + cy + 32 * s,
        scrollY: window.scrollY,
      });
    }
    let open = 1;
    if (!env.reduced) {
      if (blinkT < 0 && f > nextBlink) {
        blinkT = 0;
        nextBlink = f + p.random(150, 320);
      }
      if (blinkT >= 0) {
        blinkT += 1;
        open = Math.abs(blinkT - 7) / 7;
        if (blinkT >= 14) blinkT = -1;
      }
    }
    let ox = 0;
    let oy = 0;
    if (ptr && !env.reduced) {
      const dx = ptr.x - cx;
      const dy = ptr.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      ox = (dx / d) * 6 * k;
      oy = (dy / d) * 4 * k;
    }
    const ctx = p.drawingContext;
    p.push();
    p.translate(cx, cy);
    p.scale(s);
    ctx.shadowColor = "rgba(245,158,11,0.9)";
    ctx.shadowBlur = 16;
    p.noFill();
    p.stroke(...BRASS_HI, 235);
    p.strokeWeight(2.2);
    for (const sign of [-1, 1]) {
      p.beginShape();
      const steps = 28;
      for (let i = 0; i <= steps * intro; i++) {
        const t = i / steps;
        p.vertex(p.lerp(-40, 40, t), sign * 22 * open * Math.sin(t * Math.PI));
      }
      p.endShape();
    }
    if (irisIn > 0 && open > 0.15) {
      p.noStroke();
      p.fill(...BRASS, 245);
      const r = [4.6, 6.4, 4.6];
      [-20, 0, 20].forEach((x, i) => {
        const e = i === 1 ? 1 : 0.8;
        p.circle(x + ox * e, oy * e, r[i] * 2 * irisIn * Math.min(1, open * 1.4));
      });
      p.fill(10, 10, 11, 255);
      p.circle(ox + 1.2, oy - 1, 3.2 * irisIn);
      p.stroke(...BRASS_HI, 200 * irisIn);
      p.strokeWeight(2.2);
      p.line(0, 24, 0, 32 * irisIn);
      p.line(-6, 32 * irisIn, 6, 32 * irisIn);
    }
    ctx.shadowBlur = 0;
    p.pop();
  };
  p.setup = () => {
    base(p, env, 40);
    reset();
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    reset();
    spot = null;
  };
  p.draw = () => {
    const ptr = local(env, p);
    p.blendMode(p.BLEND);
    p.noStroke();
    p.fill(10, 10, 11, env.reduced ? 255 : 30);
    p.rect(0, 0, p.width, p.height);
    p.blendMode(p.ADD);
    const t = p.frameCount * 0.004;
    const drift = window.scrollY * 0.0009;
    const passes = env.reduced ? 90 : 1;
    for (let pass = 0; pass < passes; pass++) {
      for (const q of pts) {
        let ang = p.noise(q.x * 0.0028, q.y * 0.0028, t + drift) * p.TWO_PI * 2.2;
        let sp = 1.5;
        if (ptr && !env.reduced) {
          const dx = q.x - ptr.x;
          const dy = q.y - ptr.y;
          const d = Math.hypot(dx, dy);
          if (d < 240) {
            const k = 1 - d / 240;
            ang += k * 3.4 * Math.sign(dx || 1);
            sp += k * 2.2;
          }
        }
        q.px = q.x;
        q.py = q.y;
        q.x += Math.cos(ang) * sp;
        q.y += Math.sin(ang) * sp;
        let wrapped = false;
        if (q.x < 0) { q.x = p.width; wrapped = true; }
        if (q.x > p.width) { q.x = 0; wrapped = true; }
        if (q.y < 0) { q.y = p.height; wrapped = true; }
        if (q.y > p.height) { q.y = 0; wrapped = true; }
        if (wrapped) { q.px = q.x; q.py = q.y; }
        const col = q.hi ? BRASS_HI : BRASS;
        p.stroke(...col, q.a * (env.reduced ? 70 : 190));
        p.strokeWeight(q.hi ? 1.7 : 1.2);
        p.line(q.px, q.py, q.x, q.y);
      }
    }
    p.blendMode(p.BLEND);
    mark(ptr);
    if (env.reduced) p.noLoop();
  };
}

/* Caustics: low-resolution brass light interference, scaled up by CSS. A
   cheap shader-style background accent that never touches layout. */
function caustics(p: any, env: Env) {
  const K = 8;
  p.setup = () => {
    base(p, env, 24, 1 / K);
    p.noStroke();
  };
  p.userResize = () =>
    p.resizeCanvas(
      Math.max(1, Math.round(env.el.clientWidth / K)),
      Math.max(1, Math.round(env.el.clientHeight / K)),
    );
  p.draw = () => {
    const t = env.reduced ? 3 : p.frameCount * 0.025;
    p.loadPixels();
    const w = p.width;
    const h = p.height;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let s =
          Math.sin(x * 0.33 + t) +
          Math.sin(y * 0.41 - t * 1.2) +
          Math.sin((x + y) * 0.21 + t * 0.8) +
          Math.sin(Math.hypot(x - w / 2, y - h / 2) * 0.35 - t);
        s = Math.min(1, Math.pow(Math.max(0, (s + 4) / 8), 5) * 1.7);
        const i = 4 * (y * w + x);
        p.pixels[i] = INK[0] + (BRASS[0] - INK[0]) * s;
        p.pixels[i + 1] = INK[1] + (BRASS[1] - INK[1]) * s;
        p.pixels[i + 2] = INK[2] + (BRASS[2] - INK[2]) * s * 0.5;
        p.pixels[i + 3] = 255;
      }
    }
    p.updatePixels();
    if (env.reduced) p.noLoop();
  };
}

/* City Muncher: a street grid with pellets and a muncher that walks the
   streets, turning at intersections and eating what it meets. Hover speeds it
   up; a click drops a fresh round of pellets and sends it to the nearest
   intersection. */
function city(p: any, env: Env) {
  const cols = 9;
  const rows = 6;
  let cell = 40;
  let ox = 0;
  let oy = 0;
  let pellets: boolean[][] = [];
  const m = { cx: 0, cy: 0, dx: 1, dy: 0, t: 0 };
  let trail: { x: number; y: number }[] = [];
  const layout = () => {
    cell = Math.min(p.width / (cols + 1), p.height / (rows + 1));
    ox = (p.width - cell * (cols - 1)) / 2;
    oy = (p.height - cell * (rows - 1)) / 2;
  };
  const refill = () => {
    pellets = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => p.random() > 0.12),
    );
  };
  const step = (dt: number) => {
    m.t += dt * 0.07;
    while (m.t >= 1) {
      m.t -= 1;
      m.cx += m.dx;
      m.cy += m.dy;
      pellets[m.cy][m.cx] = false;
      const opts = (
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as [number, number][]
      ).filter(
        ([dx, dy]) =>
          m.cx + dx >= 0 &&
          m.cx + dx < cols &&
          m.cy + dy >= 0 &&
          m.cy + dy < rows &&
          !(dx === -m.dx && dy === -m.dy),
      );
      const fed = opts.filter(([dx, dy]) => pellets[m.cy + dy][m.cx + dx]);
      const pool = fed.length ? fed : opts;
      const [dx, dy] = pool[Math.floor(p.random(pool.length))];
      m.dx = dx;
      m.dy = dy;
      if (pellets.flat().filter(Boolean).length < 4) refill();
    }
  };
  p.setup = () => {
    base(p, env, 36);
    seed(p, 11);
    layout();
    refill();
    if (env.reduced) for (let i = 0; i < 70; i++) step(14);
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    layout();
  };
  p.draw = () => {
    while (env.clicks.length) {
      const c = env.clicks.shift()!;
      refill();
      m.cx = Math.min(cols - 1, Math.max(0, Math.round((c.x - ox) / cell)));
      m.cy = Math.min(rows - 1, Math.max(0, Math.round((c.y - oy) / cell)));
      m.t = 0;
      trail = [];
    }
    p.background(...INK);
    p.stroke(...BRASS, 150);
    p.strokeWeight(1.4);
    for (let r = 0; r < rows; r++) p.line(ox, oy + r * cell, ox + (cols - 1) * cell, oy + r * cell);
    for (let c = 0; c < cols; c++) p.line(ox + c * cell, oy, ox + c * cell, oy + (rows - 1) * cell);
    p.noStroke();
    for (let r = 0; r < rows - 1; r++)
      for (let c = 0; c < cols - 1; c++)
        if ((r * 7 + c * 3) % 5 < 2) {
          p.fill(...BRASS, 30);
          p.rect(ox + c * cell + 6, oy + r * cell + 6, cell - 12, cell - 12, 3);
        }
    const ctx = p.drawingContext;
    ctx.shadowColor = "rgba(253,211,77,0.9)";
    ctx.shadowBlur = 8;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        if (pellets[r][c]) {
          p.fill(...BRASS_HI, 240);
          p.circle(ox + c * cell, oy + r * cell, Math.max(5, cell * 0.14));
        }
    if (!env.reduced) step(env.hover ? 2.6 : 1);
    const x = ox + (m.cx + m.dx * m.t) * cell;
    const y = oy + (m.cy + m.dy * m.t) * cell;
    trail.push({ x, y });
    if (trail.length > 26) trail.shift();
    ctx.shadowBlur = 0;
    for (let i = 0; i < trail.length; i++) {
      p.fill(...BRASS, (i / trail.length) * 110);
      p.circle(trail[i].x, trail[i].y, cell * 0.5 * (i / trail.length));
    }
    ctx.shadowColor = "rgba(245,158,11,1)";
    ctx.shadowBlur = 20;
    const open = 0.25 + 0.2 * Math.abs(Math.sin(p.frameCount * 0.3));
    const heading = Math.atan2(m.dy, m.dx);
    p.fill(...BRASS_HI);
    p.arc(x, y, cell * 0.72, cell * 0.72, heading + open, heading - open + p.TWO_PI);
    ctx.shadowBlur = 0;
    if (env.reduced) p.noLoop();
  };
}

/* KnowMessenger: notes drift and thread to their nearest neighbours, the way
   an assistant relates your own files. Hover brightens the threads near the
   cursor; a click sends a shockwave through the notes. */
function notes(p: any, env: Env) {
  const N = env.mobile ? 20 : 30;
  let ns: { x: number; y: number; vx: number; vy: number; w: number; h: number }[] = [];
  const reset = () => {
    seed(p, 23);
    ns = Array.from({ length: N }, () => ({
      x: p.random(p.width),
      y: p.random(p.height),
      vx: p.random(-0.35, 0.35),
      vy: p.random(-0.35, 0.35),
      w: p.random(28, 50),
      h: p.random(18, 32),
    }));
  };
  p.setup = () => {
    base(p, env, 36);
    reset();
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    reset();
  };
  p.draw = () => {
    p.background(...INK);
    const ptr = local(env, p);
    while (env.clicks.length) {
      const c = env.clicks.shift()!;
      for (const n of ns) {
        const dx = n.x - c.x;
        const dy = n.y - c.y;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.max(0, 1 - d / 260) * 5;
        n.vx += (dx / d) * k;
        n.vy += (dy / d) * k;
      }
    }
    if (!env.reduced) {
      for (const n of ns) {
        n.x += n.vx;
        n.y += n.vy;
        n.vx *= 0.995;
        n.vy *= 0.995;
        if (Math.hypot(n.vx, n.vy) < 0.2) {
          n.vx *= 1.02;
          n.vy *= 1.02;
        }
        if (n.x < 14 || n.x > p.width - 14) n.vx *= -1;
        if (n.y < 14 || n.y > p.height - 14) n.vy *= -1;
        n.x = Math.min(p.width - 12, Math.max(12, n.x));
        n.y = Math.min(p.height - 12, Math.max(12, n.y));
      }
    }
    const ctx = p.drawingContext;
    for (let i = 0; i < ns.length; i++) {
      const sorted = ns
        .map((o, j) => ({ j, d: Math.hypot(o.x - ns[i].x, o.y - ns[i].y) }))
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      for (const { j, d } of sorted) {
        if (j < i) continue;
        const near = ptr
          ? 1 - Math.min(1, Math.hypot(ns[i].x - ptr.x, ns[i].y - ptr.y) / 190)
          : 0;
        p.stroke(...BRASS, 95 + near * 160);
        p.strokeWeight(1.3 + near * 1.4);
        p.noFill();
        const mx = (ns[i].x + ns[j].x) / 2;
        const my = (ns[i].y + ns[j].y) / 2 + d * 0.18;
        p.bezier(ns[i].x, ns[i].y, mx, my, mx, my, ns[j].x, ns[j].y);
      }
    }
    ctx.shadowColor = "rgba(245,158,11,0.7)";
    for (const n of ns) {
      ctx.shadowBlur = 10;
      p.stroke(...BRASS_HI, 230);
      p.strokeWeight(1.4);
      p.fill(22, 20, 16);
      p.rect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, 3);
      ctx.shadowBlur = 0;
      p.stroke(...BRASS, 170);
      p.line(n.x - n.w / 2 + 5, n.y - 3, n.x + n.w / 2 - 5, n.y - 3);
      p.line(n.x - n.w / 2 + 5, n.y + 3, n.x + n.w / 5, n.y + 3);
    }
    if (env.reduced) p.noLoop();
  };
}

/* Token Holder: a log of linked records. Each block follows the one before
   it. Edit one block and every later link breaks, which is what
   "tamper-evident" means. Hover scrolls faster; a click edits the block you
   clicked. */
function chain(p: any, env: Env) {
  const hex = () =>
    Array.from({ length: 6 }, () => "0123456789abcdef"[Math.floor(p.random(16))]).join("");
  let blocks: { h: string; prev: string }[] = [];
  let scroll = 0;
  let tamper = -1;
  let tamperAt = 0;
  const reset = () => {
    seed(p, 31);
    blocks = [];
    let prev = "000000";
    for (let i = 0; i < 14; i++) {
      const h = hex();
      blocks.push({ h, prev });
      prev = h;
    }
    scroll = 0;
    tamper = env.reduced ? 3 : -1;
  };
  p.setup = () => {
    base(p, env, 36);
    p.textFont("monospace");
    reset();
  };
  p.userResize = () => p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
  p.draw = () => {
    p.background(...INK);
    const bw = Math.max(120, p.width / (env.mobile ? 2.6 : 3.4));
    const bh = Math.min(120, p.height * 0.55);
    const gap = bw * 0.3;
    const y = p.height / 2 - bh / 2;
    while (env.clicks.length) {
      const c = env.clicks.shift()!;
      const i = Math.floor((c.x - 12 + scroll) / (bw + gap));
      if (i >= 0 && i < blocks.length - 1) {
        tamper = i;
        tamperAt = 0;
      }
    }
    if (!env.reduced) {
      scroll += env.hover ? 2.4 : 0.8;
      if (scroll > bw + gap) {
        scroll -= bw + gap;
        blocks.shift();
        const last = blocks[blocks.length - 1];
        blocks.push({ h: hex(), prev: last.h });
        if (tamper >= 0) tamper -= 1;
      }
      tamperAt += 1;
      if (tamperAt > 300) {
        tamperAt = 0;
        tamper = tamper < 0 ? 3 : -1;
      }
    }
    const ctx = p.drawingContext;
    const ts = Math.max(12, bw * 0.12);
    p.textSize(ts);
    p.textAlign(p.LEFT, p.TOP);
    for (let i = 0; i < blocks.length; i++) {
      const x = 12 + i * (bw + gap) - scroll;
      if (x > p.width + 10 || x + bw < -10) continue;
      const broken = tamper >= 0 && i > tamper;
      const edited = tamper === i;
      const col: RGB = broken ? [150, 150, 160] : BRASS;
      if (i > 0) {
        p.stroke(...col, broken ? 150 : 255);
        p.strokeWeight(2.6);
        ctx.shadowColor = "rgba(245,158,11,0.9)";
        ctx.shadowBlur = broken ? 0 : 10;
        if (broken) ctx.setLineDash([5, 6]);
        p.line(x - gap, y + bh / 2, x, y + bh / 2);
        ctx.setLineDash([]);
      }
      ctx.shadowColor = "rgba(245,158,11,0.9)";
      ctx.shadowBlur = edited ? 18 : broken ? 0 : 8;
      p.stroke(...(edited ? BRASS_HI : col), 240);
      p.strokeWeight(edited ? 3 : 1.8);
      p.fill(22, 20, 16);
      p.rect(x, y, bw, bh, 4);
      ctx.shadowBlur = 0;
      p.noStroke();
      p.fill(...(edited ? BRASS_HI : col), 255);
      p.text("record " + String(i % 100).padStart(2, "0"), x + 10, y + 12);
      p.fill(...col, 190);
      p.text(edited ? "changed" : broken ? "flagged" : "logged", x + 10, y + 12 + ts * 1.7);
    }
    if (env.reduced) p.noLoop();
  };
}

/* Clawnoly: agent nodes around a human decision queue. Packets stream along
   edges; some are held at the queue until a person clears them. Hover speeds
   the streams; a click clears the queue and bursts packets from the nearest
   agent. */
function agents(p: any, env: Env) {
  let nodes: { x: number; y: number }[] = [];
  let hub = { x: 0, y: 0 };
  let packets: { from: number; t: number; speed: number; held: boolean }[] = [];
  const layout = () => {
    hub = { x: p.width / 2, y: p.height / 2 };
    const R = Math.min(p.width, p.height) * 0.38;
    nodes = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * p.TWO_PI - p.HALF_PI;
      return { x: hub.x + Math.cos(a) * R * 1.45, y: hub.y + Math.sin(a) * R };
    });
  };
  const reset = () => {
    seed(p, 41);
    layout();
    packets = Array.from({ length: 22 }, (_, i) => ({
      from: i % 7,
      t: p.random(),
      speed: p.random(0.005, 0.012),
      held: false,
    }));
    if (env.reduced)
      packets.slice(0, 5).forEach((q) => {
        q.held = true;
        q.t = 1;
      });
  };
  p.setup = () => {
    base(p, env, 36);
    reset();
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    layout();
  };
  p.draw = () => {
    p.background(...INK);
    while (env.clicks.length) {
      const c = env.clicks.shift()!;
      let best = 0;
      let bd = 1e9;
      nodes.forEach((n, i) => {
        const d = Math.hypot(n.x - c.x, n.y - c.y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      packets.forEach((q, i) => {
        if (q.held) {
          q.held = false;
          q.t = 0;
          q.from = i % 7;
        }
      });
      for (let k = 0; k < 6; k++) packets.push({ from: best, t: -k * 0.08, speed: 0.012, held: false });
      if (packets.length > 40) packets.splice(0, packets.length - 40);
    }
    p.stroke(...BRASS, 120);
    p.strokeWeight(1.4);
    for (const n of nodes) p.line(n.x, n.y, hub.x, hub.y);
    const ctx = p.drawingContext;
    ctx.shadowColor = "rgba(253,211,77,0.95)";
    ctx.shadowBlur = 10;
    const mult = env.hover ? 2.4 : 1;
    for (const pk of packets) {
      if (!env.reduced && !pk.held) {
        pk.t += pk.speed * mult;
        if (pk.t >= 1) {
          if (p.random() < 0.22) pk.held = true;
          else {
            pk.t = 0;
            pk.from = Math.floor(p.random(7));
          }
        }
      }
      if (pk.held && !env.reduced && p.random() < 0.008) {
        pk.held = false;
        pk.t = 0;
        pk.from = Math.floor(p.random(7));
      }
      if (pk.t < 0) continue;
      const n = nodes[pk.from];
      const k = Math.min(pk.t, 1);
      const off = pk.held ? ((pk.from * 5) % 17) - 8 : 0;
      const x = p.lerp(n.x, hub.x, k) + off;
      const y = p.lerp(n.y, hub.y, k) + (pk.held ? ((pk.from * 3) % 13) - 6 : 0);
      p.noStroke();
      p.fill(...BRASS_HI, 255);
      p.circle(x, y, pk.held ? 8 : 5.5);
    }
    for (const n of nodes) {
      ctx.shadowBlur = 10;
      p.stroke(...BRASS_HI, 240);
      p.strokeWeight(1.8);
      p.fill(22, 20, 16);
      p.rect(n.x - 13, n.y - 13, 26, 26, 4);
      ctx.shadowBlur = 0;
      p.noStroke();
      p.fill(...BRASS, 240);
      p.rect(n.x - 6, n.y - 6, 12, 2.5);
      p.rect(n.x - 6, n.y - 1, 8, 2.5);
    }
    const pulse = env.reduced ? 0.6 : 0.5 + 0.5 * Math.sin(p.frameCount * 0.07);
    ctx.shadowBlur = 14;
    p.noFill();
    p.stroke(...BRASS_HI, 120 + pulse * 135);
    p.strokeWeight(2);
    p.circle(hub.x, hub.y, 44 + pulse * 12);
    p.noStroke();
    p.fill(...BRASS_HI);
    p.circle(hub.x, hub.y, 14);
    ctx.shadowBlur = 0;
    if (env.reduced) p.noLoop();
  };
}

/* AI voice receptionist: a live waveform, speech bursts with silences. Hover
   raises the signal; a click triggers a burst of speech. */
function wave(p: any, env: Env) {
  let burstAt = -999;
  p.setup = () => {
    base(p, env, 40);
    seed(p, 53);
  };
  p.userResize = () => p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
  p.draw = () => {
    p.background(...INK);
    while (env.clicks.length) {
      env.clicks.shift();
      burstAt = p.frameCount;
    }
    const t = env.reduced ? 150 : p.frameCount;
    const mid = p.height / 2;
    const bw = env.mobile ? 8 : 9;
    const bars = Math.floor(p.width / bw);
    const boost = (env.hover ? 1.35 : 1) + Math.max(0, 1 - (p.frameCount - burstAt) / 50) * 1.2;
    const ctx = p.drawingContext;
    ctx.shadowColor = "rgba(245,158,11,0.9)";
    ctx.shadowBlur = 10;
    p.noStroke();
    for (let i = 0; i < bars; i++) {
      const x = i * bw + bw / 2;
      const u = i * 0.09 - t * (env.hover ? 0.07 : 0.045);
      const burst = Math.max(0, p.noise(u * 0.35, 3) * 2.1 - 0.5);
      const amp = Math.min(p.height * 0.92, burst * p.noise(u * 2.2, 9) * p.height * 1.15 * boost);
      const h = 4 + amp;
      const edge = Math.abs(i - bars * 0.5) / (bars * 0.5);
      p.fill(...(amp > 18 ? BRASS_HI : BRASS), 255 * (1 - edge * 0.6));
      p.rect(x - bw * 0.3, mid - h / 2, bw * 0.6, h, bw * 0.3);
    }
    ctx.shadowBlur = 0;
    if (env.reduced) p.noLoop();
  };
}

export const sketches: Record<SketchKind, (p: any, env: Env) => void> = {
  hero,
  city,
  notes,
  chain,
  agents,
  wave,
  caustics,
  iso,
};
