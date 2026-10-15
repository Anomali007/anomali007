/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Generative sketches for the site. Each one is a small p5 instance-mode
 * program that echoes what a project does. All are brass on black, seeded so
 * the static (reduced-motion) frame is deterministic, and written so a single
 * draw() call is a complete picture.
 */

export type SketchKind =
  | "hero"
  | "city"
  | "notes"
  | "chain"
  | "agents"
  | "wave";

export type Env = {
  /** True when the visitor asked for reduced motion: draw one still frame. */
  reduced: boolean;
  /** Pointer position in page-client coordinates, or null when unknown. */
  pointer: { x: number; y: number } | null;
  /** The host element, for converting pointer and scroll to local space. */
  el: HTMLElement;
};

const BRASS: [number, number, number] = [245, 158, 11];
const BRASS_HI: [number, number, number] = [251, 191, 36];
const INK: [number, number, number] = [10, 10, 11];

function local(env: Env, p: any) {
  if (!env.pointer) return null;
  const r = env.el.getBoundingClientRect();
  const x = env.pointer.x - r.left;
  const y = env.pointer.y - r.top;
  if (x < -80 || y < -80 || x > p.width + 80 || y > p.height + 80) return null;
  return { x, y };
}

function seed(p: any, n: number) {
  p.randomSeed(n);
  p.noiseSeed(n);
}

/* Hero: a flow field of brass specks that bends around the cursor and drifts
   with scroll, with the three-eyed mark drawn as a faint outline. */
function hero(p: any, env: Env) {
  const N = 150;
  let pts: { x: number; y: number; a: number }[] = [];
  const reset = () => {
    seed(p, 7);
    pts = Array.from({ length: N }, () => ({
      x: p.random(p.width),
      y: p.random(p.height),
      a: p.random(0.25, 0.8),
    }));
  };
  const mark = () => {
    const cx = p.width * 0.78;
    const cy = p.height * 0.42;
    const s = Math.min(p.width, p.height * 1.6) * 0.0036;
    p.push();
    p.translate(cx, cy);
    p.scale(s);
    p.noFill();
    p.stroke(...BRASS, 60);
    p.strokeWeight(2.4);
    p.beginShape();
    for (let t = 0; t <= 1; t += 0.05) {
      const x = p.lerp(-40, 40, t);
      const y = -22 * Math.sin(t * Math.PI);
      p.vertex(x, y);
    }
    p.endShape();
    p.beginShape();
    for (let t = 0; t <= 1; t += 0.05) {
      const x = p.lerp(-40, 40, t);
      const y = 22 * Math.sin(t * Math.PI);
      p.vertex(x, y);
    }
    p.endShape();
    p.noStroke();
    p.fill(...BRASS, 90);
    p.circle(-20, 0, 9);
    p.circle(0, 0, 12);
    p.circle(20, 0, 9);
    p.pop();
  };
  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(40);
    reset();
  };
  p.windowResized = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    reset();
  };
  p.draw = () => {
    p.clear();
    mark();
    const ptr = local(env, p);
    const t = p.frameCount * 0.004;
    const drift = window.scrollY * 0.0008;
    p.noStroke();
    for (const q of pts) {
      let ang = p.noise(q.x * 0.0035, q.y * 0.0035, t + drift) * p.TWO_PI * 2;
      if (ptr) {
        const dx = q.x - ptr.x;
        const dy = q.y - ptr.y;
        const d = Math.hypot(dx, dy);
        if (d < 180) ang += (1 - d / 180) * 2.4 * Math.sign(dx || 1);
      }
      const px = q.x;
      const py = q.y;
      q.x += Math.cos(ang) * 0.7;
      q.y += Math.sin(ang) * 0.7;
      if (q.x < 0) q.x = p.width;
      if (q.x > p.width) q.x = 0;
      if (q.y < 0) q.y = p.height;
      if (q.y > p.height) q.y = 0;
      p.stroke(...BRASS, q.a * 150);
      p.strokeWeight(1);
      if (Math.hypot(q.x - px, q.y - py) < 4) p.line(px, py, q.x, q.y);
      p.noStroke();
      p.fill(...BRASS_HI, q.a * 230);
      p.circle(q.x, q.y, 2.4);
    }
    if (env.reduced) p.noLoop();
  };
}

