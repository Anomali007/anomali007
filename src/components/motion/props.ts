/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * A small isometric prop library. Every prop is built from a few shaded
 * primitives (box, cylinder, sphere, and a "plane" that maps flat 2D drawing
 * onto a 3D surface), lit from the front left, with a brass rim light and a
 * soft contact shadow. Colors stay in the black and brass identity.
 */
export type RGB = [number, number, number];
export const BRASS: RGB = [230,187,114];
export const HI: RGB = [231,222,206];
export const CREAM: RGB = [231,222,206];
export const CHAR: RGB = [46, 41, 33];
export const DARK: RGB = [24, 21, 17];
export const STEEL: RGB = [104, 94, 78];
export const INK: RGB = [9,8,6];

export type Pt = { x: number; y: number; d: number };
export type G = {
  p: any;
  ctx: CanvasRenderingContext2D;
  proj: (x: number, y: number, z: number) => Pt;
  S: number;
  yaw: number;
  /** Highlight 0..1 for this prop. */
  lit: number;
  /** Overall alpha for this prop. */
  a: number;
  /** Animated state values for this prop. */
  st: Record<string, number>;
  /** Frame clock for ambient animation (0 when reduced). */
  t: number;
  reduced: boolean;
};
export type Facing = { fw: [number, number]; rt: [number, number] };

const LIGHT: [number, number, number] = [0.35, 0.72, 0.6];

const mixc = (a: RGB, b: RGB, k: number): RGB => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];
const css = (c: RGB, f: number, a: number) =>
  `rgba(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0},${a})`;

const tint = (g: G, tone: RGB): RGB => (g.lit > 0 ? mixc(tone, BRASS, 0.3 * g.lit) : tone);
const sideShade = (nx: number, ny: number, g: G) => {
  const d = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1]);
  return (0.36 + 0.55 * d) * (1 + 0.28 * g.lit);
};

function poly(g: G, pts: { x: number; y: number }[], fill: string, stroke?: string, sw = 1) {
  const c = g.ctx;
  c.beginPath();
  pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = sw;
    c.stroke();
  }
}

/** Soft contact shadow on the ground under a footprint. */
export function shadow(g: G, x: number, y: number, rx: number, ry: number, k = 1) {
  const c = g.ctx;
  const pts: Pt[] = [];
  for (let i = 0; i < 20; i++) {
    const t = (i / 20) * Math.PI * 2;
    pts.push(g.proj(x + 0.22 + Math.cos(t) * rx, y + 0.22 + Math.sin(t) * ry, 0.02));
  }
  c.save();
  c.filter = "blur(3px)";
  poly(g, pts, `rgba(0,0,0,${0.45 * g.a * k})`);
  c.restore();
}

/** Axis-aligned box. (x, y) is the footprint center; z is the base height. */
export function box(g: G, x: number, y: number, z: number, w: number, d: number, h: number, tone: RGB, rim = true) {
  const c = g.ctx;
  const t = tint(g, tone);
  const hx = w / 2, hy = d / 2;
  const base: [number, number][] = [[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]];
  const bot = base.map(([a, b]) => g.proj(a, b, z));
  const top = base.map(([a, b]) => g.proj(a, b, z + h));
  const normals: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const sides = [0, 1, 2, 3].map((i) => ({ i, d: (bot[i].d + bot[(i + 1) % 4].d) / 2 })).sort((a, b) => a.d - b.d);
  if (g.lit > 0.05) {
    c.shadowColor = `rgba(230,187,114,${0.9 * g.lit * g.a})`;
    c.shadowBlur = 22 * g.lit;
  }
  for (const s of sides) {
    const j = (s.i + 1) % 4;
    const [nx, ny] = normals[s.i];
    poly(g, [bot[s.i], bot[j], top[j], top[s.i]], css(t, sideShade(nx, ny, g), g.a));
  }
  poly(g, top, css(t, 1.0 + 0.1 * g.lit, g.a));
  c.shadowBlur = 0;
  if (rim) {
    c.strokeStyle = css(HI, 1, (0.35 + 0.5 * g.lit) * g.a);
    c.lineWidth = 1;
    c.beginPath();
    top.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
    c.closePath();
    c.stroke();
  }
  return top;
}

/** Upright cylinder. */
export function cyl(g: G, x: number, y: number, z: number, r: number, h: number, tone: RGB) {
  const c = g.ctx;
  const t = tint(g, tone);
  const N = 20;
  const a = Math.PI / 4 + g.yaw;
  const vx = Math.sin(a), vy = Math.cos(a);
  const ring = (zz: number) =>
    Array.from({ length: N }, (_, i) => g.proj(x + Math.cos((i / N) * Math.PI * 2) * r, y + Math.sin((i / N) * Math.PI * 2) * r, zz));
  const bot = ring(z);
  const top = ring(z + h);
  if (g.lit > 0.05) {
    c.shadowColor = `rgba(230,187,114,${0.9 * g.lit * g.a})`;
    c.shadowBlur = 20 * g.lit;
  }
  for (let i = 0; i < N; i++) {
    const th = ((i + 0.5) / N) * Math.PI * 2;
    const nx = Math.cos(th), ny = Math.sin(th);
    if (nx * vx + ny * vy <= -0.05) continue;
    const j = (i + 1) % N;
    poly(g, [bot[i], bot[j], top[j], top[i]], css(t, sideShade(nx, ny, g), g.a));
  }
  poly(g, top, css(t, 1.0 + 0.1 * g.lit, g.a), css(HI, 1, 0.4 * g.a));
  c.shadowBlur = 0;
  return top;
}

