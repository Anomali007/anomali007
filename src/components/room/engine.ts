/**
 * The room at the top of the page. One picture of it at night, one of the same room in the morning, and a depth map:
 * the shader leans the camera, raises the blinds between the two, and lets the pointer carry a lamp. Without WebGL the
 * two pictures simply cross-fade.
 */
const VERTEX = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D night,day,depth;
uniform vec4 fit,lamp;uniform vec2 tilt,crop;uniform float lift,t,dim;
float dep(vec2 q){return texture2D(depth,vec2((q.x-crop.x)/crop.y,q.y)).r;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* turns a small patch about a pivot: the yacht rocks, the joystick leans */
vec2 sway(vec2 q,vec2 mid,vec2 r,vec2 pivot,float a){
  vec2 e=(q-mid)/r;float k=1.-smoothstep(.55,1.,length(e));if(k<=0.)return q;
  vec2 d=(q-pivot)*vec2(1.778,1.);float s=sin(a*k),c=cos(a*k);d=vec2(c*d.x-s*d.y,s*d.x+c*d.y);return pivot+d/vec2(1.778,1.);}
float pane(vec2 q,float l,float r){return smoothstep(l-.0008,l+.0008,q.x)*(1.-smoothstep(r-.0008,r+.0008,q.x));}
void main(){
  vec2 u=v*fit.zw+fit.xy,q=u;float lo=0.,hi=1.;
  for(int i=0;i<20;i++){float h=1.-float(i)/20.;q=u+tilt*(h-.45);if(dep(q)>=h){lo=h;break;}hi=h;}
  for(int i=0;i<3;i++){float m=(lo+hi)*.5;vec2 z=u+tilt*(m-.45);if(dep(z)>=m){lo=m;q=z;}else hi=m;}
  float z=dep(q);
  vec2 w=sway(q,vec2(.524,.580),vec2(.072,.080),vec2(.524,.617),sin(t*.9)*.020);
  w=sway(w,vec2(.8158,.655),vec2(.022,.062),vec2(.8158,.700),sin(t*1.3)*.085+sin(t*.53)*.05);
  vec2 s=clamp(vec2((w.x-crop.x)/crop.y,w.y),vec2(.001),vec2(.999));
  vec3 n=texture2D(night,s).rgb,d=texture2D(day,s).rgb;
  float hot=smoothstep(.12,.5,n.r-n.b)*smoothstep(.45,.9,n.r);
  n*=1.+hot*(.10*sin(t*1.1+q.x*31.)+.07*sin(t*.63-q.y*17.));
  /* the beam in the gate case */
  float beam=smoothstep(.012,.0,abs(q.y-.648))*smoothstep(.648,.656,q.x)*(1.-smoothstep(.700,.712,q.x));
  n+=beam*vec3(1.,.62,.2)*.5*max(0.,sin(t*2.1-(q.x-.65)*70.));
  /* morning comes in from the windows and reaches the front of the room last */
  float k=smoothstep(0.,1.,clamp(lift*1.45-z*.45,0.,1.));
  vec3 c=mix(n,d,k);
  /* the lamp in your hand shows the room its own colours */
  float far=length((q-lamp.xy)*vec2(1.778,1.));
  float glass=(pane(q,.3935,.5470)+pane(q,.5835,.7390)+pane(q,.7765,.9235))*smoothstep(.083,.085,q.y)*(1.-smoothstep(.642,.646,q.y))*(1.-smoothstep(.098,.125,z));
  vec3 own=mix(d,vec3(.20,.185,.165),glass);
  c+=own*vec3(1.,.80,.54)*lamp.z*exp(-far*far*lamp.w)*(1.-k)*(.55+.6*z);
  /* the blinds */
  float edge=mix(.645,.080,lift);
  float cloth=1.-smoothstep(edge-.0012,edge+.0012,q.y);
  vec3 linen=n+vec3(.40,.33,.22)*(.10+.90*smoothstep(0.,.5,lift))*step(.004,lift)*(.75+.25*q.y);
  linen+=vec3(.20,.17,.12)*lamp.z*exp(-far*far*lamp.w)*.5;
  float bar=smoothstep(.0085,.0065,abs(q.y-edge+.006));
  vec3 brass=mix(vec3(.30,.20,.08),vec3(.98,.82,.52),smoothstep(-.007,.004,edge-.006-q.y+.003))*(.35+.65*max(lift,.12));
  vec3 view=mix(d*(.86+.14*lift),linen,cloth);
  view=mix(view,brass,bar*step(.004,lift));
  view*=1.-.35*(1.-cloth)*smoothstep(.03,.0,q.y-edge)*step(.004,lift);
  c=mix(c,view,glass);
  c*=1.-dim*(.80+.16*smoothstep(.0,.6,length((v-vec2(.66,.5))*vec2(1.3,1.))));
  c+=(hash(v*913.+fract(t))-.5)*.016;
  gl_FragColor=vec4(c,1.);
}`;

/** Where things are in the picture, 0..1 across and down. */
export const CASES = [
  { x: 0.416, y: 0.437, w: 0.188, h: 0.341 },
  { x: 0.643, y: 0.528, w: 0.108, h: 0.25 },
  { x: 0.777, y: 0.567, w: 0.107, h: 0.211 },
];
const CORD = { x: 0.5655, top: 0.055, rest: 0.33, z: 0.11 };
const CASE_Z = 0.76;
/** Phones get the right-hand part of the picture, where everything is. */
const SMALL_CROP: [number, number] = [0.36, 0.64];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

export interface RoomParts {
  hero: HTMLElement;
  view: HTMLElement;
  still: HTMLImageElement;
  morning: HTMLImageElement;
  cases: HTMLElement[];
  line: HTMLElement;
  tag: HTMLElement;
  close: HTMLElement;
  onRaised: (raised: boolean) => void;
}

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => done(img));
    img.onerror = () => fail(new Error(`could not load ${src}`));
    img.src = src;
  });
}

export function startRoom(parts: RoomParts) {
  const { hero, view, cases, line, tag, close, onRaised } = parts;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const small = window.matchMedia("(max-width: 900px)").matches;
  const crop: [number, number] = small ? SMALL_CROP : [0, 1];
  const off: (() => void)[] = [];
  const on = <E extends Event>(el: EventTarget, type: string, run: (e: E) => void, options?: AddEventListenerOptions) => {
    el.addEventListener(type, run as EventListener, options);
    off.push(() => el.removeEventListener(type, run as EventListener, options));
  };

  let ready = false;
  let dead = false;
  let lift = 0;
  let target = 0;
  let touched = false;
  let raised = false;
  let picked = -1;
  let look = 0; // 0 = the whole room, 1 = close to one case
  let last = -1;
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };
  const lamp = { x: 0.51, y: 0.5, toX: 0.51, toY: 0.5, on: 0, to: 0 };
  const cord = { pull: 0, speed: 0, swing: 0, swingSpeed: 0, held: false, from: 0, startY: 0, moved: 0 };

  // Drawing ------------------------------------------------------------------------------------------------------
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "room-3d";
  const air = document.createElement("canvas");
  air.setAttribute("aria-hidden", "true");
  air.className = "room-air";
  const g = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  const at: Record<string, WebGLUniformLocation | null> = {};
  let pictures: HTMLImageElement[] = [];
  view.prepend(canvas);
  canvas.after(air);

  function build(): boolean {
    if (!g || g.isContextLost()) return false;
    const program = g.createProgram()!;
    for (const [type, code] of [
      [g.VERTEX_SHADER, VERTEX],
      [g.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = g.createShader(type)!;
      g.shaderSource(shader, code);
      g.compileShader(shader);
      g.attachShader(program, shader);
    }
    g.linkProgram(program);
    if (!g.getProgramParameter(program, g.LINK_STATUS)) return false;
    g.useProgram(program);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const p = g.getAttribLocation(program, "p");
    g.enableVertexAttribArray(p);
    g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
    for (const name of ["night", "day", "depth", "fit", "lamp", "tilt", "crop", "lift", "t", "dim"])
      at[name] = g.getUniformLocation(program, name);
    return pictures
      .map((img, i) => {
        const texture = g.createTexture()!;
        g.activeTexture(g.TEXTURE0 + i);
        g.bindTexture(g.TEXTURE_2D, texture);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
        for (const side of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, side, g.CLAMP_TO_EDGE);
        for (const way of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, way, g.LINEAR);
        g.uniform1i(at[["night", "day", "depth"][i]]!, i);
        return holdsPicture(g, texture, img);
      })
      .every(Boolean);
  }
  const setReady = (value: boolean) => {
    ready = value;
    hero.dataset.gl = String(value);
  };
  on(canvas, "webglcontextlost", (e) => {
    e.preventDefault();
    setReady(false);
  });
  on(canvas, "webglcontextrestored", () => setReady(build()));

  const end = small ? "-small.webp" : ".webp";
  const loaded = Promise.all(["night", "day", "depth"].map((n) => load(`/images/room/${n}${end}`))).then(
    (all) => {
      if (dead) return;
      pictures = all;
      setReady(build());
    },
    () => setReady(false),
  );

  // Dust in the light --------------------------------------------------------------------------------------------
  const a = air.getContext("2d")!;
  const motes = Array.from({ length: small ? 34 : 80 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.3 + Math.random() * 0.7,
    p: Math.random() * 6.28,
  }));
  function drawAir(now: number, W: number, H: number) {
    if (air.width !== W || air.height !== H) {
      air.width = W;
      air.height = H;
    }
    a.clearRect(0, 0, W, H);
    if (calm.matches) return;
    for (const m of motes) {
      const x = (((m.x + now * 0.0000045 * m.z + Math.sin(now * 0.0002 + m.p) * 0.012) % 1) + 1) % 1;
      const y = (((m.y - now * 0.000006 * m.z) % 1) + 1) % 1;
      const night = Math.exp(-Math.pow((x - 0.62) * 3.4, 2) - Math.pow((y - 0.62) * 4, 2));
      const sun = Math.max(0, Math.sin((x + y * 0.5) * 9)) * (x > 0.3 ? 1 : 0.25);
      const glow = (0.5 + 0.5 * Math.sin(now * 0.0011 + m.p)) * (night * (1 - lift) + sun * lift * 0.8) * (1 - look);
      if (glow < 0.04) continue;
      a.globalAlpha = glow * 0.75;
      a.fillStyle = lift > 0.5 ? "#fff3d6" : "#ffc873";
      a.beginPath();
      a.arc(x * W, y * H, 0.7 + m.z * 1.1, 0, 6.29);
      a.fill();
    }
    a.globalAlpha = 1;
  }

  // The blinds and their cord --------------------------------------------------------------------------------------
  function setTarget(value: number, now = false) {
    target = clamp(value, 0, 1);
    if (now || calm.matches) lift = target;
    const up = target > 0.5;
    if (up !== raised) {
      raised = up;
      onRaised(up);
    }
  }
  const FULL = 110;
  on<PointerEvent>(tag, "pointerdown", (e) => {
    if (e.button) return;
    tag.setPointerCapture(e.pointerId);
    Object.assign(cord, { held: true, startY: e.clientY, from: lift, moved: 0 });
  });
  on<PointerEvent>(tag, "pointermove", (e) => {
    if (!cord.held) return;
    const pulled = clamp(e.clientY - cord.startY, 0, 190);
    cord.moved = Math.max(cord.moved, pulled);
    cord.pull = pulled < FULL ? pulled : FULL + (pulled - FULL) * 0.3;
    if (calm.matches || pulled < 6) return;
    touched = true;
    const goal = cord.from > 0.5 ? 0 : 1;
    lift = target = cord.from + (goal - cord.from) * clamp(pulled / FULL, 0, 1);
  });
  const letGo = (e: PointerEvent) => {
    if (!cord.held) return;
    cord.held = false;
    cord.speed = 0;
    if (cord.moved < 6 || e.type === "pointercancel") return; // a plain press: the click below does it
    const far = clamp(cord.pull / FULL, 0, 1) > 0.4;
    const goal = cord.from > 0.5 ? 0 : 1;
    setTarget(far ? goal : 1 - goal);
  };
  on(tag, "pointerup", letGo);
  on(tag, "pointercancel", letGo);
  on(tag, "click", () => {
    if (cord.moved >= 6) {
      cord.moved = 0;
      return;
    }
    touched = true;
    cord.pull = calm.matches ? 0 : 46;
    setTarget(raised ? 0 : 1);
  });
  on(
    window,
    "scroll",
    () => {
      // Untouched, scrolling down raises them, so you walk out into the morning.
      if (touched || calm.matches || picked >= 0) return;
      setTarget(clamp((window.scrollY / hero.offsetHeight - 0.03) / 0.5, 0, 1));
    },
    { passive: true },
  );

  // The lamp, and leaning --------------------------------------------------------------------------------------------
  let fit = { x: 0, y: 0, w: 1, h: 1 };
  if (window.matchMedia("(hover: hover)").matches) {
    on<PointerEvent>(hero, "pointermove", (e) => {
      const b = view.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width;
      const y = (e.clientY - b.top) / b.height;
      lean.toX = x - 0.5;
      lean.toY = y - 0.5;
      lamp.toX = fit.x + x * fit.w;
      lamp.toY = fit.y + y * fit.h;
      lamp.to = 1;
    });
    on(hero, "pointerleave", () => {
      lamp.to = 0;
      lean.toX = lean.toY = 0;
    });
  } else {
    // A finger lights the room where it rests, and still scrolls the page.
    const point = (e: PointerEvent) => {
      const b = view.getBoundingClientRect();
      lamp.toX = fit.x + ((e.clientX - b.left) / b.width) * fit.w;
      lamp.toY = fit.y + ((e.clientY - b.top) / b.height) * fit.h;
      lamp.to = 1;
    };
    on(view, "pointerdown", point);
    on(view, "pointermove", point);
    for (const type of ["pointerup", "pointercancel"]) on(view, type, () => (lamp.to = 0));
  }

  // Every frame ------------------------------------------------------------------------------------------------------
  let onScreen = true;
  const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
  io.observe(hero);
  off.push(() => io.disconnect());
  let sharpness = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.6);
  let slow = 0;
  let raf = 0;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const gap = last < 0 ? 16 : now - last;
    const dt = Math.min(0.05, gap / 1000);
    last = now;
    if (!onScreen) return;
    const ease = 1 - Math.pow(0.0018, dt);
    if (!cord.held) lift += (target - lift) * (1 - Math.pow(0.045, dt));
    if (Math.abs(target - lift) < 0.0015) lift = target;
    look += ((picked >= 0 ? 1 : 0) - look) * (calm.matches ? 1 : 1 - Math.pow(0.02, dt));
    lean.x += (lean.toX - lean.x) * ease;
    lean.y += (lean.toY - lean.y) * ease;
    lamp.x += (lamp.toX - lamp.x) * ease * 1.6;
    lamp.y += (lamp.toY - lamp.y) * ease * 1.6;
    lamp.on += (lamp.to - lamp.on) * ease;
    if (!cord.held) {
      cord.speed += (-cord.pull * 170 - cord.speed * 13) * dt;
      cord.pull += cord.speed * dt;
      cord.swingSpeed += (-cord.swing * 26 - cord.swingSpeed * 1.8 + cord.speed * 0.012) * dt;
    } else cord.swingSpeed += -cord.swing * 26 * dt;
    cord.swing += cord.swingSpeed * dt;

    const W = view.clientWidth;
    const H = view.clientHeight;
    const aspect = (16 / 9) * crop[1];
    const iw = Math.max(W, H * aspect);
    const ih = iw / aspect;
    const base = { w: (W / iw) * crop[1], h: H / ih };
    const whole = {
      x: crop[0] + (crop[1] - base.w) * (small ? 0.42 : 1),
      y: (1 - base.h) * 0.62,
      ...base,
    };
    const near = CASES[Math.max(0, picked)];
    const s = smooth(clamp(look, 0, 1));
    const zoom = 1 - 0.42 * s;
    fit = {
      w: whole.w * zoom,
      h: whole.h * zoom,
      x: whole.x + s * (near.x + near.w / 2 - whole.w * zoom * (small ? 0.5 : 0.68) - whole.x),
      y: whole.y + s * (near.y + near.h / 2 - whole.h * zoom * 0.5 - whole.y),
    };
    fit.x = clamp(fit.x, crop[0], crop[0] + crop[1] - fit.w);
    fit.y = clamp(fit.y, 0, 1 - fit.h);
    const idle = calm.matches ? 0 : Math.sin(now / 4700) * 0.003;
    const past = calm.matches ? 0 : clamp(window.scrollY / H, 0, 1);
    const tilt = calm.matches ? { x: 0, y: 0 } : { x: lean.x * -0.022 + idle, y: lean.y * -0.01 + past * 0.035 };

    const place = (x: number, y: number, z: number) => [
      ((x - tilt.x * (z - 0.45) - fit.x) / fit.w) * W,
      ((y - tilt.y * (z - 0.45) - fit.y) / fit.h) * H,
    ];
    cases.forEach((el, i) => {
      const c = CASES[i];
      const [l, top] = place(c.x, c.y, CASE_Z);
      const [r, bottom] = place(c.x + c.w, c.y + c.h, CASE_Z);
      el.style.transform = `translate(${l.toFixed(1)}px,${top.toFixed(1)}px)`;
      el.style.width = `${(r - l).toFixed(1)}px`;
      el.style.height = `${(bottom - top).toFixed(1)}px`;
      if (i === picked) {
        // The case you picked grows out of its place in the room.
        const size = Math.min(H * (small ? 0.96 : 0.86), W * (small ? 0.96 : 0.52));
        const cx = (small ? 0.5 : 0.68) * W;
        const from = (bottom - top) * 1.1;
        const k = from / size + (1 - from / size) * s;
        const px = (l + r) / 2 + (cx - (l + r) / 2) * s + lean.x * -14 * s;
        const py = (top + bottom) / 2 + (H * 0.5 - (top + bottom) / 2) * s + lean.y * -8 * s;
        close.style.width = close.style.height = `${size.toFixed(1)}px`;
        close.style.transform = `translate(${(px - size / 2).toFixed(1)}px,${(py - size / 2).toFixed(1)}px) scale(${k.toFixed(4)})`;
      }
    });
    close.style.opacity = clamp((look - 0.25) / 0.5, 0, 1).toFixed(3);
    const [cx, cy] = place(CORD.x, CORD.top, CORD.z);
    const [, cy2] = place(CORD.x, CORD.rest, CORD.z);
    const long = Math.max(40, cy2 - cy + cord.pull);
    line.style.height = `${long.toFixed(1)}px`;
    line.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) rotate(${cord.swing.toFixed(3)}rad)`;
    tag.style.transform = `translate(${(cx - Math.sin(cord.swing) * long).toFixed(1)}px,${(cy + Math.cos(cord.swing) * long).toFixed(1)}px)`;
    hero.style.setProperty("--lift", lift.toFixed(3));
    hero.style.setProperty("--look", look.toFixed(3));
    drawAir(now, W, H);

    if (!ready || !g) return;
    slow = gap > 24 && gap < 200 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 30 && sharpness > 0.8) {
      sharpness = Math.max(0.8, sharpness * 0.8);
      slow = 0;
    }
    const w = Math.round(W * sharpness);
    const h = Math.round(H * sharpness);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      g.viewport(0, 0, w, h);
    }
    g.uniform4f(at.fit, fit.x, fit.y, fit.w, fit.h);
    g.uniform4f(at.lamp, lamp.x, lamp.y, lamp.on * 0.5 * (1 - s), 15);
    g.uniform2f(at.tilt, tilt.x, tilt.y);
    g.uniform2f(at.crop, crop[0], crop[1]);
    g.uniform1f(at.lift, lift);
    g.uniform1f(at.t, calm.matches ? 0 : (now / 1000) % 1200);
    g.uniform1f(at.dim, s);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
  raf = requestAnimationFrame(frame);

  return {
    loaded,
    pick(i: number) {
      picked = i;
    },
    /** Read by the browser tests. */
    state: () => ({ ready, lift, target, look, picked, sharpness, busy: Math.abs(target - lift) > 0.002 || cord.held }),
    canvas,
    stop() {
      dead = true;
      cancelAnimationFrame(raf);
      off.forEach((run) => run());
      canvas.remove();
      air.remove();
      g?.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** An iPhone can hand over an empty picture without an error. */
function holdsPicture(g: WebGLRenderingContext, texture: WebGLTexture, img: HTMLImageElement): boolean {
  const buffer = g.createFramebuffer();
  g.bindFramebuffer(g.FRAMEBUFFER, buffer);
  g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, texture, 0);
  let found = g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE;
  const px = new Uint8Array(4);
  for (let i = 1; i < 10 && !found; i++) {
    g.readPixels(Math.floor(img.naturalWidth * 0.52), Math.floor((img.naturalHeight * i) / 10), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
    found = px[0] + px[1] + px[2] > 0;
  }
  g.bindFramebuffer(g.FRAMEBUFFER, null);
  g.deleteFramebuffer(buffer);
  return found;
}
