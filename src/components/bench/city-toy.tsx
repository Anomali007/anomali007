"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const COLS = 13;
const ROWS = 8;
type Block = { x: number; y: number; size: number; height: number; tone: number; gone: number; falling: boolean };

/** Same city every time: a small seeded generator instead of Math.random. */
function buildCity(): Block[] {
  let seed = 730;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const blocks: Block[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const roll = next();
      const size = 0.42 + next() * 0.36;
      const centre = 1 - Math.hypot(col - 8.5, (row - 3) * 1.4) / 9;
      const height = 0.25 + Math.max(0, centre) * (0.5 + next() * 2.1);
      if (roll < 0.1 || (col < 2 && row > 5)) continue; // parks, and room to start
      blocks.push({ x: col + 0.5, y: row + 0.5, size, height, tone: Math.floor(next() * 9), gone: 0, falling: false });
    }
  }
  return blocks;
}

const START = { x: 1, y: 7, r: 0.62 };
const TOTAL = buildCity().length;

export function CityToy() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stick = useRef<HTMLButtonElement>(null);
  const world = useRef({ blocks: buildCity(), ...START, vx: 0, vy: 0, goal: null as null | { x: number; y: number }, raf: 0, then: 0 });
  const [eaten, setEaten] = useState(0);

  const draw = useCallback(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const w = world.current;
    const u = el.width / COLS;
    const top = el.height - ROWS * u; // sky room for the tall blocks in the back row
    ctx.fillStyle = "#cfe0d2";
    ctx.fillRect(0, 0, el.width, el.height);
    ctx.strokeStyle = "#e3eee4";
    ctx.lineWidth = u * 0.13;
    ctx.beginPath();
    for (let c = 1; c < COLS; c++) { ctx.moveTo(c * u, 0); ctx.lineTo(c * u, el.height); }
    for (let r = 0; r < ROWS; r++) { ctx.moveTo(0, top + r * u); ctx.lineTo(el.width, top + r * u); }
    ctx.stroke();
    ctx.fillStyle = "#090806";
    ctx.strokeStyle = "#e6bb72";
    ctx.lineWidth = u * 0.07;
    ctx.beginPath();
    ctx.ellipse(w.x * u, top + w.y * u, w.r * u, w.r * u * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const b of w.blocks) {
      if (b.gone >= 1) continue;
      const k = 1 - b.gone;
      const s = b.size * u * (0.35 + 0.65 * k);
      const h = b.height * u * k;
      const x = b.x * u - s / 2;
      const y = top + b.y * u + s / 2;
      const side = s * 0.22;
      ctx.globalAlpha = Math.min(1, k * 2);
      ctx.fillStyle = "#9db3a3"; // side
      ctx.beginPath();
      ctx.moveTo(x + s, y); ctx.lineTo(x + s + side, y - side); ctx.lineTo(x + s + side, y - side - h - s * 0.5); ctx.lineTo(x + s, y - h);
      ctx.fill();
      ctx.fillStyle = b.tone === 0 ? "#d9a552" : b.tone === 1 ? "#3b8558" : "#f3f7f2"; // front
      ctx.fillRect(x, y - h, s, h);
      ctx.fillStyle = b.tone === 0 ? "#f0cd8d" : b.tone === 1 ? "#5ba377" : "#ffffff"; // roof
      ctx.beginPath();
      ctx.moveTo(x, y - h); ctx.lineTo(x + side, y - h - s * 0.5); ctx.lineTo(x + s + side, y - h - s * 0.5); ctx.lineTo(x + s, y - h);
      ctx.fill();
      if (b.tone > 1 && h > u * 0.5) {
        ctx.fillStyle = "#b9ccbd"; // windows
        for (let wy = y - h + s * 0.2; wy < y - s * 0.2; wy += s * 0.34) ctx.fillRect(x + s * 0.18, wy, s * 0.64, s * 0.1);
      }
      ctx.globalAlpha = 1;
    }
  }, []);

  // Runs only while something is moving, then stops itself.
  const run = useCallback(() => {
    const w = world.current;
    if (w.raf) return;
    w.then = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - w.then) / 1000);
      w.then = now;
      let { vx, vy } = w;
      if (w.goal && !vx && !vy) {
        const dx = w.goal.x - w.x;
        const dy = w.goal.y - w.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.08) w.goal = null;
        else { vx = dx / d; vy = dy / d; }
      }
      w.x = Math.min(COLS - 0.3, Math.max(0.3, w.x + vx * 4.6 * dt));
      w.y = Math.min(ROWS - 0.3, Math.max(0.3, w.y + vy * 4.6 * dt));
      let busy = Boolean(vx || vy || w.goal);
      let swallowed = 0;
      for (const b of w.blocks) {
        if (!b.falling && b.size * 0.62 < w.r && Math.hypot(b.x - w.x, (b.y - w.y) / 0.82) < w.r * 0.85) {
          b.falling = true;
          w.r = Math.min(2.1, w.r + 0.02);
        }
        if (b.falling && b.gone < 1) { b.gone = Math.min(1, b.gone + dt * 3.4); busy = true; }
        if (b.falling) swallowed++;
      }
      setEaten(swallowed);
      draw();
      w.raf = busy ? requestAnimationFrame(step) : 0;
    };
    w.raf = requestAnimationFrame(step);
  }, [draw]);

  useEffect(() => {
    const el = canvas.current;
    const w = world.current;
    if (!el) return;
    const size = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      draw();
    });
    size.observe(el);
    return () => {
      size.disconnect();
      cancelAnimationFrame(w.raf);
      w.raf = 0;
    };
  }, [draw]);

  const push = (x: number, y: number) => {
    const length = Math.hypot(x, y);
    const k = length > 1 ? 1 / length : 1;
    world.current.vx = x * k;
    world.current.vy = y * k;
    if (length) world.current.goal = null;
    stick.current?.style.setProperty("--x", String(x * k));
    stick.current?.style.setProperty("--y", String(y * k));
    run();
  };
  const drag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    push((event.clientX - box.left - box.width / 2) / (box.width / 3), (event.clientY - box.top - box.height / 2) / (box.height / 3));
  };
  const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const reset = () => {
    Object.assign(world.current, { blocks: buildCity(), ...START, vx: 0, vy: 0, goal: null });
    setEaten(0);
    draw();
  };

  return (
    <div className="panel city-toy">
      <canvas
        ref={canvas}
        role="img"
        aria-label="A small model city with a round void in one corner. Steer the void with the joystick."
        onPointerDown={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const u = box.width / COLS;
          world.current.goal = { x: (event.clientX - box.left) / u, y: (event.clientY - box.top - (box.height - ROWS * u)) / u };
          run();
        }}
      />
      <div className="city-controls">
        <button
          ref={stick}
          type="button"
          className="joystick"
          aria-label="Joystick. Drag it, or use the arrow keys."
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
          onPointerMove={drag}
          onPointerUp={() => push(0, 0)}
          onPointerCancel={() => push(0, 0)}
          onKeyDown={(event) => { const v = arrows[event.key]; if (v) { event.preventDefault(); push(...v); } }}
          onKeyUp={(event) => { if (arrows[event.key]) push(0, 0); }}
          onBlur={() => push(0, 0)}
        >
          <i />
        </button>
        <p>{eaten === TOTAL ? "That was the whole city." : `${eaten} of ${TOTAL} buildings swallowed`}</p>
        <button type="button" className="ask" onClick={reset}>Put the city back</button>
      </div>
    </div>
  );
}