/** Shaded sphere. */
export function sphere(g: G, x: number, y: number, z: number, r: number, tone: RGB) {
  const c = g.ctx;
  const t = tint(g, tone);
  const q = g.proj(x, y, z + r);
  const R = r * g.S * 0.95;
  if (g.lit > 0.05) {
    c.shadowColor = `rgba(230,187,114,${0.9 * g.lit * g.a})`;
    c.shadowBlur = 22 * g.lit;
  }
  const gr = c.createRadialGradient(q.x - R * 0.35, q.y - R * 0.4, R * 0.1, q.x, q.y, R);
  gr.addColorStop(0, css(mixc(t, CREAM, 0.55), 1.05, g.a));
  gr.addColorStop(0.5, css(t, 0.95, g.a));
  gr.addColorStop(1, css(t, 0.4, g.a));
  c.fillStyle = gr;
  c.beginPath();
  c.arc(q.x, q.y, R, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = css(HI, 1, 0.3 * g.a);
  c.lineWidth = 1;
  c.stroke();
  return q;
}

/**
 * Map flat 2D drawing onto a 3D rectangle. O is the top-left corner, U runs
 * along the width and V runs down the height (both world vectors). fn draws in
 * centi-units: x in [0, aw], y in [0, ah], y down.
 */
export function plane(g: G, O: [number, number, number], U: [number, number, number], V: [number, number, number], fn: (c: CanvasRenderingContext2D, aw: number, ah: number) => void) {
  const c = g.ctx;
  const o = g.proj(O[0], O[1], O[2]);
  const u = g.proj(O[0] + U[0], O[1] + U[1], O[2] + U[2]);
  const v = g.proj(O[0] + V[0], O[1] + V[1], O[2] + V[2]);
  const aw = Math.hypot(...U) * 100;
  const ah = Math.hypot(...V) * 100;
  c.save();
  c.transform((u.x - o.x) / aw, (u.y - o.y) / aw, (v.x - o.x) / ah, (v.y - o.y) / ah, o.x, o.y);
  c.globalAlpha = g.a;
  fn(c, aw, ah);
  c.restore();
}

/** World corners of a facing-aligned rectangle. */

export const FACE: Record<number, Facing> = {
  0: { fw: [0, 1], rt: [1, 0] },
  1: { fw: [1, 0], rt: [0, -1] },
};

// ---------- screen contents (centi-unit canvas drawing) ----------
const mono = (c: CanvasRenderingContext2D, px: number) => (c.font = `${px}px ui-monospace, Menlo, monospace`);

export type ScreenKind = "bars" | "terminal" | "browser" | "calendar" | "map" | "list" | "chat" | "ai" | "phone" | "kiosk" | "blank";

export function screenArt(c: CanvasRenderingContext2D, kind: ScreenKind, aw: number, ah: number, st: Record<string, number>, t: number, lit: number) {
  c.fillStyle = "#0d0c0a";
  c.fillRect(0, 0, aw, ah);
  const br = `rgba(230,187,114,${0.75 + 0.25 * lit})`;
  const hi = `rgba(231,222,206,${0.9})`;
  const dim = "rgba(230,187,114,0.28)";
  const pad = aw * 0.07;
  if (kind === "bars") {
    c.fillStyle = dim;
    c.fillRect(pad, pad, aw * 0.38, ah * 0.07);
    const n = 6;
    const grow = st.grow ?? 1;
    for (let i = 0; i < n; i++) {
      const hh = (0.25 + 0.55 * ((i * 37 + 11) % 10) / 10) * ah * 0.6 * (0.3 + 0.7 * grow);
      const bw = (aw - pad * 2) / n;
      c.fillStyle = i === n - 1 && (st.hot ?? 0) > 0.5 ? hi : br;
      c.fillRect(pad + i * bw + bw * 0.15, ah - pad - hh, bw * 0.7, hh);
    }
  } else if (kind === "terminal") {
    mono(c, ah * 0.1);
    const lines = ["$ run task", "> reading repo", "> writing tests", "> tests pass", "$ commit", "> needs decision?"];
    const scroll = (t * 0.04) % 1;
    for (let i = 0; i < 7; i++) {
      const k = (i + Math.floor(t * 0.04)) % lines.length;
      c.fillStyle = k === 5 && (st.ask ?? 0) > 0.5 ? hi : i % 3 === 0 ? br : dim;
      c.fillText(lines[k], pad, pad + ah * 0.12 * (i + 1 - scroll));
    }
  } else if (kind === "browser") {
    c.fillStyle = dim;
    c.fillRect(0, 0, aw, ah * 0.14);
    c.fillStyle = br;
    [0.04, 0.09, 0.14].forEach((x) => c.fillRect(aw * x, ah * 0.05, ah * 0.04, ah * 0.04));
    c.fillStyle = br;
    c.fillRect(pad, ah * 0.24, aw * 0.5, ah * 0.1);
    c.fillStyle = dim;
    c.fillRect(pad, ah * 0.4, aw * 0.8, ah * 0.06);
    c.fillRect(pad, ah * 0.5, aw * 0.7, ah * 0.06);
    c.fillStyle = dim;
    c.fillRect(pad, ah * 0.64, aw * 0.26, ah * 0.26);
    c.fillRect(aw * 0.38, ah * 0.64, aw * 0.26, ah * 0.26);
    c.fillRect(aw * 0.69, ah * 0.64, aw * 0.24, ah * 0.26);
  } else if (kind === "calendar") {
    c.fillStyle = br;
    c.fillRect(0, 0, aw, ah * 0.16);
    const cols = 7, rows = 5;
    const cw = (aw - pad * 2) / cols, rh = (ah * 0.78 - pad) / rows;
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < cols; k++) {
        const target = r === 2 && k === 4;
        c.fillStyle = target && (st.filled ?? 0) > 0.4 ? hi : dim;
        c.fillRect(pad + k * cw + 2, ah * 0.2 + r * rh + 2, cw - 4, rh - 4);
      }
  } else if (kind === "map") {
    const nodes = [[0.18, 0.3], [0.5, 0.2], [0.82, 0.32], [0.34, 0.7], [0.7, 0.72]];
    c.strokeStyle = br;
    c.lineWidth = ah * 0.025;
    [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4]].forEach(([a, b]) => {
      c.beginPath();
      c.moveTo(nodes[a][0] * aw, nodes[a][1] * ah);
      c.lineTo(nodes[b][0] * aw, nodes[b][1] * ah);
      c.stroke();
    });
    nodes.forEach(([x, y], i) => {
      c.fillStyle = i === 4 && (st.hot ?? 0) > 0.5 ? hi : br;
      c.beginPath();
      c.arc(x * aw, y * ah, ah * 0.07, 0, Math.PI * 2);
      c.fill();
    });
  } else if (kind === "list") {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i === 1 && (st.hot ?? 0) > 0.5 ? hi : i % 2 ? dim : br;
      c.fillRect(pad, pad + i * ah * 0.17, aw * (0.5 + ((i * 3) % 4) * 0.1), ah * 0.09);
    }
  } else if (kind === "chat") {
    c.fillStyle = dim;
    c.fillRect(pad, ah * 0.12, aw * 0.55, ah * 0.16);
    c.fillStyle = br;
    c.fillRect(aw * 0.3, ah * 0.36, aw * 0.62, ah * 0.2);
    c.fillStyle = dim;
    c.fillRect(pad, ah * 0.64, aw * 0.45, ah * 0.14);
    c.fillStyle = br;
    c.fillRect(pad, ah * 0.86, aw * 0.84, ah * 0.07);
  } else if (kind === "ai") {
    mono(c, ah * 0.4);
    c.fillStyle = hi;
    c.textAlign = "center";
    c.fillText("AI", aw / 2, ah * 0.66);
    c.textAlign = "start";
  } else if (kind === "phone") {
    c.fillStyle = dim;
    c.fillRect(pad, pad, aw - pad * 2, ah * 0.2);
    c.fillStyle = br;
    c.fillRect(pad, ah * 0.3, aw - pad * 2, ah * 0.12);
    c.fillStyle = dim;
    for (let i = 0; i < 3; i++) c.fillRect(pad, ah * (0.5 + i * 0.14), aw - pad * 2, ah * 0.08);
  } else if (kind === "kiosk") {
    c.fillStyle = br;
    c.fillRect(pad, pad, aw - pad * 2, ah * 0.16);
    c.fillStyle = dim;
    for (let i = 0; i < 4; i++) c.fillRect(pad, ah * (0.28 + i * 0.16), aw - pad * 2, ah * 0.11);
  }
}

