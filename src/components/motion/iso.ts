/* eslint-disable @typescript-eslint/no-explicit-any */
import { diagrams, type IsoDiagram } from "@/content/diagrams";
import type { Env } from "./sketches";

type RGB = [number, number, number];
const BRASS: RGB = [245, 158, 11];
const HI: RGB = [253, 211, 77];
const INK: RGB = [10, 10, 11];
const PLATE: RGB = [20, 18, 14];

const W = 9.2; // platform width (x)
const D = 4.8; // platform depth (y)
const GAP = 3.5; // z spacing between platforms
const THICK = 0.32;
const CUBE = 1.15;
const CUBE_H = 0.95;
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

type P3 = [number, number, number];

/**
 * Isometric architecture scene. Layers are platforms stacked in z; nodes are
 * labelled blocks on them; edges carry packets along the real request or data
 * path. On first sight the layers assemble up from the ground plane. Hover
 * highlights a node and shows its one-line description; drag (desktop) or
 * scroll tilts the camera slightly. Reduced motion draws one finished frame.
 */
export function iso(p: any, env: Env) {
  const dg: IsoDiagram = diagrams[env.diagram || "knowmessenger"];
  const layerIndex = new Map(dg.layers.map((l, i) => [l.id, i]));
  const nodeMap = new Map(dg.nodes.map((n) => [n.id, n]));
  const nz = (layer: string) => (layerIndex.get(layer) || 0) * GAP;
  const wx = (n: { u: number; v: number }) => (n.u + n.v) * 0.8;
  const wy = (n: { u: number; v: number }) => (n.v - n.u) * 0.8;

  let S = 40;
  let cx = 0;
  let cy = 0;
  let yawNow = 0;
  let tiltNow = 0.42;
  let hover: string | null = null;
  let rects: { x0: number; y0: number; x1: number; y1: number; t: string }[] = [];
  let checked = false;

  const yaw = () => Math.PI / 4 + yawNow;
  const proj = (x: number, y: number, z: number, scale = S) => {
    const c = Math.cos(yaw());
    const s = Math.sin(yaw());
    const rx = x * c - y * s;
    const ry = x * s + y * c;
    return { x: cx + rx * scale, y: cy + ry * scale * tiltNow - z * scale * 0.92, d: ry };
  };

  // Edge routes: vertical to the target layer, then along the platform.
  const routes = dg.edges.map((e) => {
    const a = nodeMap.get(e.from)!;
    const b = nodeMap.get(e.to)!;
    const za = nz(a.layer) + THICK + CUBE_H * 0.5;
    const zb = nz(b.layer) + THICK + CUBE_H * 0.5;
    const pts: P3[] = [[wx(a), wy(a), za]];
    if (za !== zb) pts.push([wx(a), wy(a), zb]);
    if (wx(a) !== wx(b) && wy(a) !== wy(b)) pts.push([wx(b), wy(a), zb]);
    pts.push([wx(b), wy(b), zb]);
    const dedup = pts.filter((q, i) => i === 0 || q.some((v, k) => v !== pts[i - 1][k]));
    let len = 0;
    const segs = dedup.slice(1).map((q, i) => {
      const l = Math.hypot(q[0] - dedup[i][0], q[1] - dedup[i][1], q[2] - dedup[i][2]);
      len += l;
      return l;
    });
    return { e, pts: dedup, segs, len, la: a.layer, lb: b.layer };
  });
  const packets = routes.flatMap((r, i) =>
    Array.from({ length: env.mobile ? 1 : 2 }, (_, k) => ({
      r: i,
      t: (k * 0.5 + (i * 0.173) % 0.5) % 1,
      v: 0.0045 + ((i * 7) % 5) * 0.0006,
    })),
  );
  const at = (r: (typeof routes)[number], t: number): P3 => {
    let d = t * r.len;
    for (let i = 0; i < r.segs.length; i++) {
      if (d <= r.segs[i] || i === r.segs.length - 1) {
        const k = r.segs[i] ? Math.min(1, d / r.segs[i]) : 0;
        const a = r.pts[i];
        const b = r.pts[i + 1];
        return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      }
      d -= r.segs[i];
    }
    return r.pts[r.pts.length - 1];
  };

  const fit = () => {
    const w = p.width;
    const h = p.height;
    const save = { cx, cy, S: 1 };
    cx = 0;
    cy = 0;
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    const prevYaw = yawNow;
    yawNow = 0;
    tiltNow = 0.42;
    dg.layers.forEach((_, i) => {
      for (const [x, y] of [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]]) {
        const q = proj(x, y, i * GAP, 1);
        minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x);
        minY = Math.min(minY, q.y - (i === dg.layers.length - 1 ? 1.6 : 0)); maxY = Math.max(maxY, q.y);
      }
    });
    yawNow = prevYaw;
    const padX = env.mobile ? 28 : 56;
    const padY = env.mobile ? 36 : 50;
    S = Math.max(8, Math.min((w - padX * 2) / (maxX - minX), (h - padY * 2) / (maxY - minY)));
    cx = w / 2 - ((minX + maxX) / 2) * S;
    cy = h / 2 - ((minY + maxY) / 2) * S;
    void save;
  };

  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(env.mobile ? 30 : 36);
    p.textFont("monospace");
    fit();
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    fit();
  };

  const poly = (pts: { x: number; y: number }[]) => {
    p.beginShape();
    pts.forEach((q) => p.vertex(q.x, q.y));
    p.endShape(p.CLOSE);
  };

  const slab = (z: number, alpha: number, lit: boolean) => {
    const c = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]];
    const top = c.map(([x, y]) => proj(x, y, z + THICK));
    const bot = c.map(([x, y]) => proj(x, y, z));
    // Visible side faces are the two with the largest screen depth.
    const order = [0, 1, 2, 3].sort((i, j) => (top[i].d + top[(i + 1) % 4].d) - (top[j].d + top[(j + 1) % 4].d));
    for (const i of order.slice(2)) {
      const j = (i + 1) % 4;
      p.noStroke();
      p.fill(...BRASS, 34 * alpha);
      poly([top[i], top[j], bot[j], bot[i]]);
    }
    p.stroke(...BRASS, (lit ? 230 : 150) * alpha);
    p.strokeWeight(lit ? 1.8 : 1.3);
    p.fill(...PLATE, 235 * alpha);
    poly(top);
    // Grid hint on the slab.
    p.stroke(...BRASS, 22 * alpha);
    p.strokeWeight(1);
    for (let k = 1; k < 5; k++) {
      const a = proj(-W / 2 + (W * k) / 5, -D / 2, z + THICK);
      const b = proj(-W / 2 + (W * k) / 5, D / 2, z + THICK);
      p.line(a.x, a.y, b.x, b.y);
    }
  };

  const cube = (n: { u: number; v: number }, z: number, s: number, hot: boolean, dim: boolean, alpha: number) => {
    const x0 = wx(n);
    const y0 = wy(n);
    const h = CUBE_H * s;
    const r = (CUBE / 2) * s;
    const pts = (zz: number) => [
      proj(x0 - r, y0 - r, zz), proj(x0 + r, y0 - r, zz), proj(x0 + r, y0 + r, zz), proj(x0 - r, y0 + r, zz),
    ];
    const bot = pts(z);
    const top = pts(z + h);
    const order = [0, 1, 2, 3].sort((i, j) => (bot[i].d + bot[(i + 1) % 4].d) - (bot[j].d + bot[(j + 1) % 4].d));
    const a = alpha * (dim ? 0.45 : 1);
    const ctx = p.drawingContext;
    ctx.shadowColor = "rgba(253,211,77,0.9)";
    ctx.shadowBlur = hot ? 22 : 8;
    p.stroke(...(hot ? HI : BRASS), 235 * a);
    p.strokeWeight(hot ? 2 : 1.3);
    for (const [k, i] of order.slice(2).entries()) {
      const j = (i + 1) % 4;
      p.fill(...BRASS, (k ? 58 : 36) * a + (hot ? 40 : 0));
      poly([top[i], top[j], bot[j], bot[i]]);
    }
    p.fill(...(hot ? HI : BRASS), (hot ? 235 : 150) * a);
    poly(top);
    ctx.shadowBlur = 0;
    return proj(x0, y0, z + h);
  };

  const label = (txt: string, x: number, y: number, hot: boolean, a: number, size: number, below = false, col: RGB = HI) => {
    p.textSize(size);
    const tw = p.textWidth(txt);
    rects.push({ t: txt, x0: x - tw / 2, x1: x + tw / 2, y0: below ? y : y - size, y1: below ? y + size : y });
    p.textAlign(p.CENTER, below ? p.TOP : p.BOTTOM);
    p.strokeWeight(4);
    p.stroke(...INK, 230 * a);
    p.fill(...(hot ? [255, 244, 214] : col) as RGB, 255 * a);
    p.text(txt, x, y);
    p.noStroke();
  };

  p.draw = () => {
    const f = env.reduced || env.assembled ? 999 : p.frameCount;
    const build = ease(f / 120);
    // Camera: drag plus scroll, easing back after release.
    const r = env.el.getBoundingClientRect();
    const sc = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1) * 0.1;
    if (!env.dragging) {
      env.cam.yaw *= 0.97;
      env.cam.tilt *= 0.97;
    }
    const ty = env.reduced ? 0 : env.cam.yaw + sc;
    const tt = 0.42 + (env.reduced ? 0 : env.cam.tilt);
    yawNow += (ty - yawNow) * 0.12;
    tiltNow += (tt - tiltNow) * 0.12;

    p.background(...INK);
    const ptr = !env.reduced && env.pointer ? { x: env.pointer.x - r.left, y: env.pointer.y - r.top } : null;
    const ctx = p.drawingContext;
    const fs = env.mobile ? 8.5 : 12;

    // Layers, bottom first. Each layer rises out of the ground plane, then its
    // edges and nodes are drawn, so a higher platform hides what is beneath it.
    const lp = dg.layers.map((_, i) => ease((build * 1.7 - i * 0.28) / 0.9));
    const hotNode = hover ? nodeMap.get(hover) : null;
    rects = [];
    let found: string | null = null;
    let foundD = 34;
    const tips: { x: number; y: number; tip: string }[] = [];
    const L = dg.layers.length;

    const drawEdges = (top: number) => {
      routes.forEach((rt, ri) => {
        const hi = Math.max(layerIndex.get(rt.la) || 0, layerIndex.get(rt.lb) || 0);
        if (hi !== top) return;
        const live = hotNode ? rt.e.from === hover || rt.e.to === hover : true;
        const a = Math.min(1, build * 1.6) * (live ? 1 : 0.25);
        p.stroke(...(live && hotNode ? HI : BRASS), (rt.e.dashed ? 120 : 170) * a);
        p.strokeWeight(live && hotNode ? 2.2 : 1.5);
        ctx.setLineDash(rt.e.dashed ? [5, 6] : []);
        p.noFill();
        p.beginShape();
        rt.pts.forEach(([x, y, z]) => {
          const li = clamp(Math.round((z - THICK - CUBE_H * 0.5) / GAP), 0, L - 1);
          const q = proj(x, y, build < 1 ? z * lp[li] : z);
          p.vertex(q.x, q.y);
        });
        p.endShape();
        ctx.setLineDash([]);
        if (build > 0.85) {
          ctx.shadowColor = "rgba(253,211,77,1)";
          ctx.shadowBlur = 10;
          p.noStroke();
          for (const pk of packets) {
            if (pk.r !== ri) continue;
            if (!env.reduced) pk.t = (pk.t + pk.v * (env.hover ? 2 : 1)) % 1;
            const q3 = at(rt, env.reduced ? 0.45 : pk.t);
            const q = proj(q3[0], q3[1], q3[2]);
            p.fill(...HI, live ? 255 : 70);
            p.circle(q.x, q.y, live && hotNode ? 6.5 : 5);
          }
          ctx.shadowBlur = 0;
        }
      });
    };

    dg.layers.forEach((l, i) => {
      const z = i * GAP * lp[i];
      const alpha = Math.min(1, lp[i] * 1.4);
      slab(z, alpha, hotNode ? hotNode.layer === l.id : false);
      const q = proj(W / 2, D / 2, z + THICK);
      const q2 = proj(W / 2, -D / 2, z + THICK);
      p.textSize(env.mobile ? 8.5 : 10);
      p.textAlign(p.LEFT, p.CENTER);
      p.noStroke();
      p.fill(...BRASS, 215 * alpha);
      p.text(l.label, (q.x + q2.x) / 2 + 8, (q.y + q2.y) / 2 + 6);
      drawEdges(i);
      const items = dg.nodes
        .filter((n) => n.layer === l.id)
        .map((n) => ({ n, d: proj(wx(n), wy(n), 0).d }))
        .sort((a, b) => a.d - b.d);
      const nb = clamp((build * 1.7 - i * 0.28 - 0.5) / 0.5, 0, 1);
      if (nb <= 0) return;
      for (const it of items) {
        const s = 0.35 + 0.65 * ease(nb);
        const isHot = hover === it.n.id;
        const connected = hotNode
          ? dg.edges.some((e) => (e.from === hover && e.to === it.n.id) || (e.to === hover && e.from === it.n.id))
          : false;
        const dim = !!hotNode && !isHot && !connected;
        const top = cube(it.n, z + THICK, s, isHot || connected, dim, nb);
        const below = it.n.v > 0;
        if (below) {
          const base = proj(wx(it.n), wy(it.n), z + THICK);
          label(it.n.label, base.x, base.y + CUBE * 0.5 * S * 0.75 + 5, isHot, nb * (dim ? 0.5 : 1), fs, true);
        } else label(it.n.label, top.x, top.y - 8, isHot, nb * (dim ? 0.5 : 1), fs);
        if (ptr) {
          const d = Math.hypot(ptr.x - top.x, ptr.y - (top.y - 6));
          if (d < foundD) {
            foundD = d;
            found = it.n.id;
          }
        }
        if (isHot) tips.push({ x: top.x, y: top.y, tip: it.n.tip });
      }
    });
    if (found !== hover) env.el.dataset.hover = found || "";
    hover = found;
    p.cursor(found ? p.HAND : "default");
    if (build >= 1 && !checked) {
      checked = true;
      let overlaps = 0;
      let outside = 0;
      const pairs: string[] = [];
      rects.forEach((a, i) => {
        if (a.x0 < 0 || a.x1 > p.width || a.y0 < 0 || a.y1 > p.height) outside++;
        for (let j = i + 1; j < rects.length; j++) {
          const b = rects[j];
          if (a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0) {
            overlaps++;
            pairs.push(a.t + " | " + b.t);
          }
        }
      });
      env.el.dataset.labelOverlaps = String(overlaps);
      env.el.dataset.labelOutside = String(outside);
      env.el.dataset.labelPairs = pairs.join("; ");
    }

    // Tooltip: one line, clamped into the canvas.
    for (const t of tips) {
      p.textSize(fs);
      p.textAlign(p.LEFT, p.CENTER);
      const w = p.textWidth(t.tip) + 20;
      const x = clamp(t.x - w / 2, 8, p.width - w - 8);
      const y = clamp(t.y - 46, 8, p.height - 30);
      p.stroke(...BRASS, 230);
      p.strokeWeight(1.2);
      p.fill(10, 10, 11, 245);
      p.rect(x, y - 13, w, 26, 4);
      p.noStroke();
      p.fill(...HI, 255);
      p.text(t.tip, x + 10, y);
    }
    if (env.reduced) p.noLoop();
  };
}
