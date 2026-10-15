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
  /** Milliseconds of idle left after a manual step before autoplay resumes. */
  holdMs: number;
  /** True while the pointer or focus is on the story (autoplay waits). */
  paused: boolean;
  onBeat?: (n: number) => void;
  /** Fired when the story wraps from its last step back to the first. */
  onLoop?: () => void;
  /** Fired when autoplay starts or stops, so the progress bar can follow. */
  onPlaying?: (playing: boolean) => void;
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

const HI_: RGB = [253, 211, 77];
function base_(p: any, env: Env, fps: number, scale = 1) {
  return base(p, env, fps, scale);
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

/* City Muncher: a void roams a city and swallows it, block by block. Hover
   speeds it up; a click starts a fresh city and sends the void to the click. */
function city(p: any, env: Env) {
  type B = { x: number; y: number; w: number; h: number; ht: number; e: number };
  let bl: B[] = [];
  let vx = 0, vy = 0, vr = 0, base = 0;
  let tgt: B | null = null;
  const build = () => {
    seed(p, 11);
    bl = [];
    const cols = env.mobile ? 6 : 8;
    const rows = env.mobile ? 5 : 5;
    const cw = p.width / (cols + 1);
    const ch = p.height / (rows + 1);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const w = cw * p.random(0.42, 0.72);
        const h = ch * p.random(0.42, 0.72);
        bl.push({ x: (c + 1) * cw - w / 2, y: (r + 1) * ch - h / 2, w, h, ht: p.random(7, 24), e: 0 });
      }
    base = Math.min(cw, ch) * 0.34;
    vr = base;
    vx = p.width * 0.08;
    vy = p.height * 0.12;
    tgt = null;
  };
  const step = (k: number) => {
    if (!tgt || tgt.e >= 1) {
      let best: B | null = null;
      let bd = 1e9;
      for (const b of bl) {
        if (b.e >= 1) continue;
        const d = Math.hypot(b.x + b.w / 2 - vx, b.y + b.h / 2 - vy);
        if (d < bd) { bd = d; best = b; }
      }
      tgt = best;
    }
    if (!tgt) {
      if (bl.every((b) => b.e >= 1)) build();
      return;
    }
    const tx = tgt.x + tgt.w / 2;
    const ty = tgt.y + tgt.h / 2;
    const d = Math.hypot(tx - vx, ty - vy) || 1;
    const sp = Math.min(d, 2.4 * k);
    vx += ((tx - vx) / d) * sp;
    vy += ((ty - vy) / d) * sp;
    let eaten = 0;
    for (const b of bl) {
      const dd = Math.hypot(b.x + b.w / 2 - vx, b.y + b.h / 2 - vy);
      if (b.e < 1 && dd < vr + Math.min(b.w, b.h) * 0.2) b.e = Math.min(1, b.e + 0.045 * k);
      if (b.e >= 1) eaten++;
    }
    vr = base * (1 + (eaten / bl.length) * 0.9);
  };
  p.setup = () => {
    base_(p, env, 36);
    build();
    if (env.reduced) for (let i = 0; i < 520; i++) step(1);
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    build();
  };
  p.draw = () => {
    while (env.clicks.length) {
      const c = env.clicks.shift()!;
      build();
      vx = c.x;
      vy = c.y;
    }
    p.background(...INK);
    if (!env.reduced) step(env.hover ? 2.6 : 1);
    // streets
    p.stroke(...BRASS, 28);
    p.strokeWeight(1);
    const cols = env.mobile ? 6 : 8;
    const rows = 5;
    for (let c = 0; c <= cols; c++) p.line(((c + 0.5) * p.width) / (cols + 1), 0, ((c + 0.5) * p.width) / (cols + 1), p.height);
    for (let r = 0; r <= rows; r++) p.line(0, ((r + 0.5) * p.height) / (rows + 1), p.width, ((r + 0.5) * p.height) / (rows + 1));
    p.noStroke();
    const ctx = p.drawingContext;
    for (const b of [...bl].sort((a, c) => a.y - c.y)) {
      if (b.e >= 1) continue;
      const k = 1 - b.e;
      const ht = b.ht * k;
      const cxm = b.x + b.w / 2;
      const cym = b.y + b.h / 2;
      const w = b.w * (0.4 + 0.6 * k);
      const h = b.h * (0.4 + 0.6 * k);
      p.fill(60, 46, 20, 255 * k);
      p.rect(cxm - w / 2, cym - h / 2 + ht * 0.2, w, h, 2);
      p.fill(120, 86, 22, 255 * k);
      p.rect(cxm - w / 2, cym - h / 2, w, h, 2);
      p.fill(...BRASS, 200 * k);
      p.rect(cxm - w / 2 + 2, cym - h / 2 + 2, w - 4, 2.5);
      p.fill(...HI_, 160 * k);
      for (let i = 0; i < 3; i++) p.rect(cxm - w / 2 + 4 + i * (w / 3.4), cym - h / 2 + h * 0.45, 3, 3);
    }
    // the void
    ctx.save();
    ctx.shadowColor = "rgba(245,158,11,0.9)";
    ctx.shadowBlur = 26;
    p.fill(3, 2, 1);
    p.stroke(...HI_, 230);
    p.strokeWeight(2);
    p.circle(vx, vy, vr * 2);
    ctx.restore();
    p.noFill();
    for (let i = 0; i < 3; i++) {
      p.stroke(...BRASS, 130 - i * 30);
      p.strokeWeight(1.3);
      p.arc(vx, vy, vr * (1.5 - i * 0.42), vr * (1.5 - i * 0.42), (env.reduced ? 0 : p.frameCount * 0.04 * (i % 2 ? -1 : 1)) + i, (env.reduced ? 0 : p.frameCount * 0.04 * (i % 2 ? -1 : 1)) + i + 4.2);
    }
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