// ---------- props ----------
export type PropKind =
  | "person" | "laptop" | "phone" | "kiosk" | "monitor" | "docs" | "vault" | "crate" | "card" | "chip"
  | "server" | "bot" | "building" | "muncher" | "ballpit" | "tray" | "gate" | "yacht" | "ledger" | "handset"
  | "tile" | "ball" | "pellets" | "check" | "void";

export type PropSpec = {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
  /** Which way the front faces: 0 = +y, 1 = +x. */
  rot?: 0 | 1;
  /** Variant for kinds with several looks. */
  v?: string;
  screen?: ScreenKind;
  /** Total height in world units (used for framing and label anchors). */
  h: number;
  label?: string;
  tip?: string;
  /** First beat at which this prop matters. */
  from?: number;
  /** Label chip offset in units of S. */
  lab?: [number, number];
  /** Initial state values. */
  init?: Record<string, number>;
};

const fwrt = (s: PropSpec) => FACE[s.rot ?? 0];
/** World point at local (r along right, f forward, z up) from the prop center. */
const at = (s: PropSpec, r: number, f: number, z: number): [number, number, number] => {
  const { fw, rt } = fwrt(s);
  return [s.x + rt[0] * r + fw[0] * f, s.y + rt[1] * r + fw[1] * f, z];
};
const dirv = (s: PropSpec, r: number, f: number, z: number): [number, number, number] => {
  const { fw, rt } = fwrt(s);
  return [rt[0] * r + fw[0] * f, rt[1] * r + fw[1] * f, z];
};
const sw = (s: PropSpec, w: number, d: number): [number, number] => (s.rot === 1 ? [d, w] : [w, d]);

/** A screen on a facing-aligned vertical (or tilted) panel. */
function panel(g: G, s: PropSpec, center: [number, number], z0: number, w: number, h: number, tiltF: number, kind: ScreenKind) {
  // Top-left corner: center - w/2 along right, top at z0 + h; panel tilts back by tiltF (forward offset at top is -tiltF).
  const O = at(s, center[0] - w / 2, center[1] - tiltF, z0 + h);
  const U = dirv(s, w, 0, 0);
  const V = dirv(s, 0, tiltF, -h);
  plane(g, O, U, V, (c, aw, ah) => screenArt(c, kind, aw, ah, g.st, g.t, g.lit));
}

type Drawer = (g: G, s: PropSpec) => void;