/* City Muncher: a street grid, pellets on every block corner, and a muncher
   that walks the streets turning at intersections and eating what it meets. */
function city(p: any, env: Env) {
  const cols = 9;
  const rows = 6;
  let cell = 40;
  let ox = 0;
  let oy = 0;
  let pellets: boolean[][] = [];
  let m = { cx: 0, cy: 0, dx: 1, dy: 0, t: 0 };
  const layout = () => {
    cell = Math.min(p.width / (cols + 1), p.height / (rows + 1));
    ox = (p.width - cell * (cols - 1)) / 2;
    oy = (p.height - cell * (rows - 1)) / 2;
  };
  const reset = () => {
    seed(p, 11);
    pellets = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => p.random() > 0.15),
    );
    m = { cx: 0, cy: 0, dx: 1, dy: 0, t: 0 };
    if (env.reduced) {
      for (let i = 0; i < 60; i++) step(1);
    }
  };
  const step = (dt: number) => {
    m.t += dt * 0.06;
    while (m.t >= 1) {
      m.t -= 1;
      m.cx += m.dx;
      m.cy += m.dy;
      pellets[m.cy][m.cx] = false;
      const opts: [number, number][] = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].filter(
        ([dx, dy]) =>
          m.cx + dx >= 0 &&
          m.cx + dx < cols &&
          m.cy + dy >= 0 &&
          m.cy + dy < rows &&
          !(dx === -m.dx && dy === -m.dy),
      ) as [number, number][];
      // Prefer a neighbour with a pellet, otherwise wander.
      const fed = opts.filter(([dx, dy]) => pellets[m.cy + dy][m.cx + dx]);
      const pool = fed.length ? fed : opts;
      const [dx, dy] = pool[Math.floor(p.random(pool.length))];
      m.dx = dx;
      m.dy = dy;
      if (pellets.flat().filter(Boolean).length < 4) {
        pellets = pellets.map((r) => r.map(() => p.random() > 0.15));
      }
    }
  };
  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(30);
    layout();
    reset();
  };
  p.windowResized = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    layout();
  };
  p.draw = () => {
    p.background(...INK);
    p.stroke(...BRASS, 70);
    p.strokeWeight(1);
    for (let r = 0; r < rows; r++) p.line(ox, oy + r * cell, ox + (cols - 1) * cell, oy + r * cell);
    for (let c = 0; c < cols; c++) p.line(ox + c * cell, oy, ox + c * cell, oy + (rows - 1) * cell);
    // Blocks
    p.noStroke();
    p.fill(...BRASS, 14);
    for (let r = 0; r < rows - 1; r++)
      for (let c = 0; c < cols - 1; c++)
        if ((r * 7 + c * 3) % 5 < 2) p.rect(ox + c * cell + 5, oy + r * cell + 5, cell - 10, cell - 10);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        if (pellets[r][c]) {
          p.fill(...BRASS_HI, 200);
          p.circle(ox + c * cell, oy + r * cell, 4);
        }
    if (!env.reduced) step(1);
    const x = ox + (m.cx + m.dx * m.t) * cell;
    const y = oy + (m.cy + m.dy * m.t) * cell;
    const open = 0.25 + 0.2 * Math.abs(Math.sin(p.frameCount * 0.25));
    const heading = Math.atan2(m.dy, m.dx);
    p.fill(...BRASS);
    p.arc(x, y, cell * 0.55, cell * 0.55, heading + open, heading - open + p.TWO_PI);
    if (env.reduced) p.noLoop();
  };
}

/* KnowMessenger: notes drift in a field and thread to their nearest
   neighbours, the way an assistant relates your own files. */
