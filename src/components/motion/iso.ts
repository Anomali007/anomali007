/* eslint-disable @typescript-eslint/no-explicit-any */
import { diagrams, type IsoDiagram, type IsoNode, type IsoShape } from "@/content/diagrams";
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
export const BEAT_FRAMES = 170;

const TOP: Record<IsoShape, number> = { cube: 0.95, tall: 1.9, flat: 0.28, orb: 1.4 };
const HALF: Record<IsoShape, number> = { cube: 0.575, tall: 0.45, flat: 0.78, orb: 0.55 };

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

type P3 = [number, number, number];

/**
 * Isometric story scene. Platforms are layers of the story; props are
 * labelled shapes that appear beat by beat; flows are animated packets
 * between props. In story mode the beats loop on their own and can be
 * stepped from outside (env.ctl). A scene with no beats is static (used for
 * the system map). Hover a prop for a one-line description; drag or scroll
 * tilts the camera slightly. Reduced motion draws one finished frame.
 */
export function iso(p: any, env: Env) {
  const dg: IsoDiagram = diagrams[env.diagram || "knowmessenger"];
  const beats = dg.beats || [];
  const story = beats.length > 0;
  const L = dg.layers.length;
  const layerIndex = new Map(dg.layers.map((l, i) => [l.id, i]));
  const nodeMap = new Map(dg.nodes.map((n) => [n.id, n]));
  const shapeOf = (n: IsoNode): IsoShape => n.shape || "cube";
  const nz = (layer: string) => (layerIndex.get(layer) || 0) * GAP;
  const wx = (n: { u: number; v: number }) => (n.u + n.v) * 0.8;
  const wy = (n: { u: number; v: number }) => (n.v - n.u) * 0.8;
  const ctl = env.ctl;
  if (ctl && story && env.reduced && ctl.beat === 0) ctl.beat = beats.length - 1;

  let S = 40;
  let cx = 0;
  let cy = 0;
  let yawNow = 0;
  let tiltNow = 0.42;
  let hover: string | null = null;
  let lastBeat = -1;
  let age = 0;
  let checked = false;
  const appear = new Map<string, number>(dg.nodes.map((n) => [n.id, 0]));
  const routeCache = new Map<string, { pts: P3[]; segs: number[]; len: number }>();
  const fs = () => (env.mobile ? 8.5 : 12);

  const proj = (x: number, y: number, z: number, scale = S) => {
    const a = Math.PI / 4 + yawNow;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const rx = x * c - y * s;
    const ry = x * s + y * c;
    return { x: cx + rx * scale, y: cy + ry * scale * tiltNow - z * scale * 0.92, d: ry };
  };

  const route = (from: string, to: string) => {
    const key = from + ">" + to;
    const hit = routeCache.get(key);
    if (hit) return hit;
    const a = nodeMap.get(from)!;
    const b = nodeMap.get(to)!;
    const za = nz(a.layer) + THICK + 0.5;
    const zb = nz(b.layer) + THICK + 0.5;
    const raw: P3[] = [[wx(a), wy(a), za]];
    if (za !== zb) raw.push([wx(a), wy(a), zb]);
    if (wx(a) !== wx(b) && wy(a) !== wy(b)) raw.push([wx(b), wy(a), zb]);
    raw.push([wx(b), wy(b), zb]);
    const pts = raw.filter((q, i) => i === 0 || q.some((v, k) => v !== raw[i - 1][k]));
    let len = 0;
    const segs = pts.slice(1).map((q, i) => {
      const l = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2]);
      len += l;
      return l;
    });
    const r = { pts, segs, len };
    routeCache.set(key, r);
    return r;
  };
  const at = (r: { pts: P3[]; segs: number[]; len: number }, t: number): P3 => {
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

  // Which props exist at beat b: everything shown by beats 0..b.
  const shownAt = (b: number) => {
    if (!story) return new Set(dg.nodes.map((n) => n.id));
    const s = new Set<string>();
    for (let i = 0; i <= b; i++) beats[i].show.forEach((id) => s.add(id));
    return s;
  };

  // Label placement shared by drawing and the collision check.
  const labelPos = (n: IsoNode, zBase: number) => {
    const below = n.v > 0;
    if (below) {
      const base = proj(wx(n), wy(n), zBase);
      return { x: base.x, y: base.y + HALF[shapeOf(n)] * S * 0.75 + 5, below };
    }
    const top = proj(wx(n), wy(n), zBase + TOP[shapeOf(n)]);
    return { x: top.x, y: top.y - 8, below };
  };

  const fit = () => {
    const w = p.width;
    const h = p.height;
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    const keepYaw = yawNow;
    const keepTilt = tiltNow;
    yawNow = 0;
    tiltNow = 0.42;
    cx = 0;
    cy = 0;
    dg.layers.forEach((_, i) => {
      for (const [x, y] of [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]]) {
        const q = proj(x, y, i * GAP, 1);
        minX = Math.min(minX, q.x);
        maxX = Math.max(maxX, q.x);
        minY = Math.min(minY, q.y - (i === L - 1 ? 2.1 : 0));
        maxY = Math.max(maxY, q.y);
      }
    });
    yawNow = keepYaw;
    tiltNow = keepTilt;
    const padX = env.mobile ? 28 : 56;
    const padY = env.mobile ? 36 : 50;
    S = Math.max(8, Math.min((w - padX * 2) / (maxX - minX), (h - padY * 2) / (maxY - minY)));
    cx = w / 2 - ((minX + maxX) / 2) * S;
    cy = h / 2 - ((minY + maxY) / 2) * S;
  };

  // Label collision guard: every prop's label, at full assembly, must clear the others.
  const checkLabels = () => {
    p.textSize(fs());
    const rects = dg.nodes.map((n) => {
      const lp = labelPos(n, nz(n.layer) + THICK);
      const tw = p.textWidth(n.label);
      return {
        t: n.label,
        x0: lp.x - tw / 2,
        x1: lp.x + tw / 2,
        y0: lp.below ? lp.y : lp.y - fs(),
        y1: lp.below ? lp.y + fs() : lp.y,
      };
    });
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
    env.el.dataset.beats = String(beats.length);
  };

  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
    p.frameRate(env.mobile ? 30 : 36);
    p.textFont("monospace");
    fit();
    checkLabels();
    if (ctl) ctl.redraw = () => p.redraw();
    if (ctl && story && env.reduced && ctl.beat === beats.length - 1) ctl.onBeat?.(ctl.beat);
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    fit();
    checkLabels();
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
    const order = [0, 1, 2, 3].sort((i, j) => top[i].d + top[(i + 1) % 4].d - (top[j].d + top[(j + 1) % 4].d));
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
    p.stroke(...BRASS, 22 * alpha);
    p.strokeWeight(1);
    for (let k = 1; k < 5; k++) {
      const a = proj(-W / 2 + (W * k) / 5, -D / 2, z + THICK);
      const b = proj(-W / 2 + (W * k) / 5, D / 2, z + THICK);
      p.line(a.x, a.y, b.x, b.y);
    }
  };

  // One prop: cube, tall tower, flat card, or a person-like orb.
  const prop = (n: IsoNode, z: number, s: number, hot: boolean, dim: boolean, alpha: number) => {
    const shape = shapeOf(n);
    const x0 = wx(n);
    const y0 = wy(n);
    const a = alpha * (dim ? 0.45 : 1);
    const ctx = p.drawingContext;
    ctx.shadowColor = "rgba(253,211,77,0.9)";
    ctx.shadowBlur = hot ? 24 : 8;
    p.stroke(...(hot ? HI : BRASS), 235 * a);
    p.strokeWeight(hot ? 2 : 1.3);
    if (shape === "orb") {
      const r = HALF.orb * s;
      const ring = Array.from({ length: 22 }, (_, i) => {
        const t = (i / 22) * Math.PI * 2;
        return proj(x0 + Math.cos(t) * r, y0 + Math.sin(t) * r, z);
      });
      p.fill(...BRASS, 60 * a);
      poly(ring);
      const head = proj(x0, y0, z + 0.9 * s);
      const hr = 0.5 * s * S * 0.9;
      p.fill(...(hot ? HI : BRASS), (hot ? 240 : 170) * a);
      p.circle(head.x, head.y, hr * 2);
      ctx.shadowBlur = 0;
      p.noStroke();
      p.fill(255, 244, 214, 90 * a);
      p.circle(head.x - hr * 0.3, head.y - hr * 0.3, hr * 0.7);
      return proj(x0, y0, z + TOP.orb * s);
    }
    const r = HALF[shape] * s;
    const h = TOP[shape] * s;
    const pts = (zz: number) => [
      proj(x0 - r, y0 - r, zz), proj(x0 + r, y0 - r, zz), proj(x0 + r, y0 + r, zz), proj(x0 - r, y0 + r, zz),
    ];
    const bot = pts(z);
    const top = pts(z + h);
    const order = [0, 1, 2, 3].sort((i, j) => bot[i].d + bot[(i + 1) % 4].d - (bot[j].d + bot[(j + 1) % 4].d));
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

  const label = (txt: string, x: number, y: number, hot: boolean, a: number, below: boolean) => {
    p.textSize(fs());
    p.textAlign(p.CENTER, below ? p.TOP : p.BOTTOM);
    p.strokeWeight(4);
    p.stroke(...INK, 230 * a);
    p.fill(...((hot ? [255, 244, 214] : HI) as RGB), 255 * a);
    p.text(txt, x, y);
    p.noStroke();
  };

  p.draw = () => {
    const reduced = env.reduced;
    const f = reduced || env.assembled ? 999 : p.frameCount;
    const build = ease(f / 120);
    const r = env.el.getBoundingClientRect();
    const sc = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1) * 0.1;
    if (!env.dragging) {
      env.cam.yaw *= 0.97;
      env.cam.tilt *= 0.97;
    }
    yawNow += ((reduced ? 0 : env.cam.yaw + sc) - yawNow) * 0.12;
    tiltNow += ((reduced ? 0 : env.cam.tilt) + 0.42 - tiltNow) * 0.12;

    // Beat clock.
    let b = 0;
    if (story) {
      b = ctl ? ctl.beat : reduced ? beats.length - 1 : 0;
      if (ctl && !reduced && build >= 1) {
        if (ctl.hold > 0) ctl.hold--;
        else if (age >= BEAT_FRAMES) {
          ctl.beat = (ctl.beat + 1) % beats.length;
          b = ctl.beat;
          ctl.onBeat?.(b);
        }
      }
      if (b !== lastBeat) {
        lastBeat = b;
        age = 0;
      }
      if (build >= 1) age++;
    }
    const beat = story ? beats[b] : null;
    const shown = shownAt(b);
    const lit = new Set<string>();
    beat?.flows?.forEach(([a, c]) => {
      lit.add(a);
      lit.add(c);
    });
    if (beat?.say) lit.add(beat.say.id);

    p.background(...INK);
    const ptr = !reduced && env.pointer ? { x: env.pointer.x - r.left, y: env.pointer.y - r.top } : null;
    const ctx = p.drawingContext;
    const hotNode = hover ? nodeMap.get(hover) : null;
    const lp = dg.layers.map((_, i) => ease((build * 1.7 - i * 0.28) / 0.9));
    let found: string | null = null;
    let foundD = 34;
    const tips: { x: number; y: number; tip: string }[] = [];
    const bubbles: { x: number; y: number; text: string; a: number }[] = [];

    const flowsFor = (layerTop: number) => {
      const list: { from: string; to: string; dashed: boolean; k: number }[] = [];
      beat?.flows?.forEach(([a, c], k) => list.push({ from: a, to: c, dashed: false, k }));
      dg.edges?.forEach((e, k) => list.push({ from: e.from, to: e.to, dashed: !!e.dashed, k: k + 50 }));
      return list.filter((fl) => {
        const hi = Math.max(layerIndex.get(nodeMap.get(fl.from)!.layer) || 0, layerIndex.get(nodeMap.get(fl.to)!.layer) || 0);
        return hi === layerTop && (appear.get(fl.from) || 0) > 0.5 && (appear.get(fl.to) || 0) > 0.5;
      });
    };

    dg.layers.forEach((l, i) => {
      const z = i * GAP * lp[i];
      const alpha = Math.min(1, lp[i] * 1.4);
      slab(z, alpha, !!hotNode && hotNode.layer === l.id);
      const q = proj(W / 2, D / 2, z + THICK);
      const q2 = proj(W / 2, -D / 2, z + THICK);
      p.textSize(env.mobile ? 8.5 : 10);
      p.textAlign(p.LEFT, p.CENTER);
      p.noStroke();
      p.fill(...BRASS, 215 * alpha);
      p.text(l.label, (q.x + q2.x) / 2 + 8, (q.y + q2.y) / 2 + 6);

      // Flows that end on this layer, drawn above its slab and below its props.
      const flows = flowsFor(i);
      for (const fl of flows) {
        const rt = route(fl.from, fl.to);
        const fade = Math.min(1, age / 18 + (reduced || !story ? 1 : 0));
        p.noFill();
        p.stroke(...(hotNode && (fl.from === hover || fl.to === hover) ? HI : BRASS), (fl.dashed ? 120 : 175) * fade);
        p.strokeWeight(1.6);
        ctx.setLineDash(fl.dashed ? [5, 6] : []);
        p.beginShape();
        rt.pts.forEach(([x, y, zz]) => {
          const li = clamp(Math.round((zz - THICK - 0.5) / GAP), 0, L - 1);
          const qq = proj(x, y, build < 1 ? zz * lp[li] : zz);
          p.vertex(qq.x, qq.y);
        });
        p.endShape();
        ctx.setLineDash([]);
        if (build > 0.85) {
          ctx.shadowColor = "rgba(253,211,77,1)";
          ctx.shadowBlur = 12;
          p.noStroke();
          const n = env.mobile ? 2 : 3;
          for (let k = 0; k < n; k++) {
            const t = reduced ? 0.3 + k * 0.3 : (age * 0.011 * (env.hover ? 1.8 : 1) + k / n + fl.k * 0.17) % 1;
            const q3 = at(rt, t);
            const pp = proj(q3[0], q3[1], q3[2]);
            p.fill(...HI, 255 * fade);
            p.circle(pp.x, pp.y, 5.5);
          }
          ctx.shadowBlur = 0;
        }
      }

      const items = dg.nodes
        .filter((n) => n.layer === l.id)
        .map((n) => ({ n, d: proj(wx(n), wy(n), 0).d }))
        .sort((a, c) => a.d - c.d);
      for (const it of items) {
        const want = shown.has(it.n.id) ? 1 : 0;
        const cur = appear.get(it.n.id) || 0;
        const nextV = reduced ? want : cur + (want - cur) * 0.14;
        appear.set(it.n.id, Math.abs(nextV - want) < 0.01 ? want : nextV);
        const ap = (appear.get(it.n.id) || 0) * Math.min(1, lp[i] * 1.2);
        if (ap < 0.03) continue;
        const isHot = hover === it.n.id;
        const connected = hotNode
          ? !!beat?.flows?.some(([a, c]) => (a === hover && c === it.n.id) || (c === hover && a === it.n.id))
          : false;
        const glow = isHot || connected || (story && lit.has(it.n.id) && !hotNode);
        const dim = !!hotNode && !isHot && !connected;
        const zBase = z + THICK;
        const top = prop(it.n, zBase, 0.4 + 0.6 * ease(ap), glow, dim, Math.min(1, ap * 1.3));
        const pos = labelPos(it.n, zBase);
        label(it.n.label, pos.x, pos.y, isHot, Math.min(1, ap * 1.3) * (dim ? 0.5 : 1), pos.below);
        if (ptr && ap > 0.6) {
          const d = Math.hypot(ptr.x - top.x, ptr.y - (top.y - 6));
          if (d < foundD) {
            foundD = d;
            found = it.n.id;
          }
        }
        if (isHot) tips.push({ x: top.x, y: top.y, tip: it.n.tip });
        if (beat?.say && beat.say.id === it.n.id) {
          bubbles.push({ x: top.x, y: top.y, text: beat.say.text, a: ease((age - 10) / 18) });
        }
      }
    });
    if (found !== hover) env.el.dataset.hover = found || "";
    hover = found;
    p.cursor(found ? p.HAND : "default");

    // Callout bubble for the current beat.
    for (const bb of bubbles) {
      if (bb.a <= 0.02) continue;
      p.textSize(fs());
      p.textAlign(p.LEFT, p.CENTER);
      const w = p.textWidth(bb.text) + 22;
      const x = clamp(bb.x - w / 2, 8, p.width - w - 8);
      const y = clamp(bb.y - 44 - (1 - bb.a) * 8, 16, p.height - 24);
      p.stroke(...HI, 240 * bb.a);
      p.strokeWeight(1.4);
      p.fill(28, 22, 10, 245 * bb.a);
      p.rect(x, y - 13, w, 26, 13);
      p.noStroke();
      p.fill(...HI, 255 * bb.a);
      p.text(bb.text, x + 11, y);
    }

    for (const t of tips) {
      p.textSize(fs());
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
    if (!checked) {
      checked = true;
      env.el.dataset.beat = String(b);
    }
    env.el.dataset.beat = String(b);
    if (reduced) p.noLoop();
  };
}