const drawers: Record<PropKind, Drawer> = {
  person(g, s) {
    shadow(g, s.x, s.y, 0.55, 0.55);
    cyl(g, s.x, s.y, 0, 0.42, 1.05, s.v === "alt" ? STEEL : CHAR);
    cyl(g, s.x, s.y, 0.72, 0.43, 0.14, BRASS);
    sphere(g, s.x, s.y, 1.05, 0.38, CREAM);
  },
  laptop(g, s) {
    shadow(g, s.x, s.y, 1.1, 0.8);
    const [bw, bd] = sw(s, 2.1, 1.5);
    box(g, s.x, s.y, 0, bw, bd, 0.12, CHAR);
    // keyboard deck dots
    plane(g, at(s, -0.85, 0.5, 0.125), dirv(s, 1.7, 0, 0), dirv(s, 0, -0.9, 0), (c, aw, ah) => {
      c.fillStyle = "rgba(230,187,114,0.35)";
      for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) c.fillRect(k * aw * 0.11 + 2, r * ah * 0.3 + 2, aw * 0.09, ah * 0.2);
    });
    // lid: back case then screen
    const O = at(s, -1.0, -0.62, 1.55);
    const lid = [at(s, -1.05, -0.62, 0.12), at(s, 1.05, -0.62, 0.12), at(s, 1.05, -0.85, 1.6), at(s, -1.05, -0.85, 1.6)].map((q) => g.proj(...q));
    poly(g, lid, css(tint(g, CHAR), 0.8, g.a), css(HI, 1, 0.45 * g.a));
    void O;
    panel(g, s, [0, -0.64], 0.2, 1.9, 1.3, 0.2, s.screen || "chat");
  },
  phone(g, s) {
    shadow(g, s.x, s.y, 0.5, 0.35);
    const [bw, bd] = sw(s, 0.8, 0.18);
    box(g, s.x, s.y, 0, bw, bd, 1.45, CHAR);
    panel(g, s, [0, 0.1], 0.1, 0.66, 1.25, 0, s.screen || "phone");
  },
  kiosk(g, s) {
    shadow(g, s.x, s.y, 0.9, 0.7);
    const [bw, bd] = sw(s, 1.3, 1.0);
    box(g, s.x, s.y, 0, bw, bd, 0.25, DARK);
    const [cw, cd] = sw(s, 0.95, 0.7);
    box(g, s.x, s.y, 0.25, cw, cd, 2.1, CHAR);
    panel(g, s, [0, 0.36], 1.1, 0.86, 0.95, 0.15, s.screen || "kiosk");
    const [tw, td] = sw(s, 1.2, 0.5);
    box(g, s.x, s.y, 2.35, tw, td, 0.12, BRASS);
  },
  monitor(g, s) {
    shadow(g, s.x, s.y, 1.1, 0.5);
    const [bw, bd] = sw(s, 0.9, 0.5);
    box(g, s.x, s.y, 0, bw, bd, 0.14, DARK);
    const [pw, pd] = sw(s, 0.2, 0.2);
    box(g, s.x, s.y, 0.14, pw, pd, 0.5, STEEL);
    const [mw, md] = sw(s, 2.5, 0.16);
    box(g, s.x, s.y, 0.64, mw, md, 1.55, CHAR);
    panel(g, s, [0, 0.09], 0.72, 2.3, 1.38, 0, s.screen || "bars");
  },
  docs(g, s) {
    shadow(g, s.x, s.y, 0.9, 0.7);
    const n = Math.round(s.v === "few" ? 2 : 4);
    for (let i = 0; i < n; i++) {
      const o = (i % 2 ? 0.12 : -0.1) * (1 - 0.1 * i);
      const [bw, bd] = sw(s, 1.35, 1.0);
      box(g, s.x + o, s.y + o * 0.6, i * 0.14, bw, bd, 0.12, CREAM, false);
    }
    plane(g, at(s, -0.5, -0.3, n * 0.14 + 0.01), dirv(s, 1.0, 0, 0), dirv(s, 0, 0.6, 0), (c, aw, ah) => {
      c.fillStyle = "rgba(60,50,30,0.55)";
      for (let i = 0; i < 4; i++) c.fillRect(0, i * ah * 0.26, aw * (1 - (i % 2) * 0.25), ah * 0.12);
    });
  },
  vault(g, s) {
    shadow(g, s.x, s.y, 1.5, 1.4);
    const door = g.st.door ?? 0;
    const [bw, bd] = sw(s, 2.5, 2.3);
    box(g, s.x, s.y, 0, bw, bd, 2.4, CHAR);
    // front face frame and interior
    const front = (r: number, z: number): [number, number, number] => at(s, r, 1.16, z);
    const rect = (r0: number, r1: number, z0: number, z1: number) => [front(r0, z0), front(r1, z0), front(r1, z1), front(r0, z1)].map((q) => g.proj(...q));
    poly(g, rect(-0.95, 0.95, 0.3, 2.1), css(DARK, 0.7, g.a), css(HI, 1, 0.5 * g.a), 1.2);
    // door swings open around its left hinge
    const ang = door * 1.25;
    const hinge = -0.95;
    const dw = 1.9;
    const dc = Math.cos(ang), ds = Math.sin(ang);
    const farR = hinge + dw * dc;
    const out = dw * ds;
    const pts = [
      at(s, hinge, 1.16, 0.3), at(s, farR, 1.16 + out, 0.3), at(s, farR, 1.16 + out, 2.1), at(s, hinge, 1.16, 2.1),
    ].map((q) => g.proj(...q));
    poly(g, pts, css(tint(g, STEEL), 0.9, g.a), css(HI, 1, 0.55 * g.a), 1.2);
    if (door < 0.5) {
      const dial = g.proj(...at(s, 0.55, 1.2, 1.2));
      g.ctx.strokeStyle = css(HI, 1, 0.9 * g.a);
      g.ctx.lineWidth = 2;
      g.ctx.beginPath();
      g.ctx.arc(dial.x, dial.y, g.S * 0.26, 0, Math.PI * 2);
      g.ctx.stroke();
      g.ctx.fillStyle = css(BRASS, 1, g.a);
      g.ctx.beginPath();
      g.ctx.arc(dial.x, dial.y, g.S * 0.1, 0, Math.PI * 2);
      g.ctx.fill();
    } else {
      // inner glow when open
      const glow = g.proj(...at(s, 0, 1.0, 1.2));
      const grd = g.ctx.createRadialGradient(glow.x, glow.y, 2, glow.x, glow.y, g.S * 1.1);
      grd.addColorStop(0, `rgba(231,222,206,${0.45 * g.a * door})`);
      grd.addColorStop(1, "rgba(231,222,206,0)");
      g.ctx.fillStyle = grd;
      g.ctx.fillRect(glow.x - g.S * 1.2, glow.y - g.S * 1.2, g.S * 2.4, g.S * 2.4);
    }
    box(g, s.x, s.y, 2.4, bw * 0.9, bd * 0.9, 0.12, BRASS, false);
  },
  crate(g, s) {
    shadow(g, s.x, s.y, 1.0, 0.9);
    const pack = g.st.pack ?? 1;
    const [bw, bd] = sw(s, 1.7, 1.5);
    const locked = s.v === "locked";
    box(g, s.x, s.y, 0, bw, bd, 0.95, locked ? DARK : CHAR);
    const lid = 0.35 + (1 - pack) * 0.9;
    box(g, s.x, s.y, 0.95 + (1 - pack) * 0.55, bw * 1.04, bd * 1.04, 0.14, locked ? STEEL : BRASS, true);
    void lid;
    plane(g, at(s, -0.45, -0.45, 1.1 + (1 - pack) * 0.55), dirv(s, 0.9, 0, 0), dirv(s, 0, 0.9, 0), (c, aw, ah) => {
      c.strokeStyle = "rgba(20,15,5,0.85)";
      c.lineWidth = aw * 0.09;
      c.lineCap = "round";
      c.lineJoin = "round";
      if (locked) {
        c.fillStyle = "rgba(20,15,5,0.85)";
        c.fillRect(aw * 0.22, ah * 0.42, aw * 0.56, ah * 0.44);
        c.beginPath();
        c.arc(aw * 0.5, ah * 0.42, aw * 0.18, Math.PI, 0);
        c.stroke();
        return;
      }
      c.beginPath();
      c.moveTo(aw * 0.5, ah * 0.85);
      c.lineTo(aw * 0.5, ah * 0.15);
      c.moveTo(aw * 0.22, ah * 0.42);
      c.lineTo(aw * 0.5, ah * 0.12);
      c.lineTo(aw * 0.78, ah * 0.42);
      c.stroke();
    });
  },
  card(g, s) {
    const lift = (g.st.lift ?? 0) * 0.5;
    shadow(g, s.x, s.y, 0.9, 0.65, 0.8);
    const [bw, bd] = sw(s, 1.7, 1.15);
    box(g, s.x, s.y, 0.04 + lift, bw, bd, 0.09, s.v === "brass" ? BRASS : CREAM);
    plane(g, at(s, -0.7, -0.4, 0.14 + lift), dirv(s, 1.4, 0, 0), dirv(s, 0, 0.8, 0), (c, aw, ah) => {
      const ink = s.v === "brass" ? "rgba(30,20,5,0.8)" : "rgba(60,50,30,0.7)";
      if (s.v === "link" || s.v === "share") {
        c.strokeStyle = ink;
        c.lineWidth = ah * 0.09;
        c.beginPath();
        c.roundRect(aw * 0.1, ah * 0.34, aw * 0.42, ah * 0.32, ah * 0.16);
        c.roundRect(aw * 0.4, ah * 0.34, aw * 0.42, ah * 0.32, ah * 0.16);
        c.stroke();
        if ((g.st.revoked ?? 0) > 0.3) {
          c.strokeStyle = "rgba(190,40,20,0.95)";
          c.lineWidth = ah * 0.12;
          c.beginPath();
          c.moveTo(aw * 0.05, ah * 0.95);
          c.lineTo(aw * 0.95, ah * 0.05);
          c.stroke();
        }
      } else if (s.v === "ticket") {
        c.fillStyle = ink;
        c.font = `${ah * 0.55}px ui-monospace, monospace`;
        c.fillText("OK", aw * 0.25, ah * 0.7);
      } else {
        c.fillStyle = ink;
        for (let i = 0; i < 4; i++) c.fillRect(aw * 0.08, ah * (0.12 + i * 0.22), aw * (0.84 - (i % 2) * 0.28), ah * 0.1);
      }
    });
  },
  chip(g, s) {
    shadow(g, s.x, s.y, 1.1, 1.1);
    box(g, s.x, s.y, 0, 1.9, 1.9, 0.3, CHAR);
    for (let i = -2; i <= 2; i++) {
      box(g, s.x + i * 0.34, s.y + 1.05, 0.05, 0.14, 0.22, 0.1, STEEL, false);
      box(g, s.x + 1.05, s.y + i * 0.34, 0.05, 0.22, 0.14, 0.1, STEEL, false);
    }
    plane(g, [s.x - 0.65, s.y - 0.65, 0.31], [1.3, 0, 0], [0, 1.3, 0], (c, aw, ah) => screenArt(c, "ai", aw, ah, g.st, g.t, g.lit));
  },
  server(g, s) {
    shadow(g, s.x, s.y, 1.1, 0.9);
    const [bw, bd] = sw(s, 1.7, 1.3);
    box(g, s.x, s.y, 0, bw, bd, 2.2, CHAR);
    plane(g, at(s, -0.75, 0.66, 2.0), dirv(s, 1.5, 0, 0), dirv(s, 0, 0, -1.7), (c, aw, ah) => {
      for (let i = 0; i < 5; i++) {
        c.fillStyle = "#14120e";
        c.fillRect(0, i * ah * 0.2 + 3, aw, ah * 0.16);
        const on = (Math.floor(g.t / 18) + i) % 3 !== 0 || g.reduced;
        c.fillStyle = on ? `rgba(231,222,206,${0.5 + 0.5 * g.lit})` : "rgba(230,187,114,0.25)";
        c.beginPath();
        c.arc(aw * 0.86, i * ah * 0.2 + ah * 0.11, ah * 0.045, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(230,187,114,0.35)";
        c.fillRect(aw * 0.08, i * ah * 0.2 + ah * 0.09, aw * 0.4, ah * 0.04);
      }
    });
  },
  bot(g, s) {
    shadow(g, s.x, s.y, 0.7, 0.6);
    const [bw, bd] = sw(s, 0.9, 0.7);
    box(g, s.x, s.y, 0, bw, bd, 0.75, CHAR);
    const [hw, hd] = sw(s, 0.75, 0.6);
    box(g, s.x, s.y, 0.78 + 0.04 * Math.sin(g.t / 14), hw, hd, 0.5, STEEL);
    plane(g, at(s, -0.28, 0.31, 1.18 + 0.04 * Math.sin(g.t / 14)), dirv(s, 0.56, 0, 0), dirv(s, 0, 0, -0.3), (c, aw, ah) => {
      c.fillStyle = "#12100c";
      c.fillRect(0, 0, aw, ah);
      c.fillStyle = "rgba(231,222,206,1)";
      c.fillRect(aw * 0.18, ah * 0.3, aw * 0.2, ah * 0.4);
      c.fillRect(aw * 0.62, ah * 0.3, aw * 0.2, ah * 0.4);
    });
    cyl(g, s.x, s.y, 1.28, 0.04, 0.3, BRASS);
    sphere(g, s.x, s.y, 1.58, 0.08, HI);
  },
  building(g, s) {
    const gr = g.st.grow ?? 1;
    const ea = g.st.eaten ?? 0;
    if (ea > 0.97) return;
    const h = s.h * (0.15 + 0.85 * gr) * (1 - ea * 0.85);
    const g2: G = { ...g, a: g.a * (1 - ea * 0.5) };
    shadow(g2, s.x, s.y, 0.9 * (1 - ea * 0.5), 0.9 * (1 - ea * 0.5));
    const k = 1 - ea * 0.35;
    const [bw, bd] = sw(s, 1.5 * k, 1.5 * k);
    box(g2, s.x, s.y, -ea * 0.3, bw, bd, h, s.v === "alt" ? STEEL : CHAR);
    for (const face of [0, 1] as const) {
      const rt: [number, number] = face === 0 ? [1, 0] : [0, -1];
      const fw: [number, number] = face === 0 ? [0, 1] : [1, 0];
      const O: [number, number, number] = [s.x - rt[0] * 0.65 * k + fw[0] * 0.76 * k, s.y - rt[1] * 0.65 * k + fw[1] * 0.76 * k, h - 0.2 - ea * 0.3];
      if (h < 0.7) continue;
      plane(g2, O, [rt[0] * 1.3 * k, rt[1] * 1.3 * k, 0], [0, 0, -(h - 0.4)], (c, aw, ah) => {
        const rows = Math.max(2, Math.round(h / 0.5));
        for (let r = 0; r < rows; r++)
          for (let q = 0; q < 3; q++) {
            c.fillStyle = (r * 3 + q + (face ? 2 : 0)) % 4 === 0 ? "rgba(231,222,206,0.95)" : "rgba(230,187,114,0.22)";
            c.fillRect(q * aw * 0.34 + aw * 0.04, r * (ah / rows) + 2, aw * 0.24, ah / rows - 5);
          }
      });
    }
  },
  void(g, s) {
    const spin = g.reduced ? 0 : g.t / 30;
    const rad = 1.25;
    const pts = Array.from({ length: 28 }, (_, k) => g.proj(s.x + Math.cos((k / 28) * Math.PI * 2) * rad, s.y + Math.sin((k / 28) * Math.PI * 2) * rad, 0.04));
    const c = g.ctx;
    c.save();
    c.shadowColor = "rgba(230,187,114,0.9)";
    c.shadowBlur = 24 * (0.5 + g.lit);
    poly(g, pts, "rgba(4,3,2,0.96)", css(HI, 1, 0.9 * g.a), 2);
    c.restore();
    for (let r = 0; r < 3; r++) {
      const rr = rad * (0.78 - r * 0.22);
      const ring = Array.from({ length: 24 }, (_, k) => {
        const a = (k / 24) * Math.PI * 2 + spin * (r % 2 ? -1 : 1) + r;
        return g.proj(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr, 0.05);
      });
      c.strokeStyle = css(BRASS, 1, (0.5 - r * 0.12) * g.a);
      c.lineWidth = 1.4;
      c.beginPath();
      ring.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
      c.stroke();
    }
  },
  muncher(g, s) {
    shadow(g, s.x, s.y, 0.7, 0.7);
    const q = sphere(g, s.x, s.y, 0.1 + 0.08 * Math.sin(g.t / 7), 0.7, BRASS);
    // mouth wedge
    const open = 0.25 + 0.2 * Math.abs(Math.sin(g.t / 6));
    g.ctx.fillStyle = css(DARK, 1, g.a);
    g.ctx.beginPath();
    g.ctx.moveTo(q.x, q.y);
    g.ctx.arc(q.x, q.y, g.S * 0.7, -open - 0.5, open - 0.5);
    g.ctx.closePath();
    g.ctx.fill();
    g.ctx.fillStyle = css(DARK, 1, g.a);
    g.ctx.beginPath();
    g.ctx.arc(q.x + g.S * 0.12, q.y - g.S * 0.36, g.S * 0.09, 0, Math.PI * 2);
    g.ctx.fill();
  },
  pellets(g, s) {
    for (let i = 0; i < 5; i++) sphere(g, s.x + (i - 2) * 0.55, s.y - (i - 2) * 0.55, 0.05, 0.13, HI);
  },
  ballpit(g, s) {
    shadow(g, s.x, s.y, 1.5, 1.2);
    box(g, s.x, s.y, 0, 2.6, 2.1, 0.5, CHAR);
    const cols: RGB[] = [BRASS, HI, CREAM, STEEL, BRASS, HI, CREAM];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const bounce = Math.abs(Math.sin(g.t / 16 + i)) * 0.18 * (g.reduced ? 0 : 1);
      sphere(g, s.x + Math.cos(a) * 0.75, s.y + Math.sin(a) * 0.55, 0.5 + bounce, 0.38, cols[i]);
    }
  },
  tray(g, s) {
    shadow(g, s.x, s.y, 1.2, 1.0);
    const [bw, bd] = sw(s, 2.2, 1.7);
    box(g, s.x, s.y, 0, bw, bd, 0.22, CHAR);
    const n = Math.round(Math.max(0, Math.min(4, g.st.count ?? 0)));
    for (let i = 0; i < n; i++) box(g, s.x, s.y, 0.22 + i * 0.12, ...(sw(s, 1.7, 1.2) as [number, number]), 0.1, i === n - 1 && (g.st.hot ?? 0) > 0.5 ? HI : CREAM, false);
  },
  gate(g, s) {
    shadow(g, s.x, s.y, 1.5, 0.9);
    const open = g.st.open ?? 0;
    const [pw, pd] = sw(s, 0.5, 0.5);
    const off = 1.2;
    const o: [number, number] = s.rot === 1 ? [0, off] : [off, 0];
    box(g, s.x - o[0], s.y - o[1], 0, pw, pd, 2.5, CHAR);
    box(g, s.x + o[0], s.y + o[1], 0, pw, pd, 2.5, CHAR);
    const [lw, ld] = sw(s, 3.0, 0.6);
    box(g, s.x, s.y, 2.5, lw, ld, 0.4, BRASS);
    // keyhole door between pillars
    const O = at(s, -0.9, 0.0, 2.2);
    plane(g, O, dirv(s, 1.8, 0, 0), dirv(s, 0, 0, -2.0), (c, aw, ah) => {
      c.fillStyle = open > 0.5 ? "rgba(231,222,206,0.18)" : "rgba(30,26,18,0.95)";
      c.fillRect(0, 0, aw, ah);
      c.strokeStyle = "rgba(231,222,206,0.8)";
      c.lineWidth = aw * 0.03;
      c.strokeRect(aw * 0.04, ah * 0.04, aw * 0.92, ah * 0.92);
      c.fillStyle = "rgba(231,222,206,0.95)";
      c.beginPath();
      c.arc(aw * 0.5, ah * 0.46, aw * 0.1, 0, Math.PI * 2);
      c.fill();
      c.fillRect(aw * 0.47, ah * 0.46, aw * 0.06, ah * 0.2);
    });
  },
  yacht(g, s) {
    shadow(g, s.x, s.y, 1.6, 0.8);
    box(g, s.x, s.y, 0, 3.0, 1.2, 0.1, CREAM, false);
    // hull: stretched box with a tapered bow
    const hull = [
      at(s, -1.3, -0.45, 0.15), at(s, 1.0, -0.45, 0.15), at(s, 1.5, 0.0, 0.55), at(s, 1.0, 0.45, 0.15),
    ];
    const hl = (z: number) => [at(s, -1.3, -0.45, z), at(s, 1.0, -0.45, z), at(s, 1.5, 0, z), at(s, 1.0, 0.45, z), at(s, -1.3, 0.45, z)].map((q) => g.proj(...q));
    void hull;
    const top = hl(0.55);
    const bot = hl(0.15);
    for (let i = 0; i < top.length; i++) {
      const j = (i + 1) % top.length;
      poly(g, [bot[i], bot[j], top[j], top[i]], css(tint(g, CREAM), 0.55 + 0.1 * i, g.a));
    }
    poly(g, top, css(tint(g, CREAM), 1, g.a), css(HI, 1, 0.5 * g.a));
    box(g, s.x - 0.3, s.y, 0.55, ...(sw(s, 1.2, 0.7) as [number, number]), 0.45, CHAR);
    box(g, s.x + 0.2, s.y, 1.0, ...(sw(s, 0.5, 0.5) as [number, number]), 0.3, BRASS, false);
    cyl(g, s.x + 0.6, s.y, 0.55, 0.05, 1.3, STEEL);
  },
  ledger(g, s) {
    shadow(g, s.x, s.y, 1.1, 0.9);
    const [bw, bd] = sw(s, 1.9, 1.4);
    box(g, s.x, s.y, 0, bw, bd, 0.22, CHAR);
    plane(g, at(s, -0.8, -0.55, 0.23), dirv(s, 1.6, 0, 0), dirv(s, 0, 1.1, 0), (c, aw, ah) => {
      c.fillStyle = "#0d0c0a";
      c.fillRect(0, 0, aw, ah);
      const n = Math.round((g.st.entries ?? 3));
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i < n ? (i === n - 1 && g.lit > 0.2 ? "rgba(231,222,206,1)" : "rgba(230,187,114,0.75)") : "rgba(230,187,114,0.15)";
        c.fillRect(aw * 0.08, ah * (0.08 + i * 0.15), aw * (0.84 - (i % 3) * 0.2), ah * 0.08);
      }
    });
  },
  handset(g, s) {
    shadow(g, s.x, s.y, 0.9, 0.6);
    box(g, s.x, s.y, 0, 1.5, 1.1, 0.3, CHAR);
    // handset arch
    const pts = [-0.62, -0.3, 0.3, 0.62];
    box(g, s.x - 0.55, s.y, 0.3, 0.45, 0.4, 0.4, DARK);
    box(g, s.x + 0.55, s.y, 0.3, 0.45, 0.4, 0.4, DARK);
    box(g, s.x, s.y, 0.62, 1.5, 0.38, 0.22, BRASS);
    void pts;
    // sound rings
    const ring = g.st.ring ?? 0;
    if (ring > 0.1 || g.lit > 0.3) {
      for (let i = 0; i < 3; i++) {
        const ph = g.reduced ? 0.3 + i * 0.25 : ((g.t / 55 + i / 3) % 1);
        const r = 0.8 + ph * 2.2;
        const pts2: Pt[] = Array.from({ length: 26 }, (_, k) => g.proj(s.x + Math.cos((k / 26) * Math.PI * 2) * r, s.y + Math.sin((k / 26) * Math.PI * 2) * r, 0.7));
        g.ctx.strokeStyle = css(HI, 1, (1 - ph) * 0.8 * g.a);
        g.ctx.lineWidth = 2;
        g.ctx.beginPath();
        pts2.forEach((q, k) => (k ? g.ctx.lineTo(q.x, q.y) : g.ctx.moveTo(q.x, q.y)));
        g.ctx.closePath();
        g.ctx.stroke();
      }
    }
  },
  tile(g, s) {
    const [bw, bd] = sw(s, 2.4, 2.4);
    box(g, s.x, s.y, 0, bw, bd, 0.28, s.v === "prod" ? BRASS : CHAR);
    plane(g, [s.x - 1.0, s.y - 1.0, 0.29], [2.0, 0, 0], [0, 2.0, 0], (c, aw, ah) => {
      c.fillStyle = s.v === "prod" ? "rgba(30,20,5,0.9)" : "rgba(231,222,206,0.9)";
      c.font = `${ah * 0.3}px ui-monospace, monospace`;
      c.textAlign = "center";
      c.fillText((s.label || "").toUpperCase(), aw / 2, ah * 0.6);
    });
  },
  ball(g, s) {
    shadow(g, s.x, s.y, 0.6, 0.6);
    sphere(g, s.x, s.y, 0, 0.5, BRASS);
  },
  check(g, s) {
    const z = 0.1 + 0.1 * Math.sin(g.t / 12);
    const q = g.proj(s.x, s.y, 1.2 + z);
    const R = g.S * 0.42;
    g.ctx.fillStyle = css(BRASS, 1, g.a);
    g.ctx.shadowColor = "rgba(231,222,206,0.9)";
    g.ctx.shadowBlur = 16 * (0.4 + g.lit);
    g.ctx.beginPath();
    g.ctx.arc(q.x, q.y, R, 0, Math.PI * 2);
    g.ctx.fill();
    g.ctx.shadowBlur = 0;
    g.ctx.strokeStyle = "rgba(25,18,6,0.95)";
    g.ctx.lineWidth = R * 0.24;
    g.ctx.lineCap = "round";
    g.ctx.beginPath();
    g.ctx.moveTo(q.x - R * 0.42, q.y);
    g.ctx.lineTo(q.x - R * 0.1, q.y + R * 0.32);
    g.ctx.lineTo(q.x + R * 0.46, q.y - R * 0.34);
    g.ctx.stroke();
  },
};

