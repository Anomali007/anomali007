/* eslint-disable @typescript-eslint/no-explicit-any */
import { scenes, type Fly, type Keyframes } from "./scenes";
import { drawProp, token, type G, type PropSpec } from "./props";
import type { Env } from "./sketches";

import { BEAT_MS } from "./story-const";
const FLAT = new Set(["void", "tile", "card", "ledger", "tray", "pellets"]);

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/**
 * Isometric story scene: one composed diorama per project on a single board.
 * Every prop is present; each beat lights the props it is about, animates the
 * action (files fly, doors open, calls ring), and shows a numbered badge next
 * to the labels it highlights. Autoplays while visible, pauses on hover or
 * after a manual step. Reduced motion draws one static, finished composition.
 */
export function iso(p: any, env: Env) {
  const sc = scenes[env.diagram || "knowmessenger"];
  const beats = sc.beats;
  const story = beats.length > 0;
  const ctl = env.ctl;
  const reduced = env.reduced;
  const props = sc.props;
  const byId = new Map(props.map((s) => [s.id, s]));
  const xs = props.map((s) => s.x);
  const ys = props.map((s) => s.y);
  const bx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const by = (Math.min(...ys) + Math.max(...ys)) / 2;
  const half = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 1.5;
  const KS = 1.3;
  if (ctl && story && reduced && ctl.beat === 0) ctl.beat = beats.length - 1;

  let S = 40;
  let cx = 0;
  let cy = 0;
  let yaw = 0;
  let tilt = 0.62;
  let hover: string | null = null;
  let lastBeat = -1;
  let ageMs = 0;
  let prevPlaying: boolean | null = null;
  const st = new Map<string, Record<string, number>>(props.map((s) => [s.id, { ...(s.init || {}) }]));
  const litNow = new Map<string, number>(props.map((s) => [s.id, 0]));
  let chipOff = new Map<string, { dx: number; dy: number; w: number; h: number }>();
  const fs = () => (env.mobile ? 11 : 12.5);

  const proj = (x: number, y: number, z: number) => {
    const a = Math.PI / 4 + yaw;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const rx = x * c - y * s;
    const ry = x * s + y * c;
    return { x: cx + rx * S, y: cy + ry * S * tilt - z * S * 0.8, d: ry };
  };
  const pos = (s: PropSpec) => {
    const q = st.get(s.id)!;
    return { x: s.x + (q.ox || 0), y: s.y + (q.oy || 0) };
  };

  // Screen point on top of a prop, with props drawn KS times larger about their footprint.
  const top = (s: PropSpec, zz = s.h) => {
    const q = pos(s);
    const A = proj(q.x, q.y, 0);
    const r = proj(q.x, q.y, zz);
    return { x: A.x + (r.x - A.x) * KS, y: A.y + (r.y - A.y) * KS };
  };

  const fit = () => {
    const w = p.width;
    const h = p.height;
    const ky = yaw;
    const kt = tilt;
    yaw = 0;
    tilt = 0.62;
    cx = 0;
    cy = 0;
    S = 1;
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    const grow = (q: { x: number; y: number }) => {
      minX = Math.min(minX, q.x);
      maxX = Math.max(maxX, q.x);
      minY = Math.min(minY, q.y);
      maxY = Math.max(maxY, q.y);
    };
    for (const [x, y] of [[bx - half, by - half], [bx + half, by - half], [bx + half, by + half], [bx - half, by + half]]) {
      grow(proj(x, y, 0));
      grow(proj(x, y, -0.7));
    }
    for (const s of props) {
      grow(top(s, s.h + 0.3));
      grow(proj(s.x + 1.5, s.y + 1.5, 0));
      grow(proj(s.x - 1.5, s.y - 1.5, 0));
    }
    yaw = ky;
    tilt = kt;
    const padX = env.mobile ? 14 : 28;
    const padTop = env.mobile ? 44 : 56;
    const padBot = env.mobile ? 20 : 26;
    S = Math.max(6, Math.min((w - padX * 2) / (maxX - minX), (h - padTop - padBot) / (maxY - minY)));
    cx = w / 2 - ((minX + maxX) / 2) * S;
    cy = padTop + (h - padTop - padBot) / 2 - ((minY + maxY) / 2) * S;
  };

  // Label chips: laid out once so they never collide, then reused every frame.
  const layoutChips = () => {
    const c = p.drawingContext as CanvasRenderingContext2D;
    c.font = `${fs()}px ui-monospace, Menlo, monospace`;
    const placed: { x0: number; y0: number; x1: number; y1: number; id: string }[] = [];
    chipOff = new Map();
    const items = props
      .filter((s) => s.label && s.kind !== "tile")
      .map((s) => {
        const a = top(s);
        const w = c.measureText(s.label!).width + 22;
        return { s, a, w, h: fs() + 12 };
      })
      .sort((m, n) => m.a.y - n.a.y);
    let overlaps = 0;
    let outside = 0;
    const pairs: string[] = [];
    const hit = (r: { x0: number; y0: number; x1: number; y1: number }) => placed.find((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0);
    for (const m of items) {
      const lab = m.s.lab || [0, 0];
      const tries: [number, number][] = [[0, 0]];
      for (let k = 1; k <= 7; k++) tries.push([0, -k * (m.h + 4)]);
      for (let k = 1; k <= 4; k++) {
        tries.push([k * (m.w * 0.55 + 6), -(k % 2) * (m.h + 4)], [-k * (m.w * 0.55 + 6), -(k % 2) * (m.h + 4)]);
        tries.push([0, k * (m.h + 4) + 24], [m.w * 0.6, k * (m.h + 4) + 8], [-m.w * 0.6, k * (m.h + 4) + 8]);
      }
      let best: { dx: number; dy: number } | null = null;
      for (const [tx, ty] of tries) {
        const dx = lab[0] * S + tx;
        const dy = -16 - m.h / 2 + lab[1] * S + ty;
        const x0 = clamp(m.a.x + dx - m.w / 2, 6, p.width - m.w - 6);
        const y0 = clamp(m.a.y + dy - m.h / 2, 6, p.height - m.h - 6);
        const r = { x0, y0, x1: x0 + m.w, y1: y0 + m.h };
        if (!hit(r)) {
          best = { dx: x0 + m.w / 2 - m.a.x, dy: y0 + m.h / 2 - m.a.y };
          placed.push({ ...r, id: m.s.id });
          break;
        }
      }
      if (!best) {
        const dx = lab[0] * S;
        const dy = -16 - m.h / 2 + lab[1] * S;
        const x0 = clamp(m.a.x + dx - m.w / 2, 6, p.width - m.w - 6);
        const y0 = clamp(m.a.y + dy - m.h / 2, 6, p.height - m.h - 6);
        const r = { x0, y0, x1: x0 + m.w, y1: y0 + m.h };
        const o = hit(r);
        overlaps++;
        pairs.push(m.s.label + " | " + (o ? o.id : "?"));
        placed.push({ ...r, id: m.s.id });
        best = { dx: x0 + m.w / 2 - m.a.x, dy: y0 + m.h / 2 - m.a.y };
      }
      chipOff.set(m.s.id, { dx: best.dx, dy: best.dy, w: m.w, h: m.h });
    }
    placed.forEach((r) => {
      if (r.x0 < 0 || r.x1 > p.width || r.y0 < 0 || r.y1 > p.height) outside++;
    });
    env.el.dataset.labelOverlaps = String(overlaps);
    env.el.dataset.labelOutside = String(outside);
    env.el.dataset.labelPairs = pairs.join("; ");
    env.el.dataset.beats = String(beats.length);
  };

  p.setup = () => {
    p.createCanvas(env.el.clientWidth, env.el.clientHeight);
    p.pixelDensity(Math.min(window.devicePixelRatio || 1, env.mobile ? 1.5 : 2));
    p.frameRate(env.mobile ? 30 : 40);
    fit();
    layoutChips();
    if (ctl) {
      ctl.redraw = () => p.redraw();
      if (story && reduced && ctl.beat === beats.length - 1) ctl.onBeat?.(ctl.beat);
    }
  };
  p.userResize = () => {
    p.resizeCanvas(env.el.clientWidth, env.el.clientHeight);
    fit();
    layoutChips();
  };

  const keyValue = (kf: Keyframes, frac: number, prev: number) => {
    let v = prev;
    for (const [f, val] of kf) if (f <= frac) v = val;
    return v;
  };
  const targetOf = (id: string, key: string, b: number, frac: number) => {
    let v = byId.get(id)!.init?.[key] ?? 0;
    for (let i = 0; i <= b && i < beats.length; i++) {
      const kf = beats[i].set?.[id]?.[key];
      if (!kf) continue;
      if (i < b) v = kf[kf.length - 1][1];
      else v = keyValue(kf, frac, v);
    }
    return v;
  };

  const flowPoint = (id: string, zf: number) => {
    const s = byId.get(id)!;
    const q = pos(s);
    return { x: q.x, y: q.y, z: Math.max(0.5, s.h * zf) };
  };

  const drawBoard = (c: CanvasRenderingContext2D) => {
    const corners = [[bx - half, by - half], [bx + half, by - half], [bx + half, by + half], [bx - half, by + half]];
    const bot = corners.map(([x, y]) => proj(x, y, -0.7));
    const top = corners.map(([x, y]) => proj(x, y, 0));
    // soft glow under the board
    const mid = proj(bx, by, -0.9);
    const rg = c.createRadialGradient(mid.x, mid.y, 10, mid.x, mid.y, S * half * 1.5);
    rg.addColorStop(0, "rgba(230,187,114,0.16)");
    rg.addColorStop(1, "rgba(230,187,114,0)");
    c.fillStyle = rg;
    c.fillRect(0, 0, p.width, p.height);
    const sides = [0, 1, 2, 3].map((i) => ({ i, d: (top[i].d + top[(i + 1) % 4].d) / 2 })).sort((a, b) => a.d - b.d).slice(2);
    for (const s of sides) {
      const j = (s.i + 1) % 4;
      c.beginPath();
      c.moveTo(top[s.i].x, top[s.i].y);
      c.lineTo(top[j].x, top[j].y);
      c.lineTo(bot[j].x, bot[j].y);
      c.lineTo(bot[s.i].x, bot[s.i].y);
      c.closePath();
      c.fillStyle = s.i % 2 ? "rgba(42,32,14,0.98)" : "rgba(30,23,10,0.98)";
      c.fill();
      c.strokeStyle = "rgba(230,187,114,0.35)";
      c.lineWidth = 1;
      c.stroke();
    }
    c.beginPath();
    top.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
    c.closePath();
    const g2 = c.createLinearGradient(top[0].x, top[0].y, top[2].x, top[2].y);
    g2.addColorStop(0, "#1d1912");
    g2.addColorStop(1, "#12100c");
    c.fillStyle = g2;
    c.fill();
    c.strokeStyle = "rgba(231,222,206,0.75)";
    c.lineWidth = 1.6;
    c.shadowColor = "rgba(230,187,114,0.7)";
    c.shadowBlur = 14;
    c.stroke();
    c.shadowBlur = 0;
    // tile grid
    for (let k = -half + 1; k < half; k++) {
      const major = Math.round(k) % 3 === 0;
      c.strokeStyle = major ? "rgba(230,187,114,0.16)" : "rgba(230,187,114,0.06)";
      c.lineWidth = 1;
      const a = proj(bx + k, by - half, 0), b = proj(bx + k, by + half, 0), d = proj(bx - half, by + k, 0), e = proj(bx + half, by + k, 0);
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.moveTo(d.x, d.y);
      c.lineTo(e.x, e.y);
      c.stroke();
    }
  };

  const drawPads = (g: G, labelsOn: boolean) => {
    const c = g.ctx;
    for (const pd of sc.pads) {
      const corners = [[-pd.w / 2, -pd.d / 2], [pd.w / 2, -pd.d / 2], [pd.w / 2, pd.d / 2], [-pd.w / 2, pd.d / 2]].map(([a, b]) => proj(pd.x + a, pd.y + b, 0.06));
      c.beginPath();
      corners.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.closePath();
      c.fillStyle = "rgba(230,187,114,0.07)";
      c.fill();
      c.strokeStyle = "rgba(230,187,114,0.45)";
      c.lineWidth = 1.2;
      c.stroke();
      if (labelsOn && !env.mobile) {
        const sz = Math.min(pd.w * 0.09, 0.4);
        const O: [number, number, number] = [pd.x - pd.w / 2 + 0.2, pd.y + pd.d / 2 - 0.55, 0.07];
        const U: [number, number, number] = [pd.w - 0.4, 0, 0];
        const V: [number, number, number] = [0, 0.4, 0];
        const o = proj(O[0], O[1], O[2]);
        const u = proj(O[0] + U[0], O[1] + U[1], O[2]);
        const v = proj(O[0] + V[0], O[1] + V[1], O[2]);
        const aw = U[0] * 100, ah = V[1] * 100;
        c.save();
        c.transform((u.x - o.x) / aw, (u.y - o.y) / aw, (v.x - o.x) / ah, (v.y - o.y) / ah, o.x, o.y);
        c.fillStyle = "rgba(231,222,206,0.55)";
        c.font = `${sz * 100}px ui-monospace, Menlo, monospace`;
        c.fillText(pd.label, 0, ah * 0.85);
        c.restore();
      }
    }
  };

  p.draw = () => {
    const c = p.drawingContext as CanvasRenderingContext2D;
    const dt = Math.min(60, p.deltaTime || 28);
    const frame = reduced ? 0 : p.frameCount;
    const r = env.el.getBoundingClientRect();
    if (!env.dragging) {
      env.cam.yaw *= 0.97;
      env.cam.tilt *= 0.97;
    }
    const sway = reduced ? 0 : Math.sin(frame * 0.0075) * 0.04;
    const sc2 = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1) * 0.08;
    yaw += ((reduced ? 0 : env.cam.yaw + sc2 + sway) - yaw) * 0.12;
    tilt += ((reduced ? 0 : env.cam.tilt) + 0.62 - tilt) * 0.12;

    // Beat clock: advances on its own while playing.
    let b = story ? (ctl ? ctl.beat : beats.length - 1) : 0;
    const playing = story && !reduced && !!ctl && !ctl.paused && ctl.holdMs <= 0 && (env.assembled || frame > 50);
    if (story && ctl && !reduced) {
      if (ctl.holdMs > 0 && !ctl.paused) ctl.holdMs = Math.max(0, ctl.holdMs - dt);
      if (playing) {
        ageMs += dt;
        if (ageMs >= BEAT_MS) {
          const next = (b + 1) % beats.length;
          ctl.beat = next;
          if (next === 0) ctl.onLoop?.();
          b = ctl.beat;
          ctl.onBeat?.(b);
        }
      }
      if (prevPlaying !== playing) {
        prevPlaying = playing;
        ctl.onPlaying?.(playing);
      }
    }
    if (b !== lastBeat) {
      lastBeat = b;
      ageMs = 0;
    }
    const frac = reduced ? 1 : clamp(ageMs / BEAT_MS, 0, 1);
    const beat = story ? beats[b] : null;
    const litSet = new Set(beat?.lit || []);
    if (beat?.say) litSet.add(beat.say.id);

    // Ease state values and highlights toward their targets.
    for (const s of props) {
      const cur = st.get(s.id)!;
      const keys = new Set([...Object.keys(s.init || {}), ...beats.flatMap((bt) => Object.keys(bt.set?.[s.id] || {}))]);
      keys.forEach((k) => {
        const tv = story ? targetOf(s.id, k, b, frac) : s.init?.[k] ?? 0;
        const rate = k === "ox" || k === "oy" ? 0.09 : 0.14;
        cur[k] = reduced ? tv : (cur[k] ?? tv) + (tv - (cur[k] ?? tv)) * rate;
      });
      const tl = !story ? 0.18 : litSet.has(s.id) ? 1 : 0;
      litNow.set(s.id, reduced ? tl : (litNow.get(s.id) || 0) + (tl - (litNow.get(s.id) || 0)) * 0.12);
    }

    c.clearRect(0, 0, p.width, p.height);
    c.fillStyle = "#090806";
    c.fillRect(0, 0, p.width, p.height);
    drawBoard(c);

    const base: Omit<G, "lit" | "a" | "st"> = { p, ctx: c, proj, S, yaw, t: frame, reduced };
    const gOf = (s: PropSpec, lit: number, a: number, scaled = true): G => {
      if (!scaled) return { ...base, lit, a, st: st.get(s.id)! };
      const q = pos(s);
      const A = proj(q.x, q.y, 0);
      return {
        ...base,
        S: S * KS,
        proj: (x, y, z) => {
          const r = proj(x, y, z);
          return { x: A.x + (r.x - A.x) * KS, y: A.y + (r.y - A.y) * KS, d: r.d };
        },
        lit,
        a,
        st: st.get(s.id)!,
      };
    };
    drawPads(gOf(props[0], 0, 1, false), true);

    const revealed = (s: PropSpec) => !story || (s.from ?? 0) <= b;
    const order = [...props].sort((m, n) => {
      const dm = proj(pos(m).x, pos(m).y, 0).d + (FLAT.has(m.kind) ? -50 : 0);
      const dn = proj(pos(n).x, pos(n).y, 0).d + (FLAT.has(n.kind) ? -50 : 0);
      return dm - dn;
    });
    const hoverId = hover;
    for (const s of order) {
      const lit = Math.max(litNow.get(s.id) || 0, s.id === hoverId ? 0.8 : 0);
      const rev = revealed(s);
      const a = rev ? 1 : 0.38;
      const q = pos(s);
      const sp = q.x === s.x && q.y === s.y ? s : { ...s, x: q.x, y: q.y };
      drawProp(gOf(sp, lit, a), sp);
    }

    // Flying tokens.
    if (beat?.fly) {
      const loop = 2200;
      beat.fly.forEach((fl: Fly) => {
        const n = fl.n ?? 1;
        for (let k = 0; k < n; k++) {
          const ph = ((((reduced ? 0.45 * loop : ageMs) / loop - (fl.delay ?? 0) - k * 0.17) % 1) + 1) % 1;
          if (ph > 0.82) continue;
          const t = ph / 0.82;
          const a0 = flowPoint(fl.from, 0.7);
          const b0 = flowPoint(fl.to, 0.7);
          const e = t * t * (3 - 2 * t);
          const arc = (fl.arc ?? 1) * Math.sin(Math.PI * e);
          const fade = Math.min(1, t * 6, (1 - t) * 6);
          const g = gOf(props[0], 0, fade, false);
          token(g, fl.t, a0.x + (b0.x - a0.x) * e, a0.y + (b0.y - a0.y) * e, a0.z + (b0.z - a0.z) * e + arc, frame);
        }
      });
    }
    if (!story) {
      // Static links with a few packets (the system map).
      sc.links?.forEach(([f, t2, dashed], i) => {
        const a0 = flowPoint(f, 0.5);
        const b0 = flowPoint(t2, 0.5);
        const A = proj(a0.x, a0.y, a0.z);
        const B = proj(b0.x, b0.y, b0.z);
        c.strokeStyle = "rgba(231,222,206,0.7)";
        c.lineWidth = 1.8;
        c.setLineDash(dashed ? [6, 6] : []);
        c.beginPath();
        c.moveTo(A.x, A.y);
        c.quadraticCurveTo((A.x + B.x) / 2, Math.min(A.y, B.y) - S * 1.4, B.x, B.y);
        c.stroke();
        c.setLineDash([]);
        const g = gOf(props[0], 0, 1, false);
        const tt = reduced ? 0.5 : ((frame / 90 + i * 0.23) % 1);
        const e = tt;
        token(g, "dot", a0.x + (b0.x - a0.x) * e, a0.y + (b0.y - a0.y) * e, a0.z + (b0.z - a0.z) * e + 1.4 * Math.sin(Math.PI * e), frame);
      });
    }

    // Labels: chips with a leader line; the highlighted step gets a number badge.
    c.font = `${fs()}px ui-monospace, Menlo, monospace`;
    c.textBaseline = "middle";
    for (const s of props) {
      if (!s.label || s.kind === "tile" || !revealed(s)) continue;
      const lit = litSet.has(s.id) || !story;
      if (env.mobile && story && !lit) continue;
      const off = chipOff.get(s.id);
      if (!off) continue;
      const A = top(s);
      const cxp = A.x + off.dx;
      const cyp = A.y + off.dy;
      const emphasised = lit && story;
      // leader
      c.strokeStyle = emphasised ? "rgba(231,222,206,0.9)" : "rgba(230,187,114,0.45)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(A.x, A.y);
      c.lineTo(cxp, cyp + off.h / 2);
      c.stroke();
      c.fillStyle = emphasised ? "#e6bb72" : "rgba(230,187,114,0.6)";
      c.beginPath();
      c.arc(A.x, A.y, 2.4, 0, Math.PI * 2);
      c.fill();
      // chip
      c.beginPath();
      c.roundRect(cxp - off.w / 2, cyp - off.h / 2, off.w, off.h, off.h / 2);
      c.fillStyle = emphasised ? "rgba(34,26,8,0.96)" : "rgba(14,13,11,0.9)";
      c.shadowColor = emphasised ? "rgba(230,187,114,0.7)" : "rgba(0,0,0,0)";
      c.shadowBlur = emphasised ? 14 : 0;
      c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = emphasised ? "rgba(231,222,206,0.95)" : "rgba(230,187,114,0.4)";
      c.lineWidth = emphasised ? 1.6 : 1;
      c.stroke();
      c.fillStyle = emphasised ? "#e7dece" : "rgba(231,222,206,0.78)";
      c.textAlign = "center";
      c.fillText(s.label, cxp, cyp + 0.5);
      if (emphasised && story) {
        const rad = off.h * 0.62;
        c.beginPath();
        c.arc(cxp - off.w / 2 - 4, cyp, rad, 0, Math.PI * 2);
        c.fillStyle = "#e6bb72";
        c.shadowColor = "rgba(231,222,206,0.9)";
        c.shadowBlur = 12;
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = "#1a1204";
        c.font = `bold ${fs() + 1}px ui-monospace, Menlo, monospace`;
        c.fillText(String(b + 1), cxp - off.w / 2 - 4, cyp + 0.5);
        c.font = `${fs()}px ui-monospace, Menlo, monospace`;
      }
    }

    // Callout for the beat.
    if (beat?.say) {
      const s = byId.get(beat.say.id);
      if (s && revealed(s)) {
        const A = top(s);
        const a = ease((ageMs - 400) / 400) || (reduced ? 1 : 0);
        if (a > 0.02) {
          c.font = `${fs()}px ui-monospace, Menlo, monospace`;
          const w = c.measureText(beat.say.text).width + 26;
          const h = fs() + 14;
          const x = clamp(A.x - w / 2, 6, p.width - w - 6);
          const y = clamp(A.y + S * 0.9 + (1 - a) * 6, h, p.height - h - 6);
          c.globalAlpha = a;
          c.beginPath();
          c.roundRect(x, y, w, h, h / 2);
          c.fillStyle = "rgba(230,187,114,0.97)";
          c.shadowColor = "rgba(231,222,206,0.8)";
          c.shadowBlur = 14;
          c.fill();
          c.shadowBlur = 0;
          c.fillStyle = "#1a1204";
          c.textAlign = "center";
          c.fillText(beat.say.text, x + w / 2, y + h / 2 + 0.5);
          c.globalAlpha = 1;
        }
      }
    }

    // Hover: nearest revealed prop, with a one-line description.
    let found: string | null = null;
    const ptr = !reduced && env.pointer && !env.mobile ? { x: env.pointer.x - r.left, y: env.pointer.y - r.top } : null;
    if (ptr) {
      let bd = 54;
      for (const s of props) {
        if (!revealed(s)) continue;
        const A = top(s, s.h * 0.5);
        const d = Math.hypot(ptr.x - A.x, ptr.y - A.y);
        if (d < bd) {
          bd = d;
          found = s.id;
        }
      }
    }
    if (found !== hover) env.el.dataset.hover = found || "";
    hover = found;
    p.cursor(found ? p.HAND : "default");
    if (found) {
      const s = byId.get(found)!;
      if (s.tip) {
        const A = top(s);
        c.font = `${fs()}px ui-monospace, Menlo, monospace`;
        const w = c.measureText(s.tip).width + 24;
        const x = clamp(A.x - w / 2, 6, p.width - w - 6);
        const y = clamp(A.y + 26, 8, p.height - 34);
        c.beginPath();
        c.roundRect(x, y, w, 28, 6);
        c.fillStyle = "rgba(9,8,6,0.96)";
        c.fill();
        c.strokeStyle = "rgba(230,187,114,0.9)";
        c.lineWidth = 1.2;
        c.stroke();
        c.fillStyle = "#e6bb72";
        c.textAlign = "left";
        c.fillText(s.tip, x + 12, y + 14.5);
      }
    }
    env.el.dataset.beat = String(b);
    if (reduced) p.noLoop();
  };

}