function notes(p: any, env: Env) {
  const N = 26;
  let ns: { x: number; y: number; vx: number; vy: number; w: number; h: number }[] = [];
  const reset = () => {
    seed(p, 23);
    ns = Array.from({ length: N }, () => ({
      x: p.random(p.width),
      y: p.random(p.height),
      vx: p.random(-0.25, 0.25),
      vy: p.random(-0.25, 0.25),
      w: p.random(18, 34),
      h: p.random(12, 22),
    }));
  };
  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(30);
    reset();
  };
  p.windowResized = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    reset();
  };
  p.draw = () => {
    p.background(...INK);
    const ptr = local(env, p);
    if (!env.reduced) {
      for (const n of ns) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 10 || n.x > p.width - 10) n.vx *= -1;
        if (n.y < 10 || n.y > p.height - 10) n.vy *= -1;
      }
    }
    // Threads: link each note to its two nearest, brighter near the cursor.
    for (let i = 0; i < ns.length; i++) {
      const sorted = ns
        .map((o, j) => ({ j, d: Math.hypot(o.x - ns[i].x, o.y - ns[i].y) }))
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      for (const { j, d } of sorted) {
        if (j < i) continue;
        const near = ptr
          ? 1 - Math.min(1, Math.hypot(ns[i].x - ptr.x, ns[i].y - ptr.y) / 160)
          : 0;
        p.stroke(...BRASS, 40 + near * 160);
        p.strokeWeight(1 + near);
        p.noFill();
        const mx = (ns[i].x + ns[j].x) / 2;
        const my = (ns[i].y + ns[j].y) / 2 + d * 0.15;
        p.bezier(ns[i].x, ns[i].y, mx, my, mx, my, ns[j].x, ns[j].y);
      }
    }
    // Notes: small pages with ruled lines.
    for (const n of ns) {
      p.stroke(...BRASS, 150);
      p.strokeWeight(1);
      p.fill(19, 19, 22);
      p.rect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, 2);
      p.stroke(...BRASS, 90);
      p.line(n.x - n.w / 2 + 4, n.y - 2, n.x + n.w / 2 - 4, n.y - 2);
      p.line(n.x - n.w / 2 + 4, n.y + 2, n.x + n.w / 4, n.y + 2);
    }
    if (env.reduced) p.noLoop();
  };
}

/* Token Holder: a hash chain. Each block carries the hash of the one before
   it. Every so often one block is altered and every link after it breaks,
   which is what "tamper-evident" means. */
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
    for (let i = 0; i < 12; i++) {
      const h = hex();
      blocks.push({ h, prev });
      prev = h;
    }
    scroll = 0;
    tamper = env.reduced ? 5 : -1;
  };
  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(30);
    p.textFont("monospace");
    reset();
  };
  p.windowResized = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
  };
  p.draw = () => {
    p.background(...INK);
    const bw = Math.max(86, p.width / 4.2);
    const bh = Math.min(86, p.height * 0.5);
    const gap = bw * 0.32;
    const y = p.height / 2 - bh / 2;
    if (!env.reduced) {
      scroll += 0.5;
      if (scroll > bw + gap) {
        scroll -= bw + gap;
        blocks.shift();
        const last = blocks[blocks.length - 1];
        blocks.push({ h: hex(), prev: last.h });
        if (tamper >= 0) tamper -= 1;
      }
      tamperAt += 1;
      if (tamperAt > 260) {
        tamperAt = 0;
        tamper = tamper < 0 ? 3 : -1;
      }
    }
    p.textSize(11);
    p.textAlign(p.LEFT, p.TOP);
    for (let i = 0; i < blocks.length; i++) {
      const x = 12 + i * (bw + gap) - scroll;
      if (x > p.width + 10 || x + bw < -10) continue;
      const broken = tamper >= 0 && i > tamper;
      const edited = tamper === i;
      const col = broken ? [120, 120, 130] : BRASS;
      if (i > 0) {
        p.stroke(...(col as [number, number, number]), broken ? 120 : 220);
        p.strokeWeight(2);
        if (broken) {
          p.drawingContext.setLineDash([4, 5]);
        }
        p.line(x - gap, y + bh / 2, x, y + bh / 2);
        p.drawingContext.setLineDash([]);
      }
      p.stroke(...(edited ? BRASS_HI : (col as [number, number, number])), 220);
      p.strokeWeight(edited ? 2.5 : 1.2);
      p.fill(19, 19, 22);
      p.rect(x, y, bw, bh, 3);
      p.noStroke();
      p.fill(...(col as [number, number, number]), 230);
      p.text("hash " + (edited ? "ffffff" : blocks[i].h), x + 8, y + 10);
      p.fill(...(col as [number, number, number]), 130);
      p.text("prev " + blocks[i].prev, x + 8, y + 30);
      p.text(edited ? "edited" : broken ? "link broken" : "signed", x + 8, y + 52);
    }
    if (env.reduced) p.noLoop();
  };
}