export function drawProp(g: G, s: PropSpec) {
  drawers[s.kind](g, s);
}

/** A small flying token (file, card, packet, wave) at a world position. */
export function token(g: G, kind: string, x: number, y: number, z: number, t: number) {
  const c = g.ctx;
  const q = g.proj(x, y, z);
  if (kind === "file" || kind === "card") {
    const tone = kind === "card" ? BRASS : CREAM;
    const tg: G = { ...g, lit: 0.6, a: g.a };
    box(tg, x, y, z, 0.7, 0.5, 0.06, tone, true);
  } else if (kind === "ask" || kind === "answer") {
    const w = g.S * 0.9, h = g.S * 0.62;
    c.save();
    c.shadowColor = "rgba(231,222,206,0.8)";
    c.shadowBlur = 12;
    c.fillStyle = kind === "ask" ? css(CREAM, 1, 0.97 * g.a) : css(BRASS, 1, 0.97 * g.a);
    c.beginPath();
    c.roundRect(q.x - w / 2, q.y - h, w, h, h * 0.3);
    c.fill();
    c.beginPath();
    c.moveTo(q.x - w * 0.12, q.y);
    c.lineTo(q.x + w * 0.06, q.y);
    c.lineTo(q.x - w * 0.02, q.y + h * 0.28);
    c.closePath();
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "rgba(30,22,8,0.85)";
    if (kind === "ask") {
      c.font = `bold ${h * 0.7}px ui-monospace, monospace`;
      c.textAlign = "center";
      c.fillText("?", q.x, q.y - h * 0.22);
      c.textAlign = "start";
    } else {
      for (let i = 0; i < 3; i++) c.fillRect(q.x - w * 0.34, q.y - h * 0.8 + i * h * 0.24, w * (0.68 - i * 0.14), h * 0.1);
    }
    c.restore();
  } else if (kind === "wave") {
    for (let i = 0; i < 5; i++) {
      const hh = (0.2 + 0.8 * Math.abs(Math.sin(t / 5 + i * 1.3))) * g.S * 0.5;
      c.fillStyle = css(HI, 1, g.a);
      c.fillRect(q.x + (i - 2) * g.S * 0.13 - g.S * 0.04, q.y - hh / 2, g.S * 0.08, hh);
    }
  } else {
    c.save();
    c.shadowColor = "rgba(231,222,206,1)";
    c.shadowBlur = 14;
    c.fillStyle = css(HI, 1, g.a);
    c.beginPath();
    c.arc(q.x, q.y, g.S * 0.13, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}