/* Clawnoly: agent nodes around a human decision queue. Packets stream along
   edges; some are held at the queue until a person clears them. */
function agents(p: any, env: Env) {
  let nodes: { x: number; y: number }[] = [];
  let hub = { x: 0, y: 0 };
  let packets: { from: number; t: number; speed: number; held: boolean }[] = [];
  const layout = () => {
    hub = { x: p.width / 2, y: p.height / 2 };
    const R = Math.min(p.width, p.height) * 0.38;
    nodes = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * p.TWO_PI - p.HALF_PI;
      return { x: hub.x + Math.cos(a) * R * 1.35, y: hub.y + Math.sin(a) * R };
    });
  };
  const reset = () => {
    seed(p, 41);
    layout();
    packets = Array.from({ length: env.reduced ? 10 : 14 }, (_, i) => ({
      from: i % 7,
      t: p.random(),
      speed: p.random(0.004, 0.009),
      held: false,
    }));
  };
  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(30);
    reset();
  };
  p.windowResized = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    layout();
  };
  p.draw = () => {
    p.background(...INK);
    p.stroke(...BRASS, 60);
    p.strokeWeight(1);
    for (const n of nodes) p.line(n.x, n.y, hub.x, hub.y);
    for (const pk of packets) {
      if (!env.reduced && !pk.held) {
        pk.t += pk.speed;
        if (pk.t >= 1) {
          if (p.random() < 0.25) pk.held = true;
          else {
            pk.t = 0;
            pk.from = Math.floor(p.random(7));
          }
        }
      }
      if (pk.held && !env.reduced && p.random() < 0.01) {
        pk.held = false;
        pk.t = 0;
        pk.from = Math.floor(p.random(7));
      }
      const n = nodes[pk.from];
      const k = Math.min(pk.t, 1);
      const x = p.lerp(n.x, hub.x, k);
      const y = p.lerp(n.y, hub.y, k);
      p.noStroke();
      p.fill(...BRASS_HI, pk.held ? 255 : 210);
      const off = pk.held ? ((pk.from * 5) % 17) - 8 : 0;
      p.circle(x + off, y + (pk.held ? ((pk.from * 3) % 13) - 6 : 0), pk.held ? 5 : 3.2);
    }
    for (const n of nodes) {
      p.stroke(...BRASS, 200);
      p.strokeWeight(1.4);
      p.fill(19, 19, 22);
      p.rect(n.x - 9, n.y - 9, 18, 18, 3);
      p.noStroke();
      p.fill(...BRASS, 220);
      p.rect(n.x - 4, n.y - 4, 8, 2);
      p.rect(n.x - 4, n.y, 5, 2);
    }
    const pulse = env.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(p.frameCount * 0.06);
    p.noFill();
    p.stroke(...BRASS_HI, 90 + pulse * 140);
    p.strokeWeight(1.6);
    p.circle(hub.x, hub.y, 34 + pulse * 8);
    p.noStroke();
    p.fill(...BRASS_HI);
    p.circle(hub.x, hub.y, 10);
    if (env.reduced) p.noLoop();
  };
}

/* AI voice receptionist: a live waveform, speech bursts with silences, and a
   scrolling baseline, the shape of a call being heard. */
function wave(p: any, env: Env) {
  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(40);
    seed(p, 53);
  };
  p.windowResized = () => p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
  p.draw = () => {
    p.background(...INK);
    const t = env.reduced ? 140 : p.frameCount;
    const mid = p.height / 2;
    const bars = Math.floor(p.width / 6);
    p.noStroke();
    for (let i = 0; i < bars; i++) {
      const x = i * 6 + 3;
      const u = i * 0.09 - t * 0.04;
      const burst = Math.max(0, p.noise(u * 0.35, 3) * 2 - 0.55);
      const amp = burst * p.noise(u * 2.2, 9) * p.height * 0.95;
      const h = 2 + amp;
      const edge = Math.abs(i - bars * 0.5) / (bars * 0.5);
      p.fill(...(amp > 14 ? BRASS_HI : BRASS), 255 * (1 - edge * 0.7));
      p.rect(x - 1.5, mid - h / 2, 3, h, 1.5);
    }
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
};
